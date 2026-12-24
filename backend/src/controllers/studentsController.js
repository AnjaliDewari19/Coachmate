const Student = require('../models/Student');
const FeePayment = require('../models/FeePayment');
const Mark = require('../models/Mark');
const Attendance = require('../models/Attendance');

async function getStudents(req, res, next) {
  try {
    const { search = '', class: classLevel } = req.query;
    const filter = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ full_name: regex }, { roll_number: regex }];
    }
    if (classLevel && classLevel !== 'all') {
      filter.class_level = Number(classLevel);
    }

    const students = await Student.find(filter)
      .sort({ class_level: 1, full_name: 1 })
      .lean();

    const studentIds = students.map((s) => s._id);

    const [feeAgg, markAgg, attAgg] = await Promise.all([
      FeePayment.aggregate([
        { $match: { student_id: { $in: studentIds } } },
        { $group: { _id: '$student_id', paid_amount: { $sum: '$amount_paid' } } },
      ]),
      Mark.aggregate([
        { $match: { student_id: { $in: studentIds } } },
        {
          $group: {
            _id: '$student_id',
            avg_marks: {
              $avg: {
                $cond: [
                  { $gt: ['$max_marks', 0] },
                  { $multiply: [{ $divide: ['$marks_obtained', '$max_marks'] }, 100] },
                  0,
                ],
              },
            },
          },
        },
      ]),
      Attendance.aggregate([
        { $match: { student_id: { $in: studentIds } } },
        {
          $group: {
            _id: '$student_id',
            total: { $sum: 1 },
            present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          },
        },
      ]),
    ]);

    const feeMap = Object.fromEntries(feeAgg.map((f) => [f._id.toString(), Number(f.paid_amount)]));
    const markMap = Object.fromEntries(markAgg.map((m) => [m._id.toString(), Number(m.avg_marks.toFixed(1))]));
    const attMap = Object.fromEntries(
      attAgg.map((a) => [
        a._id.toString(),
        a.total > 0 ? Number(((a.present / a.total) * 100).toFixed(1)) : 0,
      ])
    );

    return res.json(
      students.map((s) => {
        const id = s._id.toString();
        const totalFee = Number(s.total_fee || 0);
        const paidAmount = feeMap[id] || 0;
        return {
          ...s,
          id,
          total_fee: totalFee,
          paid_amount: paidAmount,
          pending_amount: Math.max(0, totalFee - paidAmount),
          avg_marks_percent: markMap[id] || 0,
          attendance_percent: attMap[id] || 0,
        };
      })
    );
  } catch (err) {
    return next(err);
  }
}

async function getStudentById(req, res, next) {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const [payments, marks, attendance] = await Promise.all([
      FeePayment.find({ student_id: student._id }).sort({ payment_date: -1, created_at: -1 }),
      Mark.find({ student_id: student._id }).sort({ test_date: 1, created_at: 1 }),
      Attendance.find({ student_id: student._id }).sort({ date: -1, created_at: -1 }),
    ]);

    const totalFee = Number(student.total_fee);
    const paidAmount = payments.reduce((sum, p) => sum + Number(p.amount_paid), 0);
    const pendingAmount = Math.max(0, totalFee - paidAmount);

    const subjectMap = {};
    for (const m of marks) {
      const pct = (Number(m.marks_obtained) / Number(m.max_marks)) * 100;
      if (!subjectMap[m.subject]) {
        subjectMap[m.subject] = { totalPct: 0, count: 0 };
      }
      subjectMap[m.subject].totalPct += pct;
      subjectMap[m.subject].count += 1;
    }

    const subjectPerformance = Object.entries(subjectMap).map(([subject, stats]) => ({
      subject,
      avg_percent: Number((stats.totalPct / stats.count).toFixed(1)),
    }));

    const totalClasses = attendance.length;
    const presentCount = attendance.filter((a) => a.status === 'Present').length;
    const absentCount = totalClasses - presentCount;
    const attendanceRate = totalClasses > 0 ? Number(((presentCount / totalClasses) * 100).toFixed(1)) : 0;

    return res.json({
      student: student.toJSON(),
      feeSummary: {
        total_fee: totalFee,
        paid_amount: paidAmount,
        pending_amount: pendingAmount,
        status: pendingAmount === 0 && totalFee > 0 ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending',
      },
      feePayments: payments.map((p) => p.toJSON()),
      marks: marks.map((m) => ({
        ...m.toJSON(),
        percentage: Number(((Number(m.marks_obtained) / Number(m.max_marks)) * 100).toFixed(1)),
      })),
      subjectPerformance,
      attendanceSummary: {
        total_classes: totalClasses,
        present_count: presentCount,
        absent_count: absentCount,
        attendance_rate: attendanceRate,
      },
      attendance: attendance.map((a) => a.toJSON()),
    });
  } catch (err) {
    return next(err);
  }
}

