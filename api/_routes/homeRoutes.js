import express from 'express';
import Content from '../_models/Content.js';
import Category from '../_models/Category.js';
import Product from '../_models/Product.js';
import Review from '../_models/Review.js';
import { getCache, setCache } from '../_utils/apiCache.js';

const router = express.Router();
const HOME_BUNDLE_CACHE_KEY = 'home:bundle';
const HOME_BUNDLE_TTL_MS = 60_000;

router.get('/', async (_req, res) => {
  try {
    const cached = getCache(HOME_BUNDLE_CACHE_KEY);
    if (cached !== undefined) {
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      return res.json(cached);
    }

    const [homeDoc, faqDoc, categories, newArrivals, bestSellers, featured, reviews] =
      await Promise.all([
        Content.findOne({ type: 'home' }).select('data').lean(),
        Content.findOne({ type: 'faq' }).select('data').lean(),
        Category.find({}).select('-__v').lean(),
        Product.find({ badges: 'new-arrival' })
          .select('-__v')
          .sort({ createdAt: -1, _id: -1 })
          .limit(8)
          .lean(),
        Product.find({ badges: 'best-seller' })
          .select('-__v')
          .sort({ createdAt: -1, _id: -1 })
          .limit(8)
          .lean(),
        Product.find({ $or: [{ badges: 'featured' }, { featured: true }] })
          .select('-__v')
          .sort({ createdAt: -1, _id: -1 })
          .limit(4)
          .lean(),
        Review.find({ status: 'Approved' })
          .select('-__v')
          .sort({ createdAt: -1 })
          .limit(6)
          .lean(),
      ]);

    const bundle = {
      home: homeDoc?.data || {},
      faq: faqDoc?.data || {},
      categories: Array.isArray(categories) ? categories : [],
      newArrivals: Array.isArray(newArrivals) ? newArrivals : [],
      bestSellers: Array.isArray(bestSellers) ? bestSellers : [],
      featured: Array.isArray(featured) ? featured : [],
      reviews: Array.isArray(reviews) ? reviews : [],
    };

    setCache(HOME_BUNDLE_CACHE_KEY, bundle, HOME_BUNDLE_TTL_MS);
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    return res.json(bundle);
  } catch (error) {
    console.error('Home bundle error:', error.message);
    return res.status(500).json({ message: 'Failed to load home bundle' });
  }
});

export default router;
