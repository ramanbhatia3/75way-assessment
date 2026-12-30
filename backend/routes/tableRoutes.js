const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { getTables, createTable, updateTable } = require('../controllers/tableController');

const router = express.Router();

router.use(authenticate, requireRole('host'));

router.get('/', getTables);
router.post('/', createTable);
router.patch('/:id', updateTable);

module.exports = router;
