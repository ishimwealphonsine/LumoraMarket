const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, required: true },
  category: { type: String, required: true, trim: true },
  brand: { type: String, required: true, trim: true },
  price: { type: Number, required: true },
  discountPrice: { type: Number, default: null },
  currency: { type: String, default: 'USD' },
  stock: { type: Number, required: true, default: 0 },
  rating: { type: Number, default: 0 },
  reviewsCount: { type: Number, default: 0 },
  image: { type: String, required: true },
  gallery: [{ type: String }],
  features: [{ type: String }],
  specifications: {
    type: Map,
    of: String,
    default: {}
  },
  isFeatured: { type: Boolean, default: false },
  isDeal: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

productSchema.index({ name: 'text', description: 'text', category: 'text', brand: 'text' });

module.exports = mongoose.model('Product', productSchema);
