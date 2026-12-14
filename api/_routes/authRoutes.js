import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../_models/User.js';
import { protect, admin } from '../_middleware/auth.js';
import { createAuthLimiter } from '../_middleware/rateLimiters.js';

const router = express.Router();
const loginLimiter = createAuthLimiter();
const gatekeeperLimiter = createAuthLimiter();

const GENERIC_AUTH_ERROR = { message: 'Invalid credentials' };

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      purpose: 'access',
      tokenVersion: user.tokenVersion ?? 0,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const generateGatekeeperToken = (userId) => {
  return jwt.sign(
    {
      id: userId,
      purpose: 'gatekeeper',
    },
    process.env.JWT_SECRET,
    { expiresIn: '5m' }
  );
};

// @desc    Auth user & get token (Admin Login)
// @route   POST /api/auth/login
// @access  Public (requires signed 5-minute gatekeeperToken)
router.post('/login', loginLimiter, async (req, res) => {
  const { username, password, gatekeeperToken } = req.body || {};

  try {
    if (!gatekeeperToken || typeof gatekeeperToken !== 'string') {
      return res.status(401).json(GENERIC_AUTH_ERROR);
    }

    let decodedGatekeeper;
    try {
      decodedGatekeeper = jwt.verify(gatekeeperToken, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json(GENERIC_AUTH_ERROR);
    }

    if (decodedGatekeeper?.purpose !== 'gatekeeper' || !decodedGatekeeper?.id) {
      return res.status(401).json(GENERIC_AUTH_ERROR);
    }

    const user = await User.findOne({ username });
    if (
      !user ||
      String(user._id) !== String(decodedGatekeeper.id) ||
      !(await user.matchPassword(password))
    ) {
      return res.status(401).json(GENERIC_AUTH_ERROR);
    }

    return res.json({
      _id: user._id,
      username: user.username,
      token: generateAccessToken(user),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @desc    Update admin password
// @route   PUT /api/auth/update-password
// @access  Private/Admin
router.put('/update-password', protect, admin, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};

  try {
    if (typeof newPassword !== 'string' || newPassword.length < 12) {
      return res.status(400).json({
        message: 'New password must be at least 12 characters long',
      });
    }

    const user = await User.findById(req.user._id);
    if (user && (await user.matchPassword(currentPassword))) {
      user.password = newPassword;
      user.tokenVersion = (user.tokenVersion ?? 0) + 1;
      await user.save();

      return res.json({
        message: 'Password updated successfully',
        token: generateAccessToken(user),
      });
    }

    return res.status(401).json({ message: 'Invalid current password' });
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @desc    Update admin username
// @route   PUT /api/auth/update-username
// @access  Private/Admin
router.put('/update-username', protect, admin, async (req, res) => {
  const { currentPassword, newUsername } = req.body || {};

  try {
    const user = await User.findById(req.user._id);

    if (user && (await user.matchPassword(currentPassword))) {
      const existing = await User.findOne({ username: newUsername });
      if (existing && existing._id.toString() !== user._id.toString()) {
        return res.status(400).json({ message: 'Username already taken' });
      }
      user.username = newUsername;
      await user.save();
      return res.json({ message: 'Username updated successfully' });
    }

    return res.status(401).json({ message: 'Invalid current password' });
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @desc    Update gatekeeper passcode
// @route   PUT /api/auth/update-gatekeeper
// @access  Private/Admin
router.put('/update-gatekeeper', protect, admin, async (req, res) => {
  const { currentPassword, newPasscode } = req.body || {};

  try {
    if (typeof newPasscode !== 'string' || newPasscode.length < 8) {
      return res.status(400).json({
        message: 'New passcode must be at least 8 characters long',
      });
    }
    if (newPasscode.toLowerCase() === 'admin2026') {
      return res.status(400).json({
        message: 'Gatekeeper passcode cannot be the default "admin2026"',
      });
    }

    const user = await User.findById(req.user._id);
    if (user && (await user.matchPassword(currentPassword))) {
      user.gatekeeperPasscode = newPasscode;
      user.tokenVersion = (user.tokenVersion ?? 0) + 1;
      await user.save();

      return res.json({
        message: 'Gatekeeper passcode updated successfully',
        token: generateAccessToken(user),
      });
    }

    return res.status(401).json({ message: 'Invalid current password' });
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @desc    Verify gatekeeper passcode (fail closed if unset; lazily upgrades plain-text hashes)
// @route   POST /api/auth/verify-gatekeeper
// @access  Public
router.post('/verify-gatekeeper', gatekeeperLimiter, async (req, res) => {
  const { passcode } = req.body || {};

  try {
    let user = await User.findOne({ role: 'admin' });
    if (!user) {
      user = await User.findOne();
    }

    if (!user || !user.gatekeeperPasscode) {
      return res.status(401).json({ success: false, ...GENERIC_AUTH_ERROR });
    }

    const { matched, needsUpgrade } = await user.matchGatekeeperPasscode(passcode);
    if (!matched) {
      return res.status(401).json({ success: false, ...GENERIC_AUTH_ERROR });
    }

    if (needsUpgrade) {
      // Mark modified so User.pre('save') hashes the legacy plain-text passcode with bcryptjs
      user.markModified('gatekeeperPasscode');
      await user.save();
    }

    return res.json({
      success: true,
      gatekeeperToken: generateGatekeeperToken(user._id),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

export default router;
