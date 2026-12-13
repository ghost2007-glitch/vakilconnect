import 'dotenv/config';
import crypto from 'node:crypto';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';
import hpp from 'hpp';
import mongoose from 'mongoose';
import { connectDB, ensureIndexesOnce } from './config/db.js';
import { expireStalePendingBookings } from './jobs/bookingExpiration.js';
import { apiLimiter } from './middleware/securityMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import lawyerRoutes from './routes/lawyerRoutes.js';

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet());
app.use(compression());

const allowlist = [process.env.CLIENT_ORIGIN, process.env.CLIENT_URL]
  .filter(Boolean)
  .flatMap((entry) => entry.split(','))
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowlist.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    maxAge: 86400,
  })
);

app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(hpp());
app.use('/api', apiLimiter);

function isValidCronAuth(authHeader, secret) {
  if (!secret || secret.length < 16 || typeof authHeader !== 'string') {
    return false;
  }
  const expected = `Bearer ${secret}`;
  const actualBuf = Buffer.from(authHeader, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'vakilconnect-api',
    health: '/api/health',
  });
});

app.get('/api/health', async (_req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  try {
    await connectDB();
    await mongoose.connection.db.admin().ping();
    return res.json({
      status: 'ok',
      service: 'vakilconnect-server',
      database: states[mongoose.connection.readyState] || 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(503).json({
      status: 'error',
      service: 'vakilconnect-server',
      database: states[mongoose.connection.readyState] || 'disconnected',
      message: isProduction ? 'Database connection unavailable.' : err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

app.get('/api/cron/expire-bookings', async (req, res, next) => {
  try {
    if (!isValidCronAuth(req.headers.authorization, process.env.CRON_SECRET)) {
      return res.status(401).json({ message: 'Unauthorized cron invocation.' });
    }
    await connectDB();
    const expiredCount = await expireStalePendingBookings();
    return res.json({
      ok: true,
      expiredCount,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return next(err);
  }
});

app.use('/api', async (_req, _res, next) => {
  try {
    await connectDB();
    await ensureIndexesOnce();
    return next();
  } catch (err) {
    return next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/lawyers', lawyerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api', dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request payload.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request payload is too large.' });
  }
  if (err.name === 'ValidationError') {
    const firstError = Object.values(err.errors)[0]?.message || 'Validation error.';
    return res.status(400).json({ message: firstError });
  }
  if (err.code === 11000) {
    return res.status(409).json({
      message: 'This slot was just booked by someone else. Please choose another time.',
    });
  }
  if (err.message === 'Origin not allowed by CORS policy') {
    return res.status(403).json({ message: err.message });
  }

  if (!isProduction) {
    console.error('Unhandled server error:', err);
  } else {
    console.error('Unhandled server error:', err.message);
  }

  return res.status(500).json({
    message: 'Internal server error.',
  });
});

export default app;
