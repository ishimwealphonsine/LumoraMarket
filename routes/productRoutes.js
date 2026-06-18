const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

router.get('/', async (req, res) => {
  const { q, category, maxPrice, sort } = req.query;
  const filter = {};

  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (maxPrice) filter.price = { $lte: Number(maxPrice) };

  const sortMap = {
    newest: { createdAt: -1 },
    priceLow: { price: 1 },
    priceHigh: { price: -1 },
    rating: { rating: -1 }
  };

  const products = await Product.find(filter).sort(sortMap[sort] || sortMap.newest);
  const categories = await Product.distinct('category');
  res.render('shop', { title: 'Shop', products, categories, query: req.query });
});

router.get('/:slug', async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) {
    return res.status(404).render('404', { title: 'Product not found', message: 'This product is no longer available.' });
  }

  const related = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4);
  return res.render('product-details', { title: product.name, product, related });
});

module.exports = router;
