const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

const getCart = (req) => {
  req.session.cart = req.session.cart || [];
  return req.session.cart;
};

const totals = (cart) => {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = subtotal > 150 || subtotal === 0 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  return { subtotal, shippingFee, tax, total: subtotal + shippingFee + tax };
};

router.get('/', (req, res) => {
  const cart = getCart(req);
  res.render('cart', { title: 'Shopping Cart', cart, totals: totals(cart) });
});

router.post('/add/:id', async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.redirect('/products');

  const cart = getCart(req);
  const existing = cart.find((item) => item.product.toString() === product._id.toString());
  const quantity = Math.max(1, Math.min(Number(req.body.quantity) || 1, product.stock || 1));

  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, product.stock || existing.quantity + quantity);
  } else {
    cart.push({
      product: product._id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      price: product.discountPrice || product.price,
      quantity
    });
  }

  req.session.toast = `${product.name} added to cart.`;
  res.redirect(req.body.redirectTo || req.get('Referrer') || '/cart');
});

router.post('/update/:id', (req, res) => {
  const cart = getCart(req);
  const item = cart.find((cartItem) => cartItem.product.toString() === req.params.id);
  if (item) item.quantity = Math.max(1, Number(req.body.quantity) || 1);
  res.redirect('/cart');
});

router.post('/remove/:id', (req, res) => {
  req.session.cart = getCart(req).filter((item) => item.product.toString() !== req.params.id);
  res.redirect('/cart');
});

router.post('/clear', (req, res) => {
  req.session.cart = [];
  req.session.toast = 'Cart cleared.';
  res.redirect('/cart');
});

router.totals = totals;

module.exports = router;
