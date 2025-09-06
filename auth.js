// backend/routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendMail } = require('../utils/mailer');

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Register (sends verification email)
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'User already exists' });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, verified: false });

    const verifyToken = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    const verifyLink = `${FRONTEND_URL}/verify?token=${verifyToken}`;

    await sendMail({
      to: email,
      subject: 'Verify your SynergySphere account',
      html: `<p>Hello ${name},</p>
             <p>Click <a href="${verifyLink}">here</a> to verify your account.</p>
             <p>If link not clickable, paste: ${verifyLink}</p>`
    });

    res.json({ message: 'Registered. Check your email to verify your account.' });
  } catch (err) {
    console.error('REGISTER ERR', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Verify
router.post('/verify', async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'Token required' });
    let payload;
    try { payload = jwt.verify(token, JWT_SECRET); } catch (e) { return res.status(400).json({ error: 'Invalid or expired token' }); }

    const user = await User.findById(payload.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.verified = true;
    await user.save();
    res.json({ message: 'Email verified' });
  } catch (err) {
    console.error('VERIFY ERR', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Login (only verified users may login)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
    if (!user.verified) return res.status(403).json({ error: 'Please verify your email before logging in.' });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error('LOGIN ERR', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Forgot password -> send reset link by email
router.post('/forgot', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });
    const user = await User.findOne({ email });
    if (!user) return res.status(200).json({ message: 'If an account exists we sent a reset link.' });

    const resetToken = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '15m' });
    const resetLink = `${FRONTEND_URL}/reset?token=${resetToken}`;

    await sendMail({
      to: email,
      subject: 'SynergySphere password reset',
      html: `<p>Hi ${user.name},</p>
             <p>Click <a href="${resetLink}">here</a> to reset your password. Link expires in 15 minutes.</p>
             <p>If link not clickable, paste: ${resetLink}</p>`
    });

    return res.json({ message: 'If an account exists we sent a reset link to the email.' });
  } catch (err) {
    console.error('FORGOT ERR', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Reset password
router.post('/reset', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ error: 'Token and password required' });

    let payload;
    try { payload = jwt.verify(token, JWT_SECRET); } catch (e) { return res.status(400).json({ error: 'Invalid or expired token' }); }

    const user = await User.findById(payload.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.password = await bcrypt.hash(password, 10);
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (err) {
    console.error('RESET ERR', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
