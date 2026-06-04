"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSalesReport = exports.getDailySales = exports.createReturn = exports.processPayment = exports.updateOrderStatus = exports.getOrder = exports.getOrders = exports.createOrder = void 0;
const express_validator_1 = require("express-validator");
const orderService = __importStar(require("../services/orderService.js"));
const logger_js_1 = require("../utils/logger.js");
exports.createOrder = [
    (0, express_validator_1.body)('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    (0, express_validator_1.body)('items.*.productId').notEmpty(),
    (0, express_validator_1.body)('items.*.qty').isInt({ min: 1 }),
    (0, express_validator_1.body)('items.*.unitPrice').isFloat({ min: 0 }),
    async (req, res) => {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                res.status(400).json({ success: false, errors: errors.array() });
                return;
            }
            if (!req.user?.businessId && req.user?.role !== 'super_admin') {
                res.status(400).json({ success: false, message: 'No business associated with your account' });
                return;
            }
            // Self-heal branch ID if it is missing (fallback to the first branch of the business)
            if (!req.user?.branchId && req.user?.role !== 'super_admin' && req.user?.businessId) {
                const { Branch } = await import('../models/Branch.js');
                const firstBranch = await Branch.findOne({ businessId: req.user.businessId }).sort({ createdAt: 1 });
                if (firstBranch) {
                    req.user.branchId = firstBranch._id;
                    const { User } = await import('../models/User.js');
                    await User.findByIdAndUpdate(req.user._id, { $set: { branchId: firstBranch._id } });
                    logger_js_1.logger.info(`Dynamically self-healed missing branch for user ${req.user._id}: assigned to ${firstBranch._id}`);
                }
                else {
                    res.status(400).json({ success: false, message: 'No business or branch associated' });
                    return;
                }
            }
            const businessId = req.user?.role === 'super_admin' ? req.body.businessId : req.user?.businessId?.toString();
            const branchId = req.user?.role === 'super_admin' ? req.body.branchId : req.user?.branchId?.toString();
            if (!businessId || !branchId) {
                res.status(400).json({ success: false, message: 'Business and Branch ID are required' });
                return;
            }
            const order = await orderService.createOrder(businessId, branchId, req.user._id.toString(), req.body);
            res.status(201).json({
                success: true,
                message: 'Order created',
                data: order,
            });
        }
        catch (error) {
            const err = error;
            res.status(err.statusCode || 500).json({
                success: false,
                message: err.message || 'Failed to create order',
            });
        }
    },
];
const getOrders = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const businessId = req.user?.role === 'super_admin' ? req.query.businessId : req.user?.businessId?.toString();
        const { page, limit, branchId, status, type, startDate, endDate, search, customerId } = req.query;
        const result = await orderService.getOrders(businessId || '', {
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
            branchId: branchId,
            status: status,
            type: type,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
            search: search,
            customerId: customerId,
        });
        res.json({ success: true, data: result });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get orders',
        });
    }
};
exports.getOrders = getOrders;
const getOrder = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { orderId } = req.params;
        const order = await orderService.getOrder(orderId, req.user.businessId.toString());
        res.json({ success: true, data: order });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get order',
        });
    }
};
exports.getOrder = getOrder;
const updateOrderStatus = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { orderId } = req.params;
        const { status } = req.body;
        const order = await orderService.updateOrderStatus(orderId, req.user.businessId.toString(), status);
        res.json({ success: true, message: 'Order status updated', data: order });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to update order status',
        });
    }
};
exports.updateOrderStatus = updateOrderStatus;
exports.processPayment = [
    (0, express_validator_1.body)('payments').isArray({ min: 1 }),
    (0, express_validator_1.body)('payments.*.method').isIn(['cash', 'card', 'bkash', 'nagad', 'rocket', 'wallet', 'giftcard']),
    (0, express_validator_1.body)('payments.*.amount').isFloat({ min: 0 }),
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
            const { orderId } = req.params;
            const { payments } = req.body;
            const order = await orderService.processPayment(orderId, req.user.businessId.toString(), payments);
            res.json({ success: true, message: 'Payment processed', data: order });
        }
        catch (error) {
            const err = error;
            res.status(err.statusCode || 500).json({
                success: false,
                message: err.message || 'Failed to process payment',
            });
        }
    },
];
exports.createReturn = [
    (0, express_validator_1.body)('items').isArray({ min: 1 }),
    (0, express_validator_1.body)('items.*.productId').notEmpty(),
    (0, express_validator_1.body)('items.*.qty').isInt({ min: 1 }),
    (0, express_validator_1.body)('refundAmount').isFloat({ min: 0 }),
    (0, express_validator_1.body)('refundMethod').isIn(['cash', 'card', 'bkash', 'nagad', 'rocket', 'wallet']),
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
            const { orderId } = req.params;
            const order = await orderService.createReturn(orderId, req.user.businessId.toString(), req.user._id.toString(), req.body);
            res.status(201).json({
                success: true,
                message: 'Return processed',
                data: order,
            });
        }
        catch (error) {
            const err = error;
            res.status(err.statusCode || 500).json({
                success: false,
                message: err.message || 'Failed to process return',
            });
        }
    },
];
const getDailySales = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { branchId } = req.query;
        const sales = await orderService.getDailySales(req.user.businessId.toString(), branchId);
        res.json({ success: true, data: sales });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get daily sales',
        });
    }
};
exports.getDailySales = getDailySales;
const getSalesReport = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { startDate, endDate, branchId } = req.query;
        if (!startDate || !endDate) {
            res.status(400).json({ success: false, message: 'Start and end dates required' });
            return;
        }
        const report = await orderService.getSalesReport(req.user.businessId.toString(), new Date(startDate), new Date(endDate), branchId);
        res.json({ success: true, data: report });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get sales report',
        });
    }
};
exports.getSalesReport = getSalesReport;
//# sourceMappingURL=orderController.js.map