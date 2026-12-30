import express from 'express';
import Product from '../_models/Product.js';
import Category from '../_models/Category.js';
import { protect, admin } from '../_middleware/auth.js';
import { upload } from '../_config/cloudinary.js';
import {
  PRODUCT_BADGE_VALUES,
  MAX_PRODUCT_BADGES,
  normalizeBadgeList,
} from '../_constants/productBadges.js';
import { getCache, setCache, invalidateCachePrefix } from '../_utils/apiCache.js';

const PRODUCT_CACHE_PREFIX = 'products:';
const PRODUCT_CACHE_TTL_MS = 60_000;

const router = express.Router();

const ALLOWED_SORTS = {
  newest: { createdAt: -1, _id: -1 },
  'price-asc': { price: 1, _id: 1 },
  'price-desc': { price: -1, _id: -1 },
  'name-asc': { name: 1, _id: 1 },
  'name-desc': { name: -1, _id: -1 },
};

function parseAndValidateBadges(rawBadges) {
  if (rawBadges === undefined) {
    return { provided: false };
  }

  let parsed = rawBadges;
  if (typeof rawBadges === 'string') {
    const trimmed = rawBadges.trim();
    if (!trimmed) {
      return { provided: true, badges: [] };
    }
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return { error: 'Invalid badges format. Expected a JSON array of allowed badges.' };
    }
  }

  if (!Array.isArray(parsed)) {
    return { error: 'Badges must be an array.' };
  }
  if (parsed.length > MAX_PRODUCT_BADGES) {
    return { error: `Maximum ${MAX_PRODUCT_BADGES} badges allowed per product.` };
  }

  const seen = new Set();
  for (const item of parsed) {
    if (typeof item !== 'string' || !PRODUCT_BADGE_VALUES.includes(item)) {
      return { error: `Invalid badge value: ${String(item)}` };
    }
    if (seen.has(item)) {
      return { error: `Duplicate badge value: ${item}` };
    }
    seen.add(item);
  }

  return { provided: true, badges: normalizeBadgeList(parsed) };
}

