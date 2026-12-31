import express from 'express';
import mongoose from 'mongoose';
import Product from '../_models/Product.js';
import Category from '../_models/Category.js';
import { protect, admin } from '../_middleware/auth.js';
import { upload } from '../_config/cloudinary.js';
import { MAX_PRODUCT_BADGES, normalizeBadgeList } from '../_constants/productBadges.js';
import { getCache, setCache, invalidateCachePrefix } from '../_utils/apiCache.js';
import {
  ALLOWED_SORTS,
  parseAndValidateBadges,
  buildProductQuery,
} from '../_utils/productValidation.js';

const router = express.Router();
const PRODUCT_CACHE_PREFIX = 'products:';
const PRODUCT_CACHE_TTL_MS = 60_000;

const clearProductCaches = () => {
  invalidateCachePrefix(PRODUCT_CACHE_PREFIX);
  invalidateCachePrefix('home:');
};

// GET /api/products (Public — supports search, category, price, badge, sort, page, limit)
router.get('/', async (req, res) => {
  try {
    const { page, limit, sort } = req.query;
    const { query, validBadge } = await buildProductQuery(req.query, Category);
    const sortOption =
      (typeof sort === 'string' && ALLOWED_SORTS[sort]) ||
      (validBadge ? { createdAt: -1, _id: -1 } : { randomSeed: -1 });

    const cacheKey = `${PRODUCT_CACHE_PREFIX}${req.originalUrl}`;
    const cached = getCache(cacheKey);
    if (cached !== undefined) {
      res.set('Cache-Control', 'public, max-age=0, must-revalidate');
      return res.json(cached);
    }

    if (page) {
      const pageNum = parseInt(page) || 1;
      const limitNum = parseInt(limit) || 24;
      const skip = (pageNum - 1) * limitNum;
      const [total, products] = await Promise.all([
        Product.countDocuments(query),
        Product.find(query).select('-__v').sort(sortOption).skip(skip).limit(limitNum).lean(),
      ]);
      const payload = { products, total, page: pageNum, totalPages: Math.ceil(total / limitNum) };
      setCache(cacheKey, payload, PRODUCT_CACHE_TTL_MS);
      res.set('Cache-Control', 'public, max-age=0, must-revalidate');
      return res.json(payload);
    }

    const products = await Product.find(query).select('-__v').sort(sortOption).lean();
    setCache(cacheKey, products, PRODUCT_CACHE_TTL_MS);
    res.set('Cache-Control', 'public, max-age=0, must-revalidate');
    return res.json(products);
  } catch (error) {
    console.error('Product list error:', error.message);
    return res.status(500).json({ message: 'Server Error' });
  }
});

// GET /api/products/:slug (Public)
router.get('/:slug', async (req, res) => {
  try {
    const cacheKey = `${PRODUCT_CACHE_PREFIX}slug:${req.params.slug}`;
    const cached = getCache(cacheKey);
    if (cached !== undefined) {
      res.set('Cache-Control', 'public, max-age=0, must-revalidate');
      return res.json(cached);
    }
    const product = await Product.findOne({ slug: req.params.slug }).select('-__v').lean();
    if (!product) return res.status(404).json({ message: 'Product not found' });
    setCache(cacheKey, product, PRODUCT_CACHE_TTL_MS);
    res.set('Cache-Control', 'public, max-age=0, must-revalidate');
    return res.json(product);
  } catch (error) {
    console.error('Product get error:', error.message);
    return res.status(500).json({ message: 'Server Error' });
  }
});

