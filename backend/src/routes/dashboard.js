const express = require('express');
const { getSummary } = require('../controllers/dashboardController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);
router.get('/summary', getSummary);

module.exports = router;
