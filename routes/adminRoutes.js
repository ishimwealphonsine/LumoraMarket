const express = require('express');
const multer = require('multer');
const slugify = require('slugify');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();
const upload = multer({ dest: 'public/uploads/' });

router.use(protect, adminOnly);

router.get('/', async (req, res) => {
  const [productsCount, ordersCount, usersCount, recentOrders] = await Promise.all([
    Product.countDocuments(),
    Order.countDocuments(),
    User.countDocuments(),
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5)
  ]);

  res.render('admin/dashboard', { title: 'Admin Dashboard', productsCount, ordersCount, usersCount, recentOrders });
});

router.get('/products', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.render('admin/products', { title: 'Manage Products', products });
});

router.get('/products/new', (req, res) => {
  res.render('admin/add-product', { title: 'Add Product', error: null, product: {} });
});

router.post('/products', upload.single('imageFile'), async (req, res) => {
  try {
    const body = productPayload(req);
    await Product.create(body);
    req.session.toast = 'Product added successfully.';
    res.redirect('/admin/products');
  } catch (error) {
    res.status(400).render('admin/add-product', { title: 'Add Product', error: error.message, product: req.body });
  }
});

router.get('/products/:id/edit', async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).render('404', { title: 'Product not found', message: 'This product could not be found.' });
  }
  res.render('admin/edit-product', { title: 'Edit Product', error: null, product });
});

router.put('/products/:id', upload.single('imageFile'), async (req, res) => {
  try {
    const existingProduct = await Product.findById(req.params.id);
    if (!existingProduct) {
      return res.status(404).render('404', { title: 'Product not found', message: 'This product could not be found.' });
    }
    await Product.findByIdAndUpdate(req.params.id, productPayload(req, existingProduct), { runValidators: true });
    req.session.toast = 'Product updated successfully.';
    res.redirect('/admin/products');
  } catch (error) {
    const product = await Product.findById(req.params.id);
    res.status(400).render('admin/edit-product', { title: 'Edit Product', error: error.message, product });
  }
});

router.delete('/products/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  req.session.toast = 'Product deleted.';
  res.redirect('/admin/products');
});

router.get('/orders', async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.render('admin/orders', { title: 'Manage Orders', orders });
});

router.put('/orders/:id/status', async (req, res) => {
  await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { runValidators: true });
  req.session.toast = 'Order status updated.';
  res.redirect('/admin/orders');
});

function productPayload(req, existingProduct = null) {
  const features = splitList(req.body.features);
  const gallery = splitList(req.body.gallery);
  const specifications = Object.fromEntries(
    splitList(req.body.specifications).map((row) => {
      const [key, ...value] = row.split(':');
      return [key.trim(), value.join(':').trim()];
    }).filter(([key, value]) => key && value)
  );

  return {
    name: req.body.name,
    slug: slugify(req.body.name || '', { lower: true, strict: true }),
    description: req.body.description,
    category: req.body.category,
    brand: req.body.brand,
    price: Number(req.body.price),
    discountPrice: req.body.discountPrice ? Number(req.body.discountPrice) : null,
    currency: req.body.currency || 'USD',
    stock: Number(req.body.stock),
    rating: Number(req.body.rating) || 0,
    reviewsCount: Number(req.body.reviewsCount) || 0,
    image: req.file ? `/uploads/${req.file.filename}` : (req.body.image || existingProduct?.image),
    gallery,
    features,
    specifications,
    isFeatured: req.body.isFeatured === 'on',
    isDeal: req.body.isDeal === 'on'
  };
}

function splitList(value) {
  return (value || '').split('\n').map((item) => item.trim()).filter(Boolean);
}

module.exports = router;