// POST /api/products (Admin)
router.post('/', protect, admin, upload.array('images', 5), async (req, res) => {
  try {
    const {
      name, slug, category, description, length, width, height,
      material, finish, ageGroup, featured, badges, price, stock,
    } = req.body;

    const badgeCheck = parseAndValidateBadges(badges);
    if (badgeCheck.error) return res.status(400).json({ message: badgeCheck.error });

    const isFeaturedFlag = featured === 'true' || featured === true;
    const resolvedBadges = badgeCheck.provided ? badgeCheck.badges : isFeaturedFlag ? ['featured'] : [];
    const resolvedFeatured = badgeCheck.provided ? resolvedBadges.includes('featured') : isFeaturedFlag;

    const product = new Product({
      name, slug, category, description,
      dimensions: {
        length: length ? Number(length) : undefined,
        width: width ? Number(width) : undefined,
        height: height ? Number(height) : undefined,
      },
      material, finish, ageGroup,
      featured: resolvedFeatured,
      badges: resolvedBadges,
      price: price ? Number(price) : 0,
      stock: stock ? Number(stock) : 0,
      image: req.files?.length > 0 ? req.files[0].path : '/images/placeholder.svg',
      images: req.files?.length > 0 ? req.files.map((f) => f.path) : ['/images/placeholder.svg'],
    });

    const createdProduct = await product.save();
    clearProductCaches();
    return res.status(201).json(createdProduct);
  } catch (error) {
    console.error('Error saving product:', error.message);
    return res.status(400).json({ message: 'Invalid product data' });
  }
});

// DELETE /api/products/:id (Admin)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    await Product.findByIdAndDelete(req.params.id);
    clearProductCaches();
    return res.json({ message: 'Product removed' });
  } catch (error) {
    console.error('Product delete error:', error.message);
    return res.status(500).json({ message: 'Server Error' });
  }
});

// PUT /api/products/:id (Admin)
router.put('/:id', protect, admin, upload.array('images', 5), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const {
      name, slug, category, description, length, width, height,
      material, finish, ageGroup, featured, badges, price, stock,
    } = req.body;

    const badgeCheck = parseAndValidateBadges(badges);
    if (badgeCheck.error) return res.status(400).json({ message: badgeCheck.error });

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (name !== undefined && name !== '') product.name = name;
    if (slug !== undefined && slug !== '') product.slug = slug;
    if (category !== undefined && category !== '') product.category = category;
    if (description !== undefined) product.description = description;
    if (length !== undefined || width !== undefined || height !== undefined) {
      product.dimensions = {
        length: length !== undefined ? (length ? Number(length) : undefined) : product.dimensions?.length,
        width: width !== undefined ? (width ? Number(width) : undefined) : product.dimensions?.width,
        height: height !== undefined ? (height ? Number(height) : undefined) : product.dimensions?.height,
      };
    }
    if (material !== undefined) product.material = material;
    if (finish !== undefined) product.finish = finish;
    if (ageGroup !== undefined) product.ageGroup = ageGroup;
    if (price !== undefined) {
      const parsedPrice = Number(price);
      if (Number.isFinite(parsedPrice) && parsedPrice >= 0) product.price = parsedPrice;
    }
    if (stock !== undefined) {
      const parsedStock = Number(stock);
      if (Number.isFinite(parsedStock) && parsedStock >= 0) product.stock = parsedStock;
    }
    if (badgeCheck.provided) {
      product.badges = badgeCheck.badges;
      product.featured = badgeCheck.badges.includes('featured');
    } else if (featured !== undefined) {
      const isFeat = featured === 'true' || featured === true;
      product.featured = isFeat;
      const current = Array.isArray(product.badges) ? [...product.badges] : [];
      if (isFeat && !current.includes('featured') && current.length < MAX_PRODUCT_BADGES) current.push('featured');
      product.badges = normalizeBadgeList(isFeat ? current : current.filter((b) => b !== 'featured'));
    }
    if (req.files?.length > 0) {
      product.image = req.files[0].path;
      product.images = req.files.map((f) => f.path);
    }

    const updatedProduct = await product.save();
    clearProductCaches();
    return res.json(updatedProduct);
  } catch (error) {
    console.error('Product update error:', error.message);
    return res.status(400).json({ message: 'Invalid product data' });
  }
});

export default router;
