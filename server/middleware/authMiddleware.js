import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const AUTH_COOKIE_NAME = 'vakilconnect_token';

export const JWT_SIGN_OPTIONS = {
  algorithm: 'HS256',
  issuer: 'vakilconnect-api',
  audience: 'vakilconnect-client',
  expiresIn: process.env.JWT_EXPIRES_IN || '1d',
};

export const JWT_VERIFY_OPTIONS = {
  algorithms: ['HS256'],
  issuer: 'vakilconnect-api',
  audience: 'vakilconnect-client',
};

export function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/',
    maxAge: 24 * 60 * 60 * 1000,
  };
}

export async function protect(req, res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token || typeof token !== 'string' || token.length > 2048) {
      return res.status(401).json({ message: 'Not authorized: authentication cookie missing' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, JWT_VERIFY_OPTIONS);
    if (!decoded?.id || !decoded?.role) {
      return res.status(401).json({ message: 'Not authorized: invalid token payload' });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Not authorized: account not found' });
    }

    if (user.role !== decoded.role) {
      return res.status(401).json({ message: 'Session invalidated due to role change' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Session expired. Please sign in again.' });
    }
    return res.status(401).json({ message: 'Not authorized: invalid session' });
  }
}

export function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Forbidden: you do not have permission to access this resource',
      });
    }

    next();
  };
}
