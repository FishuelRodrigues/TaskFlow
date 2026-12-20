const express = require('express');
const bcrypt = require('bcrypt');
const { query } = require('../db');
const { signToken, authMiddleware } = require('../middleware/auth');
const { sendPushToToken, isFirebaseConfigured } = require('../services/firebase');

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

// Сохраняет FCM-токен после авторизации. Токен может обновляться Firebase.
router.post('/device-token', authMiddleware, async (req, res) => {
  const deviceToken = req.body?.device_token;

  if (typeof deviceToken !== 'string' || deviceToken.trim().length < 20) {
    return res.status(400).json({ error: 'A valid device_token is required' });
  }

  try {
    await query(
      'UPDATE users SET device_token = $1 WHERE id = $2',
      [deviceToken.trim(), req.user.userId]
    );
    return res.json({ success: true });
  } catch (err) {
    console.error('POST /api/auth/device-token failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Удаляет FCM-токен при выходе из аккаунта на этом устройстве.
router.delete('/device-token', authMiddleware, async (req, res) => {
  try {
    await query(
      'UPDATE users SET device_token = NULL WHERE id = $1',
      [req.user.userId]
    );
    return res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/auth/device-token failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Тестовый маршрут отправляет уведомление только текущему пользователю.
router.post('/test-notification', authMiddleware, async (req, res) => {
  if (!isFirebaseConfigured()) {
    return res.status(503).json({
      error: 'Firebase Admin is not configured on the server',
    });
  }

  try {
    const result = await query(
      'SELECT device_token FROM users WHERE id = $1',
      [req.user.userId]
    );
    const deviceToken = result.rows[0]?.device_token;

    if (!deviceToken) {
      return res.status(404).json({
        error: 'No device token is registered. Open the Android app and allow notifications.',
      });
    }

    const messageId = await sendPushToToken(deviceToken, {
      title: 'TaskFlow',
      body: 'Push-уведомления подключены!',
    });

    return res.json({ success: true, messageId });
  } catch (err) {
    console.error('POST /api/auth/test-notification failed:', err);
    return res.status(500).json({ error: 'Could not send test notification' });
  }
});

module.exports = router;
