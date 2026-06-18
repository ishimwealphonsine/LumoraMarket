const express = require('express');
const Order = require('../models/Order');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const calculateTotals = (cart) => {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = subtotal > 150 || subtotal === 0 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  return { subtotal, shippingFee, tax, total: subtotal + shippingFee + tax };
};

router.get('/checkout', protect, (req, res) => {
  const cart = req.session.cart || [];
  if (!cart.length) return res.redirect('/cart');
  return res.render('checkout', { title: 'Checkout', cart, totals: calculateTotals(cart), error: null, form: {} });
});

router.post('/checkout', protect, async (req, res) => {
  const cart = req.session.cart || [];
  if (!cart.length) return res.redirect('/cart');

  try {
    const requiredFields = ['fullName', 'phone', 'address', 'city', 'country', 'paymentMethod'];
    const missingField = requiredFields.find((field) => !req.body[field]);
    if (missingField) throw new Error('Please complete your shipping and payment details.');

    const totals = calculateTotals(cart);
    const order = await Order.create({
      user: req.session.user._id,
      items: cart.map((item) => ({
        product: item.product,
        name: item.name,
        image: item.image,
        price: item.price,
        quantity: item.quantity
      })),
      shippingAddress: {
        fullName: req.body.fullName,
        phone: req.body.phone,
        address: req.body.address,
        city: req.body.city,
        country: req.body.country,
        postalCode: req.body.postalCode
      },
      paymentMethod: req.body.paymentMethod,
      ...totals
    });

    req.session.cart = [];
    req.session.lastOrderId = order._id;
    req.session.toast = 'Order placed successfully.';
    res.redirect('/orders/success');
  } catch (error) {
    res.status(400).render('checkout', {
      title: 'Checkout',
      cart,
      totals: calculateTotals(cart),
      error: error.message,
      form: req.body
    });
  }
});

router.get('/success', protect, async (req, res) => {
  const order = req.session.lastOrderId ? await Order.findById(req.session.lastOrderId) : null;
  res.render('order-success', { title: 'Order Confirmed', order });
});

module.exports = router;
