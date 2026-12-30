const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { getAuditLogs } = require('../controllers/auditController');

const router = express.Router();

router.get('/', authenticate, requireRole('host'), getAuditLogs);

module.exports = router;
