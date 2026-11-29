const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const asyncHandler = require('../utils/asyncHandler');
const { monthRange, shiftMonth } = require('../utils/dates');
const { round2, statusOf, spentByCategory } = require('../services/budgetService');

const sumValues = (map) => round2(Object.values(map).reduce((sum, v) => sum + v, 0));

// GET /api/dashboard?month=YYYY-MM
exports.getDashboard = asyncHandler(async (req, res) => {
  const { key, start, end } = monthRange(req.query.month);
  const prev = monthRange(shiftMonth(key, -1));
  const firstOfSix = monthRange(shiftMonth(key, -5));

  const [spentMap, prevMap, count, budgets, recent, monthlyRows] = await Promise.all([
    spentByCategory(start, end),
    spentByCategory(prev.start, prev.end),
    Expense.countDocuments({ date: { $gte: start, $lt: end } }),
    Budget.find(),
    Expense.find().sort({ date: -1, createdAt: -1 }).limit(5),
    Expense.aggregate([
      { $match: { date: { $gte: firstOfSix.start, $lt: end } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          total: { $sum: '$amount' },
        },
      },
    ]),
  ]);

  const totalSpent = sumValues(spentMap);
  const previousTotal = sumValues(prevMap);
  const totalBudget = round2(budgets.reduce((sum, b) => sum + b.limit, 0));

  const byCategory = Object.entries(spentMap)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

  const monthlyMap = {};
  monthlyRows.forEach((row) => {
    monthlyMap[row._id] = round2(row.total);
  });
  const monthlyTotals = [];
  for (let i = 5; i >= 0; i -= 1) {
    const month = shiftMonth(key, -i);
    monthlyTotals.push({ month, total: monthlyMap[month] || 0 });
  }

  const budgetStatus = budgets.map((b) => {
    const spent = spentMap[b.category] || 0;
    return {
      category: b.category,
      limit: b.limit,
      spent,
      percent: Math.round((spent / b.limit) * 100),
      status: statusOf(b.limit, spent),
    };
  });

  res.json({
    month: key,
    totalSpent,
    totalBudget,
    budgetLeft: totalBudget ? round2(totalBudget - totalSpent) : null,
    previousTotal,
    changePercent: previousTotal ? Math.round(((totalSpent - previousTotal) / previousTotal) * 100) : null,
    topCategory: byCategory[0] || null,
    count,
    byCategory,
    monthlyTotals,
    recent,
    budgets: budgetStatus,
  });
});
