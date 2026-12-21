const bcrypt = require('bcryptjs');
const { connectDB, mongoose } = require('../config/db');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const FeePayment = require('../models/FeePayment');
const Mark = require('../models/Mark');
const Attendance = require('../models/Attendance');

async function seed() {
  await connectDB();
  console.log('Connected to MongoDB.');

  const teacherCount = await Teacher.countDocuments();
  if (teacherCount === 0) {
    const passwordHash = await bcrypt.hash('teacher123', 10);
    await Teacher.create({
      name: 'Anjali Dewari',
      email: 'anjali@coachmate.edu',
      password_hash: passwordHash,
    });
    console.log('Seeded demo teacher: anjali@coachmate.edu / teacher123');
  }

  const studentCount = await Student.countDocuments();
  if (studentCount === 0) {
    const students = await Student.insertMany([
      { full_name: 'Aarav Sharma', class_level: 10, roll_number: 'CM-1001', phone: '9876543210', parent_phone: '9876500001', total_fee: 18000, joined_date: '2026-04-05' },
      { full_name: 'Diya Verma', class_level: 10, roll_number: 'CM-1002', phone: '9876543211', parent_phone: '9876500002', total_fee: 18000, joined_date: '2026-04-06' },
      { full_name: 'Rohan Nair', class_level: 12, roll_number: 'CM-1201', phone: '9876543212', parent_phone: '9876500003', total_fee: 24000, joined_date: '2026-04-02' },
      { full_name: 'Meera Joshi', class_level: 12, roll_number: 'CM-1202', phone: '9876543213', parent_phone: '9876500004', total_fee: 24000, joined_date: '2026-04-03' },
      { full_name: 'Kabir Patel', class_level: 9, roll_number: 'CM-0901', phone: '9876543214', parent_phone: '9876500005', total_fee: 15000, joined_date: '2026-04-10' },
      { full_name: 'Ananya Gupta', class_level: 8, roll_number: 'CM-0801', phone: '9876543215', parent_phone: '9876500006', total_fee: 14000, joined_date: '2026-04-12' },
      { full_name: 'Vivaan Singh', class_level: 7, roll_number: 'CM-0701', phone: '9876543216', parent_phone: '9876500007', total_fee: 12000, joined_date: '2026-04-15' },
      { full_name: 'Ishaan Kulkarni', class_level: 11, roll_number: 'CM-1101', phone: '9876543217', parent_phone: '9876500008', total_fee: 22000, joined_date: '2026-04-08' },
    ]);

    const ids = students.map((s) => s._id);

    await FeePayment.insertMany([
      { student_id: ids[0], amount_paid: 18000, payment_date: '2026-04-10', status: 'Paid', remarks: 'Full annual fee paid' },
      { student_id: ids[1], amount_paid: 10000, payment_date: '2026-04-12', status: 'Partial', remarks: 'First installment' },
      { student_id: ids[2], amount_paid: 15000, payment_date: '2026-04-15', status: 'Partial', remarks: 'Term 1 payment' },
      { student_id: ids[3], amount_paid: 24000, payment_date: '2026-04-08', status: 'Paid', remarks: 'Full fee cleared' },
      { student_id: ids[4], amount_paid: 15000, payment_date: '2026-04-18', status: 'Paid', remarks: 'Cleared via UPI' },
      { student_id: ids[5], amount_paid: 7000, payment_date: '2026-04-20', status: 'Partial', remarks: 'Half fee submitted' },
      { student_id: ids[6], amount_paid: 12000, payment_date: '2026-04-22', status: 'Paid', remarks: 'Full fee paid' },
      { student_id: ids[7], amount_paid: 11000, payment_date: '2026-04-25', status: 'Partial', remarks: 'Installment 1' },
    ]);

    await Mark.insertMany([
      { student_id: ids[0], subject: 'Mathematics', test_name: 'Unit Test 1', marks_obtained: 88, max_marks: 100, test_date: '2026-05-10' },
      { student_id: ids[0], subject: 'Science', test_name: 'Unit Test 1', marks_obtained: 82, max_marks: 100, test_date: '2026-05-12' },
      { student_id: ids[0], subject: 'English', test_name: 'Unit Test 1', marks_obtained: 76, max_marks: 100, test_date: '2026-05-14' },
      { student_id: ids[0], subject: 'Mathematics', test_name: 'Mid-Term', marks_obtained: 92, max_marks: 100, test_date: '2026-06-15' },
      { student_id: ids[0], subject: 'Science', test_name: 'Mid-Term', marks_obtained: 85, max_marks: 100, test_date: '2026-06-17' },
      { student_id: ids[1], subject: 'Mathematics', test_name: 'Unit Test 1', marks_obtained: 54, max_marks: 100, test_date: '2026-05-10' },
      { student_id: ids[1], subject: 'Science', test_name: 'Unit Test 1', marks_obtained: 61, max_marks: 100, test_date: '2026-05-12' },
      { student_id: ids[1], subject: 'Mathematics', test_name: 'Mid-Term', marks_obtained: 58, max_marks: 100, test_date: '2026-06-15' },
      { student_id: ids[2], subject: 'Physics', test_name: 'Unit Test 1', marks_obtained: 91, max_marks: 100, test_date: '2026-05-11' },
      { student_id: ids[2], subject: 'Chemistry', test_name: 'Unit Test 1', marks_obtained: 78, max_marks: 100, test_date: '2026-05-13' },
      { student_id: ids[2], subject: 'Mathematics', test_name: 'Mid-Term', marks_obtained: 95, max_marks: 100, test_date: '2026-06-16' },
      { student_id: ids[3], subject: 'Physics', test_name: 'Unit Test 1', marks_obtained: 84, max_marks: 100, test_date: '2026-05-11' },
      { student_id: ids[3], subject: 'Chemistry', test_name: 'Unit Test 1', marks_obtained: 89, max_marks: 100, test_date: '2026-05-13' },
      { student_id: ids[4], subject: 'Mathematics', test_name: 'Unit Test 1', marks_obtained: 72, max_marks: 100, test_date: '2026-05-10' },
      { student_id: ids[4], subject: 'Science', test_name: 'Unit Test 1', marks_obtained: 68, max_marks: 100, test_date: '2026-05-12' },
      { student_id: ids[5], subject: 'Mathematics', test_name: 'Unit Test 1', marks_obtained: 80, max_marks: 100, test_date: '2026-05-10' },
      { student_id: ids[6], subject: 'Science', test_name: 'Unit Test 1', marks_obtained: 74, max_marks: 100, test_date: '2026-05-12' },
      { student_id: ids[7], subject: 'Physics', test_name: 'Unit Test 1', marks_obtained: 63, max_marks: 100, test_date: '2026-05-11' },
      { student_id: ids[7], subject: 'Mathematics', test_name: 'Mid-Term', marks_obtained: 52, max_marks: 100, test_date: '2026-06-16' },
    ]);

    await Attendance.insertMany([
      { student_id: ids[0], subject: 'Mathematics', date: '2026-06-18', status: 'Present' },
      { student_id: ids[0], subject: 'Science', date: '2026-06-19', status: 'Present' },
      { student_id: ids[0], subject: 'Mathematics', date: '2026-06-20', status: 'Present' },
      { student_id: ids[1], subject: 'Mathematics', date: '2026-06-18', status: 'Absent' },
      { student_id: ids[1], subject: 'Science', date: '2026-06-19', status: 'Absent' },
      { student_id: ids[1], subject: 'Mathematics', date: '2026-06-20', status: 'Present' },
      { student_id: ids[2], subject: 'Physics', date: '2026-06-18', status: 'Present' },
      { student_id: ids[2], subject: 'Chemistry', date: '2026-06-19', status: 'Present' },
      { student_id: ids[3], subject: 'Physics', date: '2026-06-18', status: 'Present' },
      { student_id: ids[3], subject: 'Chemistry', date: '2026-06-19', status: 'Absent' },
      { student_id: ids[4], subject: 'Mathematics', date: '2026-06-18', status: 'Present' },
      { student_id: ids[4], subject: 'Science', date: '2026-06-19', status: 'Present' },
      { student_id: ids[5], subject: 'Mathematics', date: '2026-06-18', status: 'Absent' },
      { student_id: ids[6], subject: 'Science', date: '2026-06-19', status: 'Present' },
      { student_id: ids[7], subject: 'Physics', date: '2026-06-18', status: 'Absent' },
      { student_id: ids[7], subject: 'Mathematics', date: '2026-06-20', status: 'Absent' },
    ]);

    console.log('Seeded 8 sample students with fees, marks, and attendance.');
  }
}

if (require.main === module) {
  seed()
    .then(async () => {
      console.log('MongoDB seed complete.');
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('MongoDB seed failed:', err.message);
      await mongoose.disconnect().catch(() => {});
      process.exit(1);
    });
}

module.exports = { seed };
