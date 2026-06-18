const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 }).limit(12);
  res.render('index', {
    title: 'Lumora Market',
    featured: products.filter((product) => product.isFeatured).slice(0, 4),
    deals: products.filter((product) => product.isDeal).slice(0, 4),
    products: products.slice(0, 8)
  });
});

router.get('/about', (req, res) => {
  res.render('about', { title: 'About Lumora Market' });
});

router.get('/contact', (req, res) => {
  res.render('contact', { title: 'Contact Lumora Market', error: null, form: {} });
});

router.post('/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).render('contact', {
      title: 'Contact Lumora Market',
      error: 'Please complete all contact fields.',
      form: req.body
    });
  }

  req.session.toast = 'Message received. The Lumora team will reply soon.';
  return res.redirect('/contact');
});

router.post('/newsletter', (req, res) => {
  if (!req.body.email) {
    req.session.toast = 'Please enter your email to join the newsletter.';
    return res.redirect(req.get('Referrer') || '/');
  }

  req.session.toast = 'You are on the Lumora newsletter list.';
  return res.redirect(req.get('Referrer') || '/');
});

router.get('/forgot-password', (req, res) => {
  res.render('forgot-password', { title: 'Reset Password', error: null, form: {} });
});

router.post('/forgot-password', (req, res) => {
  if (!req.body.email) {
    return res.status(400).render('forgot-password', {
      title: 'Reset Password',
      error: 'Please enter your email address.',
      form: req.body
    });
  }

  req.session.toast = 'If that email exists, reset instructions will be sent.';
  return res.redirect('/login');
});

router.get('/dashboard', protect, async (req, res) => {
  const orders = await Order.find({ user: req.session.user._id }).sort({ createdAt: -1 }).limit(5);
  res.render('dashboard', { title: 'My Dashboard', orders });
});

router.get('/my-orders', protect, async (req, res) => {
  const orders = await Order.find({ user: req.session.user._id }).sort({ createdAt: -1 });
  res.render('orders', { title: 'My Orders', orders });
});

module.exports = router;
