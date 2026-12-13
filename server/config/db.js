import mongoose from 'mongoose';
import Availability from '../models/Availability.js';
import Booking from '../models/Booking.js';
import LawyerProfile from '../models/LawyerProfile.js';
import User from '../models/User.js';

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is missing in environment variables.');
  }

  const conn = await mongoose.connect(mongoUri, {
    autoIndex: true,
    maxPoolSize: 50,
    minPoolSize: 5,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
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
    throw new Error('Required unique partial index { lawyer: 1, slotStart: 1 } (isActive: true) was not found on bookings.');
  }

  console.log(`Verified booking unique partial index: ${slotIndex.name}`);
  return bookingIndexes;
}
