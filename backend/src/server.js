require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const categoryRoutes = require('./routes/categories');

const app = express();
// CORS: фронтенд (Vite на :5173) обращается к API напрямую — нужен явный разрешение.
// Список origin'ов можно переопределить через CORS_ORIGINS (через запятую).
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
app.use(
  cors({
    origin(origin, callback) {
      // Разрешаем запросы без Origin (curl, Postman) и любые мобильные устройства в локальной сети
      if (!origin) return callback(null, true);
      const isLan = /^http:\/\/(192\.168|10\.|172\.(1[6-9]|2\d|3[01]))\.\d+\.\d+:\d+$/.test(origin);
      if (allowedOrigins.includes(origin) || isLan) return callback(null, true);
      if (origin === 'http://localhost') return callback(null, true);
      return callback(new Error('Not allowed by CORS'));
    },
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'taskflow-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/categories', categoryRoutes);

// 404 handler for unknown routes.
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Centralized error handler: any error propagated from async handlers
// (or thrown synchronously in middleware) ends up here instead of
// crashing the process.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  if (res.headersSent) return;
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
});

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`TaskFlow API listening on port ${PORT}`);
});

// Graceful shutdown so open connections are drained instead of killed.
['SIGINT', 'SIGTERM'].forEach((signal) => {
  process.on(signal, () => {
    console.log(`${signal} received, shutting down gracefully...`);
    server.close(() => process.exit(0));
  });
});

module.exports = app;