const MAX_PHOTO_LENGTH = 2 * 1024 * 1024; // ~2MB base64 data URL cap

function sanitizeProfilePhoto(photo) {
  if (photo === null || photo === undefined || photo === '') return null;
  if (typeof photo !== 'string') return { error: 'Invalid profile photo format' };
  const trimmed = photo.trim();
  if (!trimmed) return null;
  if (trimmed.length > MAX_PHOTO_LENGTH) {
    return { error: 'Profile photo is too large. Please upload a smaller image.' };
  }
  const isDataUrl = /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(trimmed);
  const isHttpUrl = /^https?:\/\//i.test(trimmed);
  if (!isDataUrl && !isHttpUrl) {
    return { error: 'Profile photo must be a valid image file or URL' };
  }
  return trimmed;
}

async function createStudent(req, res, next) {
  try {
    const {
      full_name,
      class_level,
      roll_number,
      phone,
      parent_phone,
      total_fee,
      joined_date,
      profile_photo,
    } = req.body;
    if (!full_name || !class_level || !roll_number) {
      return res.status(400).json({ message: 'Full name, class level, and roll number are required' });
    }

    const cls = Number(class_level);
    if (!Number.isInteger(cls) || cls < 6 || cls > 12) {
      return res.status(400).json({ message: 'Class level must be between 6 and 12' });
    }

    const photo = sanitizeProfilePhoto(profile_photo);
    if (photo && typeof photo === 'object' && photo.error) {
      return res.status(400).json({ message: photo.error });
    }

    const student = await Student.create({
      full_name: full_name.trim(),
      class_level: cls,
      roll_number: roll_number.trim(),
      phone: phone ? phone.trim() : null,
      parent_phone: parent_phone ? parent_phone.trim() : null,
      total_fee: Number(total_fee || 0),
      profile_photo: photo,
      joined_date: joined_date || new Date().toISOString().slice(0, 10),
    });

    return res.status(201).json(student.toJSON());
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A student with this roll number already exists' });
    }
    return next(err);
  }
}

async function updateStudent(req, res, next) {
  try {
    const {
      full_name,
      class_level,
      roll_number,
      phone,
      parent_phone,
      total_fee,
      joined_date,
      profile_photo,
    } = req.body;
    if (!full_name || !class_level || !roll_number) {
      return res.status(400).json({ message: 'Full name, class level, and roll number are required' });
    }

    const cls = Number(class_level);
    if (!Number.isInteger(cls) || cls < 6 || cls > 12) {
      return res.status(400).json({ message: 'Class level must be between 6 and 12' });
    }

    const updateData = {
      full_name: full_name.trim(),
      class_level: cls,
      roll_number: roll_number.trim(),
      phone: phone ? phone.trim() : null,
      parent_phone: parent_phone ? parent_phone.trim() : null,
      total_fee: Number(total_fee || 0),
    };
    if (joined_date) {
      updateData.joined_date = joined_date;
    }
    if (profile_photo !== undefined) {
      const photo = sanitizeProfilePhoto(profile_photo);
      if (photo && typeof photo === 'object' && photo.error) {
        return res.status(400).json({ message: photo.error });
      }
      updateData.profile_photo = photo;
    }

    const student = await Student.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    return res.json(student.toJSON());
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A student with this roll number already exists' });
    }
    return next(err);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await Promise.all([
      FeePayment.deleteMany({ student_id: student._id }),
      Mark.deleteMany({ student_id: student._id }),
      Attendance.deleteMany({ student_id: student._id }),
    ]);

    return res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
