"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteExpense = exports.getExpenses = exports.createExpense = void 0;
const express_validator_1 = require("express-validator");
const Expense_js_1 = require("../models/Expense.js");
const logger_js_1 = require("../utils/logger.js");
exports.createExpense = [
    (0, express_validator_1.body)('title').notEmpty().withMessage('Title is required'),
    (0, express_validator_1.body)('amount').isNumeric().withMessage('Amount must be a number'),
    (0, express_validator_1.body)('category').isIn(['bill', 'fee', 'investment', 'cost', 'other']),
    async (req, res) => {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                res.status(400).json({ success: false, errors: errors.array() });
                return;
            }
            if (!req.user?.businessId) {
                res.status(400).json({ success: false, message: 'No business associated' });
                return;
            }
            const expense = await Expense_js_1.Expense.create({
                ...req.body,
                businessId: req.user.businessId,
                createdBy: req.user._id,
            });
            res.status(201).json({ success: true, message: 'Expense added', data: expense });
        }
        catch (error) {
            logger_js_1.logger.error('Create expense error:', error);
            res.status(500).json({ success: false, message: 'Failed to create expense' });
        }
    },
];
const getExpenses = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { startDate, endDate, category } = req.query;
        const query = { businessId: req.user.businessId };
        if (startDate || endDate) {
            query.date = {};
            if (startDate)
                query.date.$gte = new Date(startDate);
            if (endDate)
                query.date.$lte = new Date(endDate);
        }
        if (category) {
            query.category = category;
        }
        const expenses = await Expense_js_1.Expense.find(query)
            .populate('createdBy', 'profile.firstName profile.lastName')
            .sort({ date: -1 });
        res.json({ success: true, data: expenses });
    }
    catch (error) {
        logger_js_1.logger.error('Get expenses error:', error);
        res.status(500).json({ success: false, message: 'Failed to get expenses' });
    }
};
exports.getExpenses = getExpenses;
const deleteExpense = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { id } = req.params;
        await Expense_js_1.Expense.findOneAndDelete({ _id: id, businessId: req.user.businessId });
        res.json({ success: true, message: 'Expense removed' });
    }
    catch (error) {
        logger_js_1.logger.error('Delete expense error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete expense' });
    }
};
exports.deleteExpense = deleteExpense;
//# sourceMappingURL=expenseController.js.map