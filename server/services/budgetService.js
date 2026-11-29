const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const { monthRange, keyOfDate } = require('../utils/dates');

const round2 = (n) => Math.round(n * 100) / 100;

// 'none' = no limit set, 'ok' < 80%, 'near' 80-100%, 'over' > 100%
function statusOf(limit, spent) {
  if (!limit) return 'none';
  const percent = (spent / limit) * 100;
  if (percent > 100) return 'over';
  if (percent >= 80) return 'near';
  return 'ok';
}

// Returns { Food: 6150, Transport: 3200, ... } for the given [start, end) range.
async function spentByCategory(start, end) {
  const rows = await Expense.aggregate([
    { $match: { date: { $gte: start, $lt: end } } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
  ]);
  const map = {};
  rows.forEach((row) => {
    map[row._id] = round2(row.total);
  });
  return map;
}

// Called after an expense is saved. Returns a warning object or null.
async function budgetWarning(category, date) {
  const budget = await Budget.findOne({ category });
  if (!budget) return null;

  const { start, end } = monthRange(keyOfDate(date));
  const spent = (await spentByCategory(start, end))[category] || 0;
  const status = statusOf(budget.limit, spent);

  if (status === 'over') {
    return {
      status,
      category,
      message: `${category} is over budget by ₹${round2(spent - budget.limit)} this month.`,
    };
  }
  if (status === 'near') {
    return {
      status,
      category,
      message: `${category} has used ${Math.round((spent / budget.limit) * 100)}% of its monthly budget.`,
    };
  }
  return null;
}

module.exports = { round2, statusOf, spentByCategory, budgetWarning };
