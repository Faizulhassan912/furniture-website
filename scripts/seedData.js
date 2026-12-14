import mongoose from 'mongoose';
import {
  loadLocalEnv,
  assertSafeDatabaseForLocal,
} from '../api/_utils/dbGuard.js';

loadLocalEnv();

import Category from '../api/_models/Category.js';
import Product from '../api/_models/Product.js';

const categories = [
  { name: 'Beds', desc: 'Beautiful custom beds for kids', status: 'Active', image: '/images/categories/bunk-beds.webp' },
  { name: 'Desks', desc: 'Study desks that inspire', status: 'Active', image: '/images/categories/study-tables.webp' },
  { name: 'Storage', desc: 'Wardrobes and toy storage', status: 'Active', image: '/images/categories/wardrobes.webp' }
];

const products = [
  {
    name: 'Adventure Bunk Bed',
    slug: 'adventure-bunk-bed',
    category: 'Beds',
    description: 'A magical bunk bed that brings adventure to your kids room. Solid wood construction ensures safety and durability.',
    dimensions: { length: 75, width: 42, height: 65 },
    material: 'Pine Wood',
    finish: 'Natural Matte',
    ageGroup: '4-12 years',
    colors: ['Natural Wood', 'White', 'Navy Blue'],
    featured: true,
    price: 45000,
    stock: 5,
    image: '/images/categories/bunk-beds.webp',
    images: ['/images/categories/bunk-beds.webp', '/images/hero/hero-1-bunk-bed.webp']
  },
  {
    name: 'Creative Study Desk',
    slug: 'creative-study-desk',
    category: 'Desks',
    description: 'Perfect for homework and arts & crafts. Features built-in storage and an adjustable height chair.',
    dimensions: { length: 48, width: 24, height: 30 },
    material: 'Birch Plywood',
    finish: 'Glossy White',
    ageGroup: '6-14 years',
    colors: ['White', 'Pastel Pink', 'Mint Green'],
    featured: true,
    price: 25000,
    stock: 10,
    image: '/images/categories/study-tables.webp',
    images: ['/images/categories/study-tables.webp']
  },
  {
    name: 'Car Racing Bed',
    slug: 'car-racing-bed',
    category: 'Beds',
    description: 'Speed into dreamland with our awesome car racing bed! Perfect for little racers.',
    dimensions: { length: 80, width: 45, height: 25 },
    material: 'MDF',
    finish: 'Glossy Red',
    ageGroup: '3-8 years',
    colors: ['Racing Red', 'Blue', 'Black'],
    featured: false,
    price: 55000,
    stock: 2,
    image: '/images/categories/car-beds.webp',
    images: ['/images/categories/car-beds.webp']
  }
];

const seedData = async () => {
  try {
    const target = assertSafeDatabaseForLocal(process.env.MONGO_URI, { forceDevOnly: true });
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected to database: ${target.dbName}`);

    await Category.deleteMany();
    await Product.deleteMany();
    console.log('Cleared existing data.');

    await Category.insertMany(categories);
    console.log('Categories seeded.');

    await Product.insertMany(products);
    console.log('Products seeded.');

    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
