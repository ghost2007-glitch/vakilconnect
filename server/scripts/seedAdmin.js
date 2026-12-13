import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to run admin seed script when NODE_ENV=production.');
  process.exit(1);
}

if (process.env.ALLOW_SEED !== 'true' || !process.argv.includes('--confirm-seed')) {
  console.error(
    'Refusing to seed admin without explicit opt-in.\nRun: ALLOW_SEED=true node scripts/seedAdmin.js --confirm-seed'
  );
  process.exit(1);
}

const ADMIN_NAME = (process.env.ADMIN_NAME || 'Verification Admin').trim();
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

if (
  !ADMIN_EMAIL ||
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ADMIN_EMAIL) ||
  ADMIN_PASSWORD.length < 8 ||
  !/[A-Za-z]/.test(ADMIN_PASSWORD) ||
  !/\d/.test(ADMIN_PASSWORD)
) {
  console.error(
    'ADMIN_EMAIL (valid email) and ADMIN_PASSWORD (min 8 chars, containing a letter and a number) environment variables are required.'
  );
  process.exit(1);
}

async function seedAdmin() {
  try {
    await connectDB();

    let admin = await User.findOne({ email: ADMIN_EMAIL });
    if (admin) {
      if (admin.role !== 'admin') {
        admin.role = 'admin';
        await admin.save();
        console.log(`Updated existing user ${ADMIN_EMAIL} to admin role.`);
      } else {
        console.log(`Admin account already exists: ${ADMIN_EMAIL}`);
      }
    } else {
      admin = await User.create({
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        role: 'admin',
      });
      console.log(`Seeded admin account: ${admin.email} (id: ${admin._id})`);
    }
  } catch (err) {
    console.error('Failed to seed admin account:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
