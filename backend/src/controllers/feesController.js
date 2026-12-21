const Student = require('../models/Student');
const FeePayment = require('../models/FeePayment');

async function getFees(req, res, next) {
  try {
    const { search = '', status = 'all' } = req.query;
    const studentFilter = {};
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      studentFilter.$or = [{ full_name: regex }, { roll_number: regex }];
    }

    const [students, feeAgg, recentPayments] = await Promise.all([
      Student.find(studentFilter).sort({ class_level: 1, full_name: 1 }).lean(),
      FeePayment.aggregate([
        {
          $group: {
            _id: '$student_id',
            paid_amount: { $sum: '$amount_paid' },
            last_payment_date: { $max: '$payment_date' },
          },
        },
      ]),
      FeePayment.find()
        .sort({ payment_date: -1, created_at: -1 })
        .limit(50)
        .populate('student_id', 'full_name roll_number class_level')
        .lean(),
    ]);

    const feeMap = Object.fromEntries(feeAgg.map((f) => [f._id.toString(), f]));

    let summaries = students.map((s) => {
      const id = s._id.toString();
      const total = Number(s.total_fee || 0);
      const paid = Number(feeMap[id]?.paid_amount || 0);
      const pending = Math.max(0, total - paid);
      const feeStatus = pending === 0 && total > 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Pending';
      return {
        student_id: id,
        full_name: s.full_name,
        roll_number: s.roll_number,
        class_level: s.class_level,
        total_fee: total,
        paid_amount: paid,
        pending_amount: pending,
        last_payment_date: feeMap[id]?.last_payment_date || null,
        status: feeStatus,
      };
    });

    summaries.sort((a, b) => b.pending_amount - a.pending_amount);

    if (status && status !== 'all') {
      summaries = summaries.filter((s) => s.status.toLowerCase() === status.toLowerCase());
    }

    const payments = recentPayments
      .filter((p) => p.student_id)
      .map((p) => ({
        id: p._id.toString(),
        student_id: p.student_id._id.toString(),
        full_name: p.student_id.full_name,
        roll_number: p.student_id.roll_number,
        class_level: p.student_id.class_level,
        amount_paid: Number(p.amount_paid),
        payment_date: p.payment_date,
        status: p.status,
        remarks: p.remarks,
      }));

    return res.json({ summaries, payments });
  } catch (err) {
    return next(err);
  }
}

async function recordPayment(req, res, next) {
  try {
    const { student_id, amount_paid, payment_date, remarks } = req.body;
    const amount = Number(amount_paid);

    if (!student_id || !amount || amount <= 0) {
      return res.status(400).json({ message: 'Valid student_id and positive amount_paid are required' });
    }

    const student = await Student.findById(student_id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const paidAgg = await FeePayment.aggregate([
      { $match: { student_id: student._id } },
      { $group: { _id: null, total: { $sum: '$amount_paid' } } },
    ]);
    const previouslyPaid = Number(paidAgg[0]?.total || 0);
    const totalFee = Number(student.total_fee);
    const newTotalPaid = previouslyPaid + amount;
    const computedStatus = newTotalPaid >= totalFee ? 'Paid' : 'Partial';

    const payment = await FeePayment.create({
      student_id: student._id,
      amount_paid: amount,
      payment_date: payment_date || new Date().toISOString().slice(0, 10),
      status: computedStatus,
      remarks: remarks ? remarks.trim() : null,
    });

    return res.status(201).json({
      payment: payment.toJSON(),
      summary: {
        total_fee: totalFee,
        paid_amount: newTotalPaid,
        pending_amount: Math.max(0, totalFee - newTotalPaid),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getFees, recordPayment };