// @desc    Fetch all products (with search and filters)
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, page, limit, badge, sort } = req.query;

    const conditions = [];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // 1. Search by name or description
    if (search) {
      const escapedSearch = escapeRegex(search.trim());
      const searchTerms = search.trim().split(/\s+/).filter(Boolean);
      const regexes = searchTerms.map((t) => new RegExp(escapeRegex(t), 'i'));

      conditions.push({
        $or: [
          { name: { $regex: escapedSearch, $options: 'i' } },
          { description: { $regex: escapedSearch, $options: 'i' } },
          { category: { $regex: escapedSearch, $options: 'i' } },
          { tags: { $in: regexes } }
        ]
      });
    }

    // 2. Filter by category
    if (category && category !== 'All') {
      // Check if it's a parent category
      const subCategories = await Category.find({ parent: category }).select('name').lean();
      if (subCategories.length > 0) {
        // It's a parent category, so match either the parent name itself or any of its subcategories
        const catNames = subCategories.map(c => c.name);
        catNames.push(category);
        conditions.push({ category: { $in: catNames } });
      } else {
        // It's a sub category (or a parent with no subs)
        conditions.push({ category });
      }
    }

    // 3. Filter by price range
    if (minPrice || maxPrice) {
      const priceFilter = {};
      if (minPrice) priceFilter.$gte = Number(minPrice);
      if (maxPrice) priceFilter.$lte = Number(maxPrice);
      conditions.push({ price: priceFilter });
    }

    // 4. Filter by validated badge allowlist (never pass raw input into query)
    const validBadge =
      typeof badge === 'string' && PRODUCT_BADGE_VALUES.includes(badge)
        ? badge
        : '';
    if (validBadge) {
      if (validBadge === 'featured') {
        conditions.push({ $or: [{ badges: 'featured' }, { featured: true }] });
      } else {
        conditions.push({ badges: validBadge });
      }
    }

    const query =
      conditions.length === 0
        ? {}
        : conditions.length === 1
          ? conditions[0]
          : { $and: conditions };

    const sortOption =
      (typeof sort === 'string' && ALLOWED_SORTS[sort]) ||
      (validBadge ? { createdAt: -1, _id: -1 } : { randomSeed: -1 });

    const cacheKey = `${PRODUCT_CACHE_PREFIX}${req.originalUrl}`;
    const cached = getCache(cacheKey);
    if (cached !== undefined) {
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      return res.json(cached);
    }

    // If page is provided, we do pagination. Otherwise, return all matching products.
    if (page) {
      const pageNum = parseInt(page) || 1;
      const limitNum = parseInt(limit) || 24;
      const skip = (pageNum - 1) * limitNum;

      const [total, products] = await Promise.all([
        Product.countDocuments(query),
        Product.find(query).select('-__v').sort(sortOption).skip(skip).limit(limitNum).lean(),
      ]);

      const payload = {
        products,
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
      };
      setCache(cacheKey, payload, PRODUCT_CACHE_TTL_MS);
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      return res.json(payload);
    } else {
      const products = await Product.find(query).select('-__v').sort(sortOption).lean();
      setCache(cacheKey, products, PRODUCT_CACHE_TTL_MS);
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      res.json(products);
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @desc    Fetch single product by slug
// @route   GET /api/products/:slug
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const cacheKey = `${PRODUCT_CACHE_PREFIX}slug:${req.params.slug}`;
    const cached = getCache(cacheKey);
    if (cached !== undefined) {
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      return res.json(cached);
    }
    const product = await Product.findOne({ slug: req.params.slug }).select('-__v').lean();
    if (product) {
      setCache(cacheKey, product, PRODUCT_CACHE_TTL_MS);
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
router.post('/', protect, admin, upload.array('images', 5), async (req, res) => {
  try {
    const {
      name, slug, category, description,
      length, width, height, material, finish, ageGroup, featured, badges, price, stock
    } = req.body;

    const badgeCheck = parseAndValidateBadges(badges);
    if (badgeCheck.error) {
      return res.status(400).json({ message: badgeCheck.error });
    }

    const isFeaturedFlag = featured === 'true' || featured === true;
    const resolvedBadges = badgeCheck.provided
      ? badgeCheck.badges
      : isFeaturedFlag
        ? ['featured']
        : [];
    const resolvedFeatured = badgeCheck.provided
      ? resolvedBadges.includes('featured')
      : isFeaturedFlag;

    const product = new Product({
      name,
      slug,
      category,
      description,
      dimensions: {
        length: length ? Number(length) : undefined,
        width: width ? Number(width) : undefined,
        height: height ? Number(height) : undefined,
      },
      material,
      finish,
      ageGroup,
      featured: resolvedFeatured,
      badges: resolvedBadges,
      price: price ? Number(price) : 0,
      stock: stock ? Number(stock) : 0,
      image: req.files && req.files.length > 0 ? req.files[0].path : '/images/placeholder.svg',
      images: req.files && req.files.length > 0 ? req.files.map(f => f.path) : ['/images/placeholder.svg']
    });

    const createdProduct = await product.save();
    invalidateCachePrefix(PRODUCT_CACHE_PREFIX);
    res.status(201).json(createdProduct);
  } catch (error) {
    console.error("Error saving product:", error);
    res.status(400).json({ message: 'Invalid product data', error: error.message });
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await Product.findByIdAndDelete(req.params.id);
      invalidateCachePrefix(PRODUCT_CACHE_PREFIX);
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put('/:id', protect, admin, upload.array('images', 5), async (req, res) => {
  try {
    const {
      name, slug, category, description,
      length, width, height, material, finish, ageGroup, featured, badges, price, stock
    } = req.body;

    const badgeCheck = parseAndValidateBadges(badges);
    if (badgeCheck.error) {
      return res.status(400).json({ message: badgeCheck.error });
    }

    const product = await Product.findById(req.params.id);

    if (product) {
      // Partial-update safe: only update fields that were explicitly provided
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
        if (isFeat && !current.includes('featured') && current.length < MAX_PRODUCT_BADGES) {
          current.push('featured');
        }
        product.badges = normalizeBadgeList(
          isFeat ? current : current.filter((b) => b !== 'featured')
        );
      }

      if (req.files && req.files.length > 0) {
        product.image = req.files[0].path;
        product.images = req.files.map(f => f.path);
      }

      const updatedProduct = await product.save();
      invalidateCachePrefix(PRODUCT_CACHE_PREFIX);
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(400).json({ message: 'Invalid product data', error: error.message });
  }
});

export default router;
