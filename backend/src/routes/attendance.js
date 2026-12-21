const express = require('express');
const { getAttendance, markAttendance } = require('../controllers/attendanceController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);
router.get('/', getAttendance);
router.post('/', markAttendance);

module.exports = router;
