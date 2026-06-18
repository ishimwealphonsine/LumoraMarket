require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const methodOverride = require('method-override');
const connectDB = require('./config/db');

const pageRoutes = require('./routes/pageRoutes');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'lumora_market_secret',
    resave: false,
    saveUninitialized: false,
    store: process.env.MONGO_URI ? MongoStore.create({ mongoUrl: process.env.MONGO_URI }) : undefined,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7
    }
  })
);

app.use((req, res, next) => {
  const cart = req.session.cart || [];
  res.locals.currentUser = req.session.user || null;
  res.locals.cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  res.locals.languages = ['English', 'French', 'Spanish', 'Arabic', 'Portuguese', 'Italian', 'German', 'Chinese', 'Hindi', 'Swahili'];
  res.locals.currencies = ['USD', 'EUR', 'GBP', 'UGX', 'KES', 'RWF', 'NGN', 'ZAR', 'INR', 'CNY'];
  res.locals.toast = req.session.toast || null;
  delete req.session.toast;
  next();
});

app.use('/', pageRoutes);
app.use('/', authRoutes);
app.use('/products', productRoutes);
app.use('/cart', cartRoutes);
app.use('/orders', orderRoutes);
app.use('/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).render('404', {
    title: 'Page not found',
    message: 'The page you are looking for does not exist.'
  });
});

app.listen(PORT, () => {
  console.log(`Lumora Market running at http://localhost:${PORT}`);
});
