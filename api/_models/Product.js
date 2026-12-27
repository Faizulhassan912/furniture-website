import mongoose from 'mongoose';
import {
  PRODUCT_BADGE_VALUES,
  MAX_PRODUCT_BADGES,
} from '../_constants/productBadges.js';

const productSchema = new mongoose.Schema({
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  name: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
  },
  stock: {
    type: Number,
    default: 0,
  },
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
  },
  material: String,
  finish: String,
  ageGroup: String,
  features: [String],
  colors: [String],
  featured: {
    type: Boolean,
    default: false,
  },
  badges: {
    type: [
      {
        type: String,
        enum: PRODUCT_BADGE_VALUES,
      },
    ],
    default: [],
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.length <= MAX_PRODUCT_BADGES,
      message: `A product can have at most ${MAX_PRODUCT_BADGES} badges.`,
    },
  },
  image: {
    type: String,
    required: true,
  },
  images: [String],
  randomSeed: {
    type: Number,
    default: () => Math.random()
  }
}, {
  timestamps: true,
});

productSchema.index({ badges: 1, createdAt: -1 });
productSchema.index({ category: 1, createdAt: -1 });
productSchema.index({ price: 1 });
productSchema.index({ randomSeed: -1 });

const Product = mongoose.model('Product', productSchema);

export default Product;
