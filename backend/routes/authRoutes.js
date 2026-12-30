const express = require('express');
const { authenticate } = require('../middleware/auth');
const { loginLimiter, signupLimiter } = require('../middleware/rateLimit');
const { getCsrf, signup, login, logout, me } = require('../controllers/authController');

const router = express.Router();

router.get('/csrf', getCsrf);
router.post('/signup', signupLimiter, signup);
router.post('/login', loginLimiter, login);
router.post('/logout', logout);
router.get('/me', authenticate, me);

module.exports = router;
