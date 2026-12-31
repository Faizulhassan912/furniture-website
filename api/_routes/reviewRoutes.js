import express from 'express';
import mongoose from 'mongoose';
import Review from '../_models/Review.js';
import { protect, admin } from '../_middleware/auth.js';
import { createPublicFormLimiter } from '../_middleware/rateLimiters.js';
import { isHoneypotTriggered, hasHtmlTags } from '../_utils/formValidation.js';
import { getCache, setCache, invalidateCachePrefix } from '../_utils/apiCache.js';

const REVIEW_CACHE_PREFIX = 'reviews:';
const REVIEW_CACHE_TTL_MS = 60_000;
const ALLOWED_REVIEW_STATUSES = ['Pending', 'Approved'];

const router = express.Router();
const reviewLimiter = createPublicFormLimiter();

// Require admin authentication when requesting unapproved/all reviews
const requireAdminForAll = (req, res, next) => {
  if (req.query.all === 'true') {
    return protect(req, res, () => admin(req, res, next));
  }
  return next();
};

// Get all reviews (Admin gets all via ?all=true, public gets only approved)
router.get('/', requireAdminForAll, async (req, res) => {
  try {
    const isAdminQuery = req.query.all === 'true';
    const filter = isAdminQuery ? {} : { status: 'Approved' };
    const page = parseInt(req.query.page, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 100);
    const startIndex = (page - 1) * limit;

    if (!isAdminQuery) {
      const cacheKey = `${REVIEW_CACHE_PREFIX}${page}:${limit}`;
      const cached = getCache(cacheKey);
      if (cached !== undefined) {
        res.set('Cache-Control', 'public, max-age=0, must-revalidate');
        return res.json(cached);
      }
      const [total, reviews] = await Promise.all([
        Review.countDocuments(filter),
        Review.find(filter).select('-__v').sort({ createdAt: -1 }).skip(startIndex).limit(limit).lean(),
      ]);
      const payload = { reviews, page, limit, totalPages: Math.ceil(total / limit), total };
      setCache(cacheKey, payload, REVIEW_CACHE_TTL_MS);
      res.set('Cache-Control', 'public, max-age=0, must-revalidate');
      return res.json(payload);
    }

    const [total, reviews] = await Promise.all([
      Review.countDocuments(filter),
      Review.find(filter).select('-__v').sort({ createdAt: -1 }).skip(startIndex).limit(limit).lean(),
    ]);

    res.json({ reviews, page, limit, totalPages: Math.ceil(total / limit), total });
  } catch {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Create a review (Public, rate-limited + validated + honeypot; always starts Pending)
router.post('/', reviewLimiter, async (req, res) => {
  try {
    if (isHoneypotTriggered(req.body)) {
      return res.status(201).json({
        message: 'Review submitted for approval.',
      });
    }

    const rawCustomer =
      typeof req.body?.customer === 'string' ? req.body.customer.trim() : '';
    const rawProduct =
      typeof req.body?.product === 'string' ? req.body.product.trim() : '';
    const rawComment =
      typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    const numericRating = Number(req.body?.rating);

    if (!rawCustomer || !rawProduct || !rawComment) {
      return res.status(400).json({
        message: 'Please provide your name, product, and review comment.',
      });
    }
    if (rawCustomer.length > 100) {
      return res.status(400).json({ message: 'Name must be 100 characters or fewer.' });
    }
    if (rawProduct.length > 200) {
      return res.status(400).json({ message: 'Product name must be 200 characters or fewer.' });
    }
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }
    if (rawComment.length > 1000) {
      return res.status(400).json({ message: 'Review comment must be 1000 characters or fewer.' });
    }
    if (hasHtmlTags(rawCustomer) || hasHtmlTags(rawProduct) || hasHtmlTags(rawComment)) {
      return res.status(400).json({ message: 'HTML tags are not allowed in reviews.' });
    }

    const review = new Review({
      customer: rawCustomer,
      product: rawProduct,
      rating: Math.round(numericRating),
      comment: rawComment,
      status: 'Pending',
      showOnHome: false,
    });
    const createdReview = await review.save();
    return res.status(201).json(createdReview);
  } catch (error) {
    console.error('Review create error:', error.message);
    return res.status(400).json({ message: 'Error creating review' });
  }
});

// Update review status / showOnHome (Admin only)
router.put('/:id', protect, admin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid review ID' });
    }
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (req.body.status !== undefined) {
      if (!ALLOWED_REVIEW_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ message: 'Invalid review status' });
      }
      review.status = req.body.status;
    }
    if (req.body.showOnHome !== undefined) review.showOnHome = Boolean(req.body.showOnHome);

    const updatedReview = await review.save();
    invalidateCachePrefix(REVIEW_CACHE_PREFIX);
    invalidateCachePrefix('home:');
    return res.json(updatedReview);
  } catch {
    return res.status(400).json({ message: 'Error updating review' });
  }
});

// Delete review (Admin only)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid review ID' });
    }
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    await review.deleteOne();
    invalidateCachePrefix(REVIEW_CACHE_PREFIX);
    invalidateCachePrefix('home:');
    return res.json({ message: 'Review removed' });
  } catch {
    return res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
