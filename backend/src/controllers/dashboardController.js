const Student = require('../models/Student');
const FeePayment = require('../models/FeePayment');
const Mark = require('../models/Mark');
const Attendance = require('../models/Attendance');

async function getSummary(_req, res, next) {
  try {
    const [students, feeAgg, marksAgg, attendanceAgg, recentFees, recentMarks, recentAttendance] =
      await Promise.all([
        Student.find().lean(),
        FeePayment.aggregate([
          { $group: { _id: null, totalCollected: { $sum: '$amount_paid' } } },
        ]),
        Mark.aggregate([
          {
            $lookup: {
              from: 'students',
              localField: 'student_id',
              foreignField: '_id',
              as: 'student',
            },
          },
          { $unwind: '$student' },
          {
            $project: {
              class_level: '$student.class_level',
              pct: {
                $cond: [
                  { $gt: ['$max_marks', 0] },
                  { $multiply: [{ $divide: ['$marks_obtained', '$max_marks'] }, 100] },
                  0,
                ],
              },
            },
          },
          {
            $group: {
              _id: '$class_level',
              avg_percent: { $avg: '$pct' },
              count: { $sum: 1 },
            },
          },
        ]),
        Attendance.aggregate([
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              present: {
                $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] },
              },
            },
          },
        ]),
        FeePayment.find().sort({ created_at: -1 }).limit(5).populate('student_id', 'full_name').lean(),
        Mark.find().sort({ created_at: -1 }).limit(5).populate('student_id', 'full_name').lean(),
        Attendance.find().sort({ created_at: -1 }).limit(5).populate('student_id', 'full_name').lean(),
      ]);

    const totalStudents = students.length;
    const totalFeesExpected = students.reduce((sum, s) => sum + Number(s.total_fee || 0), 0);
    const totalFeesCollected = Number(feeAgg[0]?.totalCollected || 0);
    const totalFeesPending = Math.max(0, totalFeesExpected - totalFeesCollected);

    // Overall average marks %
    let weightedSum = 0;
    let totalMarkCount = 0;
    const classPerfMap = {};
    for (const s of students) {
      if (!(s.class_level in classPerfMap)) {
        classPerfMap[s.class_level] = 0;
      }
    }
    for (const row of marksAgg) {
      classPerfMap[row._id] = Number(row.avg_percent.toFixed(1));
      weightedSum += row.avg_percent * row.count;
      totalMarkCount += row.count;
    }

    const averageMarksPercent = totalMarkCount > 0 ? Number((weightedSum / totalMarkCount).toFixed(1)) : 0;

    const classPerformance = Object.keys(classPerfMap)
      .map(Number)
      .sort((a, b) => a - b)
      .map((cls) => ({
        class_level: cls,
        avg_percent: classPerfMap[cls],
      }));

    const attTotal = attendanceAgg[0]?.total || 0;
    const attPresent = attendanceAgg[0]?.present || 0;
    const attendanceRatePercent = attTotal > 0 ? Number(((attPresent / attTotal) * 100).toFixed(1)) : 0;

    const recentActivity = [
      ...recentFees
        .filter((f) => f.student_id)
        .map((f) => ({
          type: 'fee',
          description: `${f.student_id.full_name} paid ₹${f.amount_paid}`,
          activity_date: f.payment_date,
          created_at: f.created_at,
        })),
      ...recentMarks
        .filter((m) => m.student_id)
        .map((m) => ({
          type: 'marks',
          description: `${m.student_id.full_name} scored ${m.marks_obtained}/${m.max_marks} in ${m.subject} (${m.test_name})`,
          activity_date: m.test_date,
          created_at: m.created_at,
        })),
      ...recentAttendance
        .filter((a) => a.student_id)
        .map((a) => ({
          type: 'attendance',
          description: `${a.student_id.full_name} marked ${a.status} in ${a.subject}`,
          activity_date: a.date,
          created_at: a.created_at,
        })),
    ]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 10);

    return res.json({
      totalStudents,
      totalFeesExpected,
      totalFeesCollected,
      totalFeesPending,
      averageMarksPercent,
      attendanceRatePercent,
      classPerformance,
      recentActivity,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getSummary };
