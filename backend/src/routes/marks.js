const express = require('express');
const { getMarks, createMark, updateMark, deleteMark } = require('../controllers/marksController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);
router.get('/', getMarks);
router.post('/', createMark);
router.put('/:id', updateMark);
router.delete('/:id', deleteMark);

module.exports = router;
