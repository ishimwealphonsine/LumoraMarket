const express = require('express');
const User = require('../models/User');

const router = express.Router();

router.get('/register', (req, res) => {
  res.render('register', { title: 'Create Account', error: null, form: {} });
});

router.post('/register', async (req, res) => {
  const { name, email, phone, country, preferredLanguage, password, confirmPassword } = req.body;

  try {
    if (!name || !email || !phone || !country || !password) {
      throw new Error('Please fill in all required fields.');
    }

    if (password !== confirmPassword) {
      throw new Error('Passwords do not match.');
    }

    const exists = await User.findOne({ email });
    if (exists) throw new Error('An account with this email already exists.');

    const user = await User.create({ name, email, phone, country, preferredLanguage, password });
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      preferredLanguage: user.preferredLanguage
    };
    req.session.toast = 'Welcome to Lumora Market.';
    res.redirect('/dashboard');
  } catch (error) {
    res.status(400).render('register', { title: 'Create Account', error: error.message, form: req.body });
  }
});

router.get('/login', (req, res) => {
  res.render('login', { title: 'Login', error: null, form: {} });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      throw new Error('Invalid email or password.');
    }

    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      preferredLanguage: user.preferredLanguage
    };

    const redirectTo = req.session.redirectTo || '/dashboard';
    delete req.session.redirectTo;
    req.session.toast = `Welcome back, ${user.name}.`;
    res.redirect(redirectTo);
  } catch (error) {
    res.status(401).render('login', { title: 'Login', error: error.message, form: req.body });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

module.exports = router;
