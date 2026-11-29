const mongoose = require('mongoose');
const { CATEGORIES } = require('../config/constants');

// One monthly limit per category. The same limit applies to every month.
const budgetSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      unique: true,
      enum: { values: CATEGORIES, message: 'Invalid category' },
    },
    limit: {
      type: Number,
      required: [true, 'Limit is required'],
      min: [1, 'Limit must be at least 1'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Budget', budgetSchema);
