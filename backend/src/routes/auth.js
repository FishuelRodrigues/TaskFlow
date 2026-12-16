const express = require('express');
const bcrypt = require('bcrypt');
const { query } = require('../db');
const { signToken } = require('../middleware/auth');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', async (req, res) => {
  const { email, password, device_token } = req.body || {};

  if (!email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Valid email is required' });
  }
  if (!password || password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  try {
    const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rowCount > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await query(
      'INSERT INTO users (email, password_hash, device_token) VALUES ($1, $2, $3) RETURNING id, email, created_at',
      [email, passwordHash, device_token || null]
    );

    const user = result.rows[0];
    const token = signToken(user.id);

    return res.status(201).json({
      user: { id: user.id, email: user.email },
      token,
    });
  } catch (err) {
    console.error('POST /api/auth/register failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password, device_token } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const result = await query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rowCount === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (device_token) {
      await query('UPDATE users SET device_token = $1 WHERE id = $2', [device_token, user.id]);
    }

    const token = signToken(user.id);
    return res.json({
      user: { id: user.id, email: user.email },
      token,
    });
  } catch (err) {
    console.error('POST /api/auth/login failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
