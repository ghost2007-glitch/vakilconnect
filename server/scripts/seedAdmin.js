import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to run demo admin seed script when NODE_ENV=production.');
  process.exit(1);
}

async function seedAdmin() {
  try {
    await connectDB();

    const name = process.env.ADMIN_NAME || 'Verification Admin';
    const email = (process.env.ADMIN_EMAIL || 'admin@vakilconnect.demo').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || 'Demo@1234';

    let admin = await User.findOne({ email });
    if (admin) {
      if (admin.role !== 'admin') {
        admin.role = 'admin';
        await admin.save();
        console.log(`Updated existing user ${email} to admin role.`);
      } else {
        console.log(`Admin account already exists: ${email}`);
      }
    } else {
      admin = await User.create({
        name,
        email,
        password,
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
