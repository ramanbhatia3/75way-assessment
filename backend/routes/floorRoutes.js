const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { getFloor } = require('../controllers/floorController');

const router = express.Router();

router.get('/', authenticate, requireRole('host'), getFloor);

module.exports = router;
