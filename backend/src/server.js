const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDB, mongoose } = require('./config/db');
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const studentsRoutes = require('./routes/students');
const feesRoutes = require('./routes/fees');
const marksRoutes = require('./routes/marks');
const attendanceRoutes = require('./routes/attendance');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = new Set([
  'http://localhost:5173',
  'https://coachmate-steel.vercel.app',
  ...(process.env.CLIENT_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean),
]);

function isAllowedVercelOrigin(origin) {
  return /^https:\/\/coachmate(?:-[a-z0-9-]+)?\.vercel\.app$/.test(origin);
}

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/$/, '');
    if (allowedOrigins.has(normalized) || isAllowedVercelOrigin(normalized)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json({ limit: '5mb' }));

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  if (isConnected) {
    return res.status(200).json({ status: 'ok', database: 'connected' });
  }
  return res.status(503).json({
    status: 'error',
    database: 'disconnected',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/fees', feesRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/attendance', attendanceRoutes);

// Global error handler
app.use((err, _req, res, _next) => {
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format' });
  }
  console.error(err.stack);
  return res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
});

if (require.main === module) {
  connectDB()
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection error:', err.message));

  app.listen(PORT, () => {
    console.log(`CoachMate API server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
