import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import { connectDB, ensureIndexesOnce } from './config/db.js';
import { startBookingExpirationJob } from './jobs/bookingExpiration.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Fatal: JWT_SECRET must be set and at least 32 characters long.');
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 5000;
let server;

connectDB()
  .then(async () => {
    await ensureIndexesOnce();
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
