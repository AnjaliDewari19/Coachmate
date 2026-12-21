const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

async function getAttendance(req, res, next) {
  try {
    const { date, class: classLevel, subject, status } = req.query;
    const filter = {};

    if (date) filter.date = date;
    if (subject && subject !== 'all') {
      filter.subject = new RegExp(`^${subject.trim()}$`, 'i');
    }
    if (status && status !== 'all') filter.status = status;

    if (classLevel && classLevel !== 'all') {
      const classStudents = await Student.find({ class_level: Number(classLevel) }).select('_id');
      filter.student_id = { $in: classStudents.map((s) => s._id) };
    }

    const [records, absenteesAgg] = await Promise.all([
      Attendance.find(filter)
        .sort({ date: -1, created_at: -1 })
        .populate('student_id', 'full_name roll_number class_level')
        .lean(),
      Attendance.aggregate([
        {
          $group: {
            _id: '$student_id',
            total_classes: { $sum: 1 },
            absent_count: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
            present_count: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          },
        },
        { $match: { absent_count: { $gt: 0 } } },
        {
          $lookup: {
            from: 'students',
            localField: '_id',
            foreignField: '_id',
            as: 'student',
          },
        },
        { $unwind: '$student' },
        { $sort: { absent_count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    return res.json({
      records: records
        .filter((r) => r.student_id)
        .map((r) => ({
          id: r._id.toString(),
          student_id: r.student_id._id.toString(),
          full_name: r.student_id.full_name,
          roll_number: r.student_id.roll_number,
          class_level: r.student_id.class_level,
          subject: r.subject,
          date: r.date,
          status: r.status,
        })),
      frequentAbsentees: absenteesAgg.map((a) => ({
        student_id: a._id.toString(),
        full_name: a.student.full_name,
        roll_number: a.student.roll_number,
        class_level: a.student.class_level,
        absent_count: a.absent_count,
        total_classes: a.total_classes,
        attendance_rate: a.total_classes > 0
          ? Number(((a.present_count / a.total_classes) * 100).toFixed(1))
          : 0,
      })),
    });
  } catch (err) {
    return next(err);
  }
}

async function markAttendance(req, res, next) {
  try {
    const { student_id, subject, date, status, records } = req.body;
    const attendanceDate = date || new Date().toISOString().slice(0, 10);

    if (Array.isArray(records) && records.length > 0) {
      if (!subject) {
        return res.status(400).json({ message: 'Subject is required for bulk attendance' });
      }
      for (const rec of records) {
        if (!['Present', 'Absent'].includes(rec.status)) {
          return res.status(400).json({ message: 'Status must be Present or Absent' });
        }
      }

      const ops = records.map((rec) => ({
        updateOne: {
          filter: {
            student_id: rec.student_id,
            subject: subject.trim(),
            date: attendanceDate,
          },
          update: {
            $set: { status: rec.status },
          },
          upsert: true,
        },
      }));

      await Attendance.bulkWrite(ops);
      return res.status(201).json({ count: records.length });
    }

    if (!student_id || !subject || !['Present', 'Absent'].includes(status)) {
      return res.status(400).json({ message: 'student_id, subject, and valid status (Present/Absent) are required' });
    }

    const record = await Attendance.findOneAndUpdate(
      { student_id, subject: subject.trim(), date: attendanceDate },
      { $set: { status } },
      { new: true, upsert: true, runValidators: true }
    );
    return res.status(201).json(record.toJSON());
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAttendance, markAttendance };
