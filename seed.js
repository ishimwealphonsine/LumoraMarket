require('dotenv').config();

const mongoose = require('mongoose');
const slugify = require('slugify');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const User = require('./models/User');

const image = (seed) => `https://picsum.photos/seed/lumora-${seed}/900/700`;

const products = [
  ['Wireless Headphones', 'AudioPulse', 'Electronics', 129, 99, 'Immersive wireless audio with cushion comfort and active noise reduction.', true, true],
  ['Smart Watch', 'VitaLoop', 'Electronics', 189, 149, 'A polished fitness and notification companion with long battery life.', true, true],
  ['Running Shoes', 'StrideHaus', 'Fashion', 118, 89, 'Lightweight everyday trainers designed for soft landings and confident grip.', true, false],
  ['Laptop Backpack', 'CarryCraft', 'Accessories', 84, 69, 'A sleek work backpack with padded storage, smart pockets, and weather resistance.', false, false],
  ['Skincare Set', 'GlowTheory', 'Beauty', 76, 59, 'A gentle daily skincare ritual with cleanser, serum, and moisturizer.', true, true],
  ['LED Desk Lamp', 'LumaNest', 'Home', 64, 49, 'Adjustable warm-to-cool desk lighting with touch controls and a compact base.', false, true],
  ['Bluetooth Speaker', 'BassBloom', 'Electronics', 96, 79, 'Portable room-filling sound with deep bass and splash-resistant build.', true, false],
  ['Cotton Hoodie', 'North Loom', 'Fashion', 72, 55, 'Soft brushed cotton hoodie with a modern fit and premium stitching.', false, false],
  ['Fitness Bottle', 'HydraForm', 'Fitness', 34, 25, 'Insulated stainless bottle that keeps drinks cold through long training days.', false, true],
  ['Gaming Mouse', 'ClickForge', 'Electronics', 58, 43, 'Responsive ergonomic mouse with adjustable DPI and soft glow lighting.', false, true],
  ['Minimalist Wallet', 'Atelier Fold', 'Accessories', 49, 39, 'Slim leather wallet with RFID protection and refined edge finishing.', true, false],
  ['Home Aroma Diffuser', 'CalmAura', 'Home', 69, 52, 'Quiet mist diffuser with ambient light modes for calm living spaces.', true, true]
];

const buildProduct = ([name, brand, category, price, discountPrice, description, isFeatured, isDeal], index) => ({
  name,
  slug: slugify(name, { lower: true, strict: true }),
  description,
  category,
  brand,
  price,
  discountPrice,
  currency: 'USD',
  stock: 20 + index * 3,
  rating: Number((4.2 + (index % 7) * 0.1).toFixed(1)),
  reviewsCount: 32 + index * 9,
  image: image(index + 1),
  gallery: [image(`${index + 1}-a`), image(`${index + 1}-b`)],
  features: ['Premium materials', 'Fast dispatch', 'Trusted seller', 'Easy returns'],
  specifications: {
    Warranty: '12 months',
    Origin: 'Lumora verified partner',
    Condition: 'New'
  },
  isFeatured,
  isDeal
});

const seed = async () => {
  await connectDB();
  await Product.deleteMany({});
  await Product.insertMany(products.map(buildProduct));

  const adminEmail = 'admin@lumoramarket.com';
  const adminExists = await User.findOne({ email: adminEmail });
  if (!adminExists) {
    await User.create({
      name: 'Lumora Admin',
      email: adminEmail,
      phone: '+256700000000',
      password: 'Admin12345!',
      country: 'Uganda',
      preferredLanguage: 'English',
      role: 'admin'
    });
  }

  console.log('Seeded Lumora Market products and admin account.');
  console.log('Admin login: admin@lumoramarket.com / Admin12345!');
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
