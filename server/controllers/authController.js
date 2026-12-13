import jwt from 'jsonwebtoken';
import {
  AUTH_COOKIE_NAME,
  getCookieOptions,
  JWT_SIGN_OPTIONS,
} from '../middleware/authMiddleware.js';
import Availability from '../models/Availability.js';
import LawyerProfile from '../models/LawyerProfile.js';
import User from '../models/User.js';

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    JWT_SIGN_OPTIONS
  );
}

function makeSlug(name) {
  const base = name
    .toLowerCase()
    .replace(/^adv\.?\s*/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'advocate'}-${suffix}`;
}

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    if (role === 'lawyer') {
      const enrolmentNum = `IND/${Math.floor(1000 + Math.random() * 8999)}/${new Date().getFullYear()}`;
      const profile = await LawyerProfile.create({
        user: user._id,
        slug: makeSlug(name),
        name,
        barEnrolmentNo: enrolmentNum,
        stateBarCouncil: 'Bar Council of India',
        practiceAreas: ['Corporate Law'],
        practiceAreaKeys: ['corporate'],
        profileTags: ['Corporate Law'],
        city: 'New Delhi',
        languages: ['English', 'Hindi'],
        languagesDetailed: ['English (Fluent)', 'Hindi (Fluent)'],
        experienceYears: 5,
        courtsSummary: 'High Court',
        courtsList: ['High Court of Delhi'],
        about: `${name} is a registered advocate on VakilConnect available for preliminary legal consultations.`,
        verificationStatus: 'Pending',
      });

      await Availability.create({
        lawyer: user._id,
        lawyerProfile: profile._id,
      });
    }

    const token = signToken(user);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

    return res.status(201).json({
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

    return res.status(200).json({
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(_req, res) {
  const options = getCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    path: options.path,
  });
  return res.status(200).json({ message: 'Logged out successfully.' });
}

export async function getMe(req, res) {
  return res.status(200).json({
    user: req.user.toSafeObject(),
  });
}
