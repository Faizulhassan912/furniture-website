import jwt from 'jsonwebtoken';
import User from '../_models/User.js';

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Gatekeeper tokens must never work as bearer access tokens.
    // Legacy tokens without a `purpose` claim remain valid until expiry or tokenVersion increment.
    if (decoded.purpose !== undefined && decoded.purpose !== 'access') {
      return res.status(401).json({ message: 'Not authorized, invalid token' });
    }

    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    const currentVersion = req.user.tokenVersion ?? 0;
    if (decoded.tokenVersion !== undefined) {
      if (decoded.tokenVersion !== currentVersion) {
        return res.status(401).json({ message: 'Not authorized, session expired' });
      }
    } else if (currentVersion > 0) {
      return res.status(401).json({ message: 'Not authorized, session expired' });
    }

    return next();
  } catch (error) {
    console.error('Auth token verification failed:', error.message);
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

export const admin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authorized, no user' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized as an admin' });
  }

  return next();
};
