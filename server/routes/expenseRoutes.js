const express = require('express');
const ctrl = require('../controllers/expenseController');

const router = express.Router();

router.route('/').get(ctrl.getExpenses).post(ctrl.createExpense);
router.route('/:id').get(ctrl.getExpense).put(ctrl.updateExpense).delete(ctrl.deleteExpense);

module.exports = router;
