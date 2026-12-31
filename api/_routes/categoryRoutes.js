import express from 'express';
import mongoose from 'mongoose';
import Category from '../_models/Category.js';
import { protect, admin } from '../_middleware/auth.js';
import { upload } from '../_config/cloudinary.js';
import { getCache, setCache, invalidateCachePrefix } from '../_utils/apiCache.js';

const CATEGORY_CACHE_KEY = 'categories:all';
const CATEGORY_CACHE_TTL_MS = 120_000;

const router = express.Router();

// Get all categories (Public)
router.get('/', async (req, res) => {
  try {
    const cached = getCache(CATEGORY_CACHE_KEY);
    if (cached !== undefined) {
      res.set('Cache-Control', 'public, max-age=0, must-revalidate');
      return res.json(cached);
    }
    const categories = await Category.find({}).select('-__v').lean();
    setCache(CATEGORY_CACHE_KEY, categories, CATEGORY_CACHE_TTL_MS);
    res.set('Cache-Control', 'public, max-age=0, must-revalidate');
    res.json(categories);
  } catch {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Create category (Admin only)
router.post('/', protect, admin, upload.single('image'), async (req, res) => {
  try {
    const { name, desc, parent, status } = req.body;
    
    const categoryExists = await Category.findOne({ name });
    if (categoryExists) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const category = new Category({
      name,
      desc,
      parent: parent || 'None',
      status: status || 'Active',
      image: req.file ? req.file.path : ''
    });

    const createdCategory = await category.save();
    invalidateCachePrefix('categories:');
    invalidateCachePrefix('home:');
    res.status(201).json(createdCategory);
  } catch (error) {
    console.error('Category create error:', error.message);
    res.status(400).json({ message: 'Error creating category' });
  }
});

// Delete category (Admin only)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }
    const category = await Category.findById(req.params.id);
    if (category) {
      await category.deleteOne();
      invalidateCachePrefix('categories:');
      invalidateCachePrefix('home:');
      res.json({ message: 'Category removed' });
    } else {
      res.status(404).json({ message: 'Category not found' });
    }
  } catch {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Update category (Admin only)
router.put('/:id', protect, admin, upload.single('image'), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }
    const { name, desc, parent, status } = req.body;
    const category = await Category.findById(req.params.id);

    if (category) {
      category.name = name || category.name;
      category.desc = desc !== undefined ? desc : category.desc;
      category.parent = parent || category.parent;
      category.status = status || category.status;
      
      if (req.file) {
        category.image = req.file.path;
      }

      const updatedCategory = await category.save();
      invalidateCachePrefix('categories:');
      invalidateCachePrefix('home:');
      res.json(updatedCategory);
    } else {
      res.status(404).json({ message: 'Category not found' });
    }
  } catch (error) {
    console.error('Category update error:', error.message);
    res.status(400).json({ message: 'Error updating category' });
  }
});

export default router;
