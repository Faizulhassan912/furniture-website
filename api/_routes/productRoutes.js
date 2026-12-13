import express from 'express';
import Product from '../_models/Product.js';
import Category from '../_models/Category.js';
import { protect } from '../_middleware/auth.js';
import { upload } from '../_config/cloudinary.js';
import {
  PRODUCT_BADGE_VALUES,
  MAX_PRODUCT_BADGES,
  normalizeBadgeList,
} from '../_constants/productBadges.js';
import fs from 'fs';
import path from 'path';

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

// @desc    Shuffle all products
// @route   GET /api/products/shuffle
// @access  Public (Temporary)
router.get('/shuffle', async (req, res) => {
  try {
    const products = await Product.find({}, '_id');
    const bulkOps = products.map(p => ({
      updateOne: {
        filter: { _id: p._id },
        update: { $set: { randomSeed: Math.random() } }
      }
    }));
    
    if (bulkOps.length > 0) {
      await Product.collection.bulkWrite(bulkOps);
    }
    res.json({ message: `Successfully shuffled ${bulkOps.length} products.` });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @desc    Temporary script to fix bulk prices
// @route   GET /api/products/fix-prices
// @access  Public (Temporary)
router.get('/fix-prices', async (req, res) => {
  try {
    // Queen Size Bunk Bed
    await Product.updateMany(
      { $or: [{ category: { $regex: /Queen Size Bunk Bed/i } }, { name: { $regex: /Queen Size Bunk Bed/i } }] },
      { $set: { price: 65000, 'dimensions.length': 90, 'dimensions.width': 78, 'dimensions.height': 66 } }
    );
    
    // Pilors Bunk Bed
    await Product.updateMany(
      { $or: [{ category: { $regex: /Pilor.*Bunk Bed/i } }, { name: { $regex: /Pilor.*Bunk Bed/i } }] },
      { $set: { price: 60000, 'dimensions.length': 96, 'dimensions.width': 42, 'dimensions.height': 66 } }
    );

    // Tub Bunk Bed
    await Product.updateMany(
      { $or: [{ category: { $regex: /Tub Bunk Bed/i } }, { name: { $regex: /Tub Bunk Bed/i } }] },
      { $set: { price: 55000, 'dimensions.length': 114, 'dimensions.width': 36, 'dimensions.height': 60 } }
    );

    // Simple Bunk Bed
    await Product.updateMany(
      { $or: [{ category: { $regex: /Simple Bunk Bed/i } }, { name: { $regex: /Simple Bunk Bed/i } }] },
      { $set: { price: 50000 } }
    );

    // Car Hut Bunk Bed
    await Product.updateMany(
      { $or: [{ category: { $regex: /Car Hut Bunk Bed/i } }, { name: { $regex: /Car Hut Bunk Bed/i } }] },
      { $set: { price: 50000 } }
    );

    // Babycots with crib (In DB, category is "With Cabin")
    await Product.updateMany(
      { category: "With Cabin" },
      { $set: { price: 35000, 'dimensions.length': 56, 'dimensions.width': 24, 'dimensions.height': 30 } }
    );
    
    // Babycots without crib (In DB, category is "Without Cabin")
    await Product.updateMany(
      { category: "Without Cabin" },
      { $set: { price: 30000, 'dimensions.length': 48, 'dimensions.width': 24, 'dimensions.height': 30 } }
    );

    // Remove height from Car Beds
    await Product.updateMany(
      { $or: [{ category: { $regex: /car bed/i } }, { name: { $regex: /car bed/i } }] },
      { $unset: { 'dimensions.height': "" } }
    );

    // Remove height from Single Beds
    await Product.updateMany(
      { $or: [{ category: { $regex: /single bed/i } }, { name: { $regex: /single bed/i } }] },
      { $unset: { 'dimensions.height': "" } }
    );

    // Wardrobe Full Double Door
    await Product.updateMany(
      { $or: [{ category: { $regex: /Wardrobe Full Double Door/i } }, { name: { $regex: /Wardrobe Full Double Door/i } }] },
      { $set: { 'dimensions.length': 16, 'dimensions.width': 36, 'dimensions.height': 60 } }
    );

    // Wardrobe Double Door
    await Product.updateMany(
      { $or: [{ category: { $regex: /Wardrobe Double Door/i } }, { name: { $regex: /Wardrobe Double Door/i } }] },
      { $set: { 'dimensions.length': 16, 'dimensions.width': 36, 'dimensions.height': 60 } }
    );

    // Wardrobe Triple Door
    await Product.updateMany(
      { $or: [{ category: { $regex: /Wardrobe Triple Door/i } }, { name: { $regex: /Wardrobe Triple Door/i } }] },
      { $set: { 'dimensions.length': 24, 'dimensions.width': 48, 'dimensions.height': 72 } }
    );

    // Dressing table
    await Product.updateMany(
      { $or: [{ category: { $regex: /dressing/i } }, { name: { $regex: /dressing/i } }] },
      { $unset: { 'dimensions.length': "", 'dimensions.height': "" } }
    );

    const products = await Product.find({}, 'name category price dimensions');
    fs.writeFileSync(path.join(process.cwd(), 'api', 'products-dump.json'), JSON.stringify(products, null, 2));

    res.json({ message: "SUCCESS! All prices and dimensions have been updated successfully! Aap is page ko band kar sakte hain." });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @desc    Migrate dimensions from feet to inches
// @route   GET /api/products/migrate-dimensions
// @access  Public (Temporary)
router.get('/migrate-dimensions', async (req, res) => {
  try {
    const products = await Product.find({});
    let updatedCount = 0;
    for (const p of products) {
      let changed = false;
      if (p.dimensions) {
        if (p.dimensions.length && p.dimensions.length < 20) {
          p.dimensions.length = p.dimensions.length * 12;
          changed = true;
        }
        if (p.dimensions.width && p.dimensions.width < 20) {
          p.dimensions.width = p.dimensions.width * 12;
          changed = true;
        }
        if (p.dimensions.height && p.dimensions.height < 20) {
          p.dimensions.height = p.dimensions.height * 12;
          changed = true;
        }
        if (changed) {
          await p.save();
          updatedCount++;
        }
      }
    }
    res.json({ message: `Successfully converted dimensions to inches for ${updatedCount} products.` });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @desc    Fetch all products (with search and filters)
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, page, limit, badge, sort } = req.query;

    const conditions = [];

    // 1. Search by name or description
    if (search) {
      const searchTerms = search.trim().split(/\s+/);
      const regexes = searchTerms.map(t => new RegExp(t, 'i'));

      conditions.push({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } },
          { tags: { $in: regexes } }
        ]
      });
    }

    // 2. Filter by category
    if (category && category !== 'All') {
      // Check if it's a parent category
      const subCategories = await Category.find({ parent: category });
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

    // If page is provided, we do pagination. Otherwise, return all matching products.
    if (page) {
      const pageNum = parseInt(page) || 1;
      const limitNum = parseInt(limit) || 24;
      const skip = (pageNum - 1) * limitNum;

      const total = await Product.countDocuments(query);
      const products = await Product.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum);

      return res.json({
        products,
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum)
      });
    } else {
      const products = await Product.find(query).sort(sortOption);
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
    const product = await Product.findOne({ slug: req.params.slug });
    if (product) {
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
router.post('/', protect, upload.array('images', 5), async (req, res) => {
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
      image: req.files && req.files.length > 0 ? req.files[0].path : '/images/placeholder.jpg',
      images: req.files && req.files.length > 0 ? req.files.map(f => f.path) : ['/images/placeholder.jpg']
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    console.error("Error saving product:", error);
    res.status(400).json({ message: 'Invalid product data', error: error.message, stack: error.stack });
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await Product.findByIdAndDelete(req.params.id);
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
router.put('/:id', protect, upload.array('images', 5), async (req, res) => {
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
      if (price !== undefined) product.price = Number(price);
      if (stock !== undefined) product.stock = Number(stock);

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
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(400).json({ message: 'Invalid product data', error: error.message });
  }
});

export default router;
