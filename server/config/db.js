import mongoose from 'mongoose';
import Availability from '../models/Availability.js';
import Booking from '../models/Booking.js';
import LawyerProfile from '../models/LawyerProfile.js';
import User from '../models/User.js';

const globalForMongoose = globalThis;

if (!globalForMongoose.__mongooseCache) {
  globalForMongoose.__mongooseCache = {
    conn: null,
    promise: null,
    indexesReady: false,
    indexPromise: null,
  };
}

const cache = globalForMongoose.__mongooseCache;

export async function connectDB() {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is missing in environment variables.');
  }

  if (!cache.promise) {
    const isServerless = Boolean(process.env.VERCEL);
    const defaultPoolSize = isServerless ? 10 : 50;
    const maxPoolSize = Number(process.env.MONGO_MAX_POOL_SIZE) || defaultPoolSize;

    cache.promise = mongoose
      .connect(mongoUri, {
        autoIndex: true,
        maxPoolSize,
        minPoolSize: isServerless ? 0 : 5,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      })
      .then((conn) => {
        cache.conn = conn;
        if (!isServerless) {
          console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        }
        return conn;
      })
      .catch((err) => {
        cache.promise = null;
        cache.conn = null;
        throw err;
      });
  }

  return cache.promise;
}

export async function ensureIndexes() {
  await Promise.all([
    User.syncIndexes(),
    LawyerProfile.syncIndexes(),
    Availability.syncIndexes(),
    Booking.syncIndexes(),
  ]);

  const bookingIndexes = await Booking.collection.indexes();
  const slotIndex = bookingIndexes.find(
    (idx) =>
      idx.unique === true &&
      idx.key?.lawyer === 1 &&
      idx.key?.slotStart === 1 &&
      idx.partialFilterExpression?.isActive === true
  );

  if (!slotIndex) {
    throw new Error(
      'Required unique partial index { lawyer: 1, slotStart: 1 } (isActive: true) was not found on bookings.'
    );
  }

  if (!process.env.VERCEL) {
    console.log(`Verified booking unique partial index: ${slotIndex.name}`);
  }
  return bookingIndexes;
}

export async function ensureIndexesOnce() {
  if (cache.indexesReady) {
    return;
  }
  if (!cache.indexPromise) {
    cache.indexPromise = ensureIndexes()
      .then(() => {
        cache.indexesReady = true;
      })
      .catch((err) => {
        cache.indexPromise = null;
        throw err;
      });
  }
  return cache.indexPromise;
}
