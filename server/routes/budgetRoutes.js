const express = require('express');
const ctrl = require('../controllers/budgetController');

const router = express.Router();

router.get('/', ctrl.getBudgets);
router.route('/:category').put(ctrl.setBudget).delete(ctrl.deleteBudget);

module.exports = router;
