const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Teacher = require('../models/Teacher');

function signToken(teacher) {
  return jwt.sign(
    { id: teacher.id, name: teacher.name, email: teacher.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const teacher = await Teacher.findOne({ email: email.trim().toLowerCase() });
    if (!teacher) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, teacher.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const safeTeacher = { id: teacher.id, name: teacher.name, email: teacher.email };
    return res.json({ token: signToken(safeTeacher), teacher: safeTeacher });
  } catch (err) {
    return next(err);
  }
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await Teacher.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'A teacher with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const teacher = await Teacher.create({
      name: name.trim(),
      email: normalizedEmail,
      password_hash: passwordHash,
    });

    const safeTeacher = { id: teacher.id, name: teacher.name, email: teacher.email };
    return res.status(201).json({ token: signToken(safeTeacher), teacher: safeTeacher });
  } catch (err) {
    return next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const teacher = await Teacher.findById(req.teacher.id).select('-password_hash');
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    return res.json({ teacher: teacher.toJSON() });
  } catch (err) {
    return next(err);
  }
}

module.exports = { login, register, getMe };
