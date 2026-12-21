const Mark = require('../models/Mark');
const Student = require('../models/Student');

async function getMarks(req, res, next) {
  try {
    const { class: classLevel, subject, test, student_id } = req.query;
    const markFilter = {};

    if (subject && subject !== 'all') {
      markFilter.subject = new RegExp(`^${subject.trim()}$`, 'i');
    }
    if (test && test.trim()) {
      markFilter.test_name = new RegExp(test.trim(), 'i');
    }
    if (student_id) {
      markFilter.student_id = student_id;
    }
    if (classLevel && classLevel !== 'all') {
      const classStudents = await Student.find({ class_level: Number(classLevel) }).select('_id');
      markFilter.student_id = { $in: classStudents.map((s) => s._id) };
    }

    const marks = await Mark.find(markFilter)
      .sort({ test_date: -1, created_at: -1 })
      .populate('student_id', 'full_name roll_number class_level')
      .lean();

    return res.json(
      marks
        .filter((m) => m.student_id)
        .map((m) => ({
          id: m._id.toString(),
          student_id: m.student_id._id.toString(),
          full_name: m.student_id.full_name,
          roll_number: m.student_id.roll_number,
          class_level: m.student_id.class_level,
          subject: m.subject,
          test_name: m.test_name,
          marks_obtained: Number(m.marks_obtained),
          max_marks: Number(m.max_marks),
          test_date: m.test_date,
          percentage: Number(((Number(m.marks_obtained) / Number(m.max_marks)) * 100).toFixed(1)),
        }))
    );
  } catch (err) {
    return next(err);
  }
}

async function createMark(req, res, next) {
  try {
    const { student_id, subject, test_name, marks_obtained, max_marks, test_date } = req.body;
    const obtained = Number(marks_obtained);
    const max = Number(max_marks);

    if (!student_id || !subject || !test_name || Number.isNaN(obtained) || !max || max <= 0) {
      return res.status(400).json({ message: 'Valid student_id, subject, test_name, marks_obtained, and max_marks are required' });
    }
    if (obtained < 0 || obtained > max) {
      return res.status(400).json({ message: 'Marks obtained must be between 0 and max marks' });
    }

    const student = await Student.findById(student_id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const mark = await Mark.create({
      student_id: student._id,
      subject: subject.trim(),
      test_name: test_name.trim(),
      marks_obtained: obtained,
      max_marks: max,
      test_date: test_date || new Date().toISOString().slice(0, 10),
    });

    return res.status(201).json(mark.toJSON());
  } catch (err) {
    return next(err);
  }
}

async function updateMark(req, res, next) {
  try {
    const { subject, test_name, marks_obtained, max_marks, test_date } = req.body;
    const obtained = Number(marks_obtained);
    const max = Number(max_marks);

    if (!subject || !test_name || Number.isNaN(obtained) || !max || max <= 0) {
      return res.status(400).json({ message: 'Subject, test_name, marks_obtained, and max_marks are required' });
    }
    if (obtained < 0 || obtained > max) {
      return res.status(400).json({ message: 'Marks obtained must be between 0 and max marks' });
    }

    const updateData = {
      subject: subject.trim(),
      test_name: test_name.trim(),
      marks_obtained: obtained,
      max_marks: max,
    };
    if (test_date) updateData.test_date = test_date;

    const mark = await Mark.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!mark) {
      return res.status(404).json({ message: 'Mark record not found' });
    }
    return res.json(mark.toJSON());
  } catch (err) {
    return next(err);
  }
}

async function deleteMark(req, res, next) {
  try {
    const mark = await Mark.findByIdAndDelete(req.params.id);
    if (!mark) {
      return res.status(404).json({ message: 'Mark record not found' });
    }
    return res.json({ message: 'Mark record deleted successfully' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getMarks, createMark, updateMark, deleteMark };
