const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { issueCsrfCookie } = require('../middleware/csrf');
const { logAudit } = require('../services/auditService');

function setAuthCookie(res, user) {
  const token = jwt.sign(
    { id: user._id.toString(), email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function getCsrf(req, res) {
  issueCsrfCookie(res);
  res.json({ ok: true });
}

async function signup(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || typeof email !== 'string' || !password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Valid email and password (min 6 characters) are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'Email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
      role: 'guest',
    });

    setAuthCookie(res, user);
    issueCsrfCookie(res);

    logAudit(req, {
      action: 'auth.signup',
      targetType: 'user',
      targetId: user._id,
      result: 'success',
      actor: { id: user._id, role: user.role },
    });

    res.status(201).json({
      user: { id: user._id, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: 'Signup failed.' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      logAudit(req, { action: 'auth.login', result: 'failure', changes: { reason: 'user_not_found' } });
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      logAudit(req, {
        action: 'auth.login',
        targetType: 'user',
        targetId: user._id,
        result: 'failure',
        actor: { id: user._id, role: user.role },
        changes: { reason: 'invalid_password' },
      });
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    setAuthCookie(res, user);
    issueCsrfCookie(res);

    logAudit(req, {
      action: 'auth.login',
      targetType: 'user',
      targetId: user._id,
      result: 'success',
      actor: { id: user._id, role: user.role },
    });

    res.json({
      user: { id: user._id, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed.' });
  }
}

function logout(req, res) {
  logAudit(req, { action: 'auth.logout', result: 'success' });
  res.clearCookie('token', { path: '/' });
  res.clearCookie('csrfToken', { path: '/' });
  res.json({ ok: true });
}

function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { getCsrf, signup, login, logout, me };
