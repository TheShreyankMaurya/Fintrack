const Expense = require('../models/Expense');
const asyncHandler = require('../utils/asyncHandler');
const { CATEGORIES } = require('../config/constants');
const { budgetWarning } = require('../services/budgetService');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pickFields = (body) => ({
  description: body.description,
  amount: body.amount,
  category: body.category,
  paymentMode: body.paymentMode,
  date: body.date,
  note: body.note,
});

// GET /api/expenses?search=&category=&from=&to=&page=&limit=
exports.getExpenses = asyncHandler(async (req, res) => {
  const { search, category, from, to } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 8, 1), 100);

  const filter = {};
  if (search) filter.description = { $regex: escapeRegex(search), $options: 'i' };
  if (category && CATEGORIES.includes(category)) filter.category = category;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }

  const total = await Expense.countDocuments(filter);
  const expenses = await Expense.find(filter)
    .sort({ date: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ expenses, total, page, limit, pages: Math.max(Math.ceil(total / limit), 1) });
});

// GET /api/expenses/:id
exports.getExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findById(req.params.id);
  if (!expense) return res.status(404).json({ message: 'Expense not found' });
  res.json(expense);
});

// POST /api/expenses
exports.createExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.create(pickFields(req.body));
  const warning = await budgetWarning(expense.category, expense.date);
  res.status(201).json({ expense, warning });
});

// PUT /api/expenses/:id
exports.updateExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findByIdAndUpdate(req.params.id, pickFields(req.body), {
    new: true,
    runValidators: true,
  });
  if (!expense) return res.status(404).json({ message: 'Expense not found' });
  const warning = await budgetWarning(expense.category, expense.date);
  res.json({ expense, warning });
});

// DELETE /api/expenses/:id
exports.deleteExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) return res.status(404).json({ message: 'Expense not found' });
  res.json({ message: 'Expense deleted' });
});
