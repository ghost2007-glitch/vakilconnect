import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';

export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return res.status(400).json({
        message: firstIssue?.message || 'Invalid request input.',
      });
    }
    req.body = parsed.data;
    return next();
  };
}

export function validateObjectId(paramName = 'id') {
  return (req, res, next) => {
    const value = req.params?.[paramName];
    if (!value || !mongoose.Types.ObjectId.isValid(value)) {
      return res.status(400).json({ message: `Invalid ${paramName} parameter.` });
    }
    return next();
  };
}

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.API_RATE_LIMIT_MAX) || 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again shortly.' },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please wait before trying again.' },
});

export const bookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.BOOKING_RATE_LIMIT_MAX) || 25,
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many booking requests. Please wait a few minutes before trying again.',
  },
});
