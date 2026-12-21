const express = require('express');
const { getFees, recordPayment } = require('../controllers/feesController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);
router.get('/', getFees);
router.post('/', recordPayment);

module.exports = router;
