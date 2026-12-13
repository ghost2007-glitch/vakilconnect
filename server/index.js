import 'dotenv/config';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';
import hpp from 'hpp';
import mongoose from 'mongoose';
import { connectDB, ensureIndexes } from './config/db.js';
import { startBookingExpirationJob } from './jobs/bookingExpiration.js';
import { apiLimiter } from './middleware/securityMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import lawyerRoutes from './routes/lawyerRoutes.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Fatal: JWT_SECRET must be set and at least 32 characters long.');
  process.exit(1);
}

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet());
app.use(compression());

const allowlist = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }
      if (allowlist.includes(origin)) {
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

app.get('/api/health', (_req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    status: 'ok',
    service: 'vakilconnect-server',
    database: states[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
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

let server;

connectDB()
  .then(async () => {
    await ensureIndexes();
    startBookingExpirationJob();

    server = app.listen(PORT, () => {
      console.log(`VakilConnect server listening on http://localhost:${PORT}`);
    });
    server.keepAliveTimeout = 65000;
    server.headersTimeout = 66000;
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });

async function shutdown(signal) {
  console.log(`${signal} received: shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.disconnect();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
