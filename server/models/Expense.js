const mongoose = require('mongoose');
const { CATEGORIES, PAYMENT_MODES } = require('../config/constants');

const expenseSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [120, 'Description must be 120 characters or fewer'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: 'Invalid category' },
    },
    paymentMode: {
      type: String,
      enum: { values: PAYMENT_MODES, message: 'Invalid payment mode' },
      default: 'UPI',
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [300, 'Note must be 300 characters or fewer'],
      default: '',
    },
  },
  { timestamps: true }
);

expenseSchema.index({ date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
