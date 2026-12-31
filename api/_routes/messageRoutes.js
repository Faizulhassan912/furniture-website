import express from 'express';
import mongoose from 'mongoose';
import Message from '../_models/Message.js';
import { protect, admin } from '../_middleware/auth.js';
import { createPublicFormLimiter } from '../_middleware/rateLimiters.js';
import {
  isHoneypotTriggered,
  hasHtmlTags,
  isValidPhone,
  isValidOptionalEmail,
} from '../_utils/formValidation.js';

const router = express.Router();
const messageLimiter = createPublicFormLimiter();
const ALLOWED_MESSAGE_STATUSES = ['Unread', 'Read', 'Replied', 'Converted'];

// @desc    Submit a new message
// @route   POST /api/messages
// @access  Public (rate-limited + validated + honeypot)
router.post('/', messageLimiter, async (req, res) => {
  try {
    if (isHoneypotTriggered(req.body)) {
      return res.status(201).json({
        message: 'Inquiry submitted successfully.',
      });
    }

    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const rawEmail = req.body?.email;
    const rawSubject =
      typeof req.body?.subject === 'string' && req.body.subject.trim()
        ? req.body.subject.trim()
        : 'General Inquiry';
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (!rawName || !rawPhone || !rawMessage) {
      return res.status(400).json({ message: 'Please provide your name, phone number, and message.' });
    }
    if (rawName.length > 100) {
      return res.status(400).json({ message: 'Name must be 100 characters or fewer.' });
    }
    if (!isValidPhone(rawPhone)) {
      return res.status(400).json({ message: 'Please enter a valid phone number (10 to 15 digits).' });
    }
    if (!isValidOptionalEmail(rawEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (rawSubject.length > 200) {
      return res.status(400).json({ message: 'Subject must be 200 characters or fewer.' });
    }
    if (rawMessage.length > 2000) {
      return res.status(400).json({ message: 'Message must be 2000 characters or fewer.' });
    }
    if (hasHtmlTags(rawName) || hasHtmlTags(rawSubject) || hasHtmlTags(rawMessage)) {
      return res.status(400).json({ message: 'HTML tags are not allowed in form fields.' });
    }

    const newMessage = new Message({
      name: rawName,
      phone: rawPhone,
      subject: rawSubject,
      message: rawMessage,
    });

    const savedMessage = await newMessage.save();
    return res.status(201).json(savedMessage);
  } catch (error) {
    console.error('Message route error:', error.message);
    return res.status(500).json({ message: 'Server Error' });
  }
});

// @desc    Get all messages (supports optional ?page=&limit= pagination)
// @route   GET /api/messages
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
  try {
    if (req.query.page !== undefined) {
      const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
      const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
      const skip = (page - 1) * limit;

      const [total, messages] = await Promise.all([
        Message.countDocuments({}),
        Message.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit),
      ]);

      return res.json({
        messages,
        total,
        page,
        totalPages: Math.ceil(total / limit),
      });
    }

    const messages = await Message.find({}).sort({ createdAt: -1 });
    return res.json(messages);
  } catch (error) {
    console.error('Message route error:', error.message);
    return res.status(500).json({ message: 'Server Error' });
  }
});

// @desc    Update message status
// @route   PUT /api/messages/:id/status
// @access  Private/Admin
router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid message ID' });
    }
    const { status } = req.body || {};
    if (!ALLOWED_MESSAGE_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid message status' });
    }
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ message: 'Message not found' });
    message.status = status;
    return res.json(await message.save());
  } catch (error) {
    console.error('Message status update error:', error.message);
    return res.status(500).json({ message: 'Server Error' });
  }
});

// @desc    Delete a message
// @route   DELETE /api/messages/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid message ID' });
    }
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ message: 'Message not found' });
    await Message.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Message removed' });
  } catch (error) {
    console.error('Message delete error:', error.message);
    return res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
