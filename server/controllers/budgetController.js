const Budget = require('../models/Budget');
const asyncHandler = require('../utils/asyncHandler');
const { CATEGORIES } = require('../config/constants');
const { monthRange } = require('../utils/dates');
const { round2, statusOf, spentByCategory } = require('../services/budgetService');

// GET /api/budgets?month=YYYY-MM
// Returns every category with its limit (or null), what was spent and a status.
exports.getBudgets = asyncHandler(async (req, res) => {
  const { key, start, end } = monthRange(req.query.month);
  const [budgets, spentMap] = await Promise.all([Budget.find(), spentByCategory(start, end)]);

  const limitMap = {};
  budgets.forEach((b) => {
    limitMap[b.category] = b.limit;
  });

  const items = CATEGORIES.map((category) => {
    const limit = limitMap[category] || null;
    const spent = spentMap[category] || 0;
    return {
      category,
      limit,
      spent,
      percent: limit ? Math.round((spent / limit) * 100) : null,
      remaining: limit ? round2(limit - spent) : null,
      status: statusOf(limit, spent),
    };
  });

  const totalSpent = round2(Object.values(spentMap).reduce((sum, v) => sum + v, 0));
  const totalLimit = round2(budgets.reduce((sum, b) => sum + b.limit, 0));

  res.json({ month: key, budgets: items, totalSpent, totalLimit });
});

// PUT /api/budgets/:category   body: { limit }
exports.setBudget = asyncHandler(async (req, res) => {
  const { category } = req.params;
  if (!CATEGORIES.includes(category)) {
    return res.status(400).json({ message: 'Invalid category' });
  }
  const limit = Number(req.body.limit);
  if (!Number.isFinite(limit) || limit <= 0) {
    return res.status(400).json({ message: 'Limit must be a number greater than 0' });
  }

  const budget = await Budget.findOneAndUpdate(
    { category },
    { category, limit },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.json(budget);
});

// DELETE /api/budgets/:category
exports.deleteBudget = asyncHandler(async (req, res) => {
  await Budget.findOneAndDelete({ category: req.params.category });
  res.json({ message: 'Budget removed' });
});
