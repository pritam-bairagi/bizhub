"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCustomer = exports.addWallet = exports.updateCustomer = exports.createCustomer = exports.getCustomerById = exports.getCustomers = void 0;
const Customer_js_1 = require("../models/Customer.js");
const logger_js_1 = require("../utils/logger.js");
const getCustomers = async (req, res) => {
    try {
        const { page = 1, limit = 20, search } = req.query;
        const query = {};
        // For super_admin: if businessId is provided in query, use it; otherwise return all customers
        // For all other roles (including customer): use their assigned businessId
        if (req.user?.role === 'super_admin' && req.query.businessId) {
            query.businessId = req.query.businessId;
        }
        else if (req.user?.businessId) {
            query.businessId = req.user.businessId;
        }
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }
        const customers = await Customer_js_1.Customer.find(query)
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit))
            .sort({ createdAt: -1 });
        const total = await Customer_js_1.Customer.countDocuments(query);
        res.json({
            success: true,
            data: {
                customers,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    totalPages: Math.ceil(total / Number(limit)),
                },
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error });
    }
};
exports.getCustomers = getCustomers;
const getCustomerById = async (req, res) => {
    try {
        const query = { _id: req.params['id'] };
        if (req.user?.role === 'super_admin' && req.query.businessId) {
            query.businessId = req.query.businessId;
        }
        else if (req.user?.role !== 'super_admin') {
            query.businessId = req.user?.businessId;
        }
        const customer = await Customer_js_1.Customer.findOne(query);
        if (!customer) {
            return res.status(404).json({ success: false, message: 'Customer not found' });
        }
        res.json({ success: true, data: { customer } });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error });
    }
};
exports.getCustomerById = getCustomerById;
const createCustomer = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            logger_js_1.logger.warn(`Attempt to create customer without businessId: User ${req.user?._id}`);
            return res.status(400).json({ success: false, message: 'No business associated with your account' });
        }
        const businessId = req.user?.role === 'super_admin' ? req.body.businessId : req.user?.businessId;
        if (!businessId) {
            return res.status(400).json({ success: false, message: 'Business ID is required' });
        }
        const customer = await Customer_js_1.Customer.create({
            ...req.body,
            businessId,
            code: `CUS-${Date.now()}`,
        });
        logger_js_1.logger.info(`Customer created: ${customer._id} for business ${req.user.businessId}`);
        res.status(201).json({ success: true, data: { customer } });
    }
    catch (error) {
        logger_js_1.logger.error('Create customer error:', error);
        res.status(500).json({ success: false, message: 'Server error', error });
    }
};
exports.createCustomer = createCustomer;
const updateCustomer = async (req, res) => {
    try {
        const query = { _id: req.params['id'] };
        if (req.user?.role === 'super_admin' && req.body.businessId) {
            query.businessId = req.body.businessId;
        }
        else if (req.user?.role !== 'super_admin') {
            query.businessId = req.user?.businessId;
        }
        const customer = await Customer_js_1.Customer.findOneAndUpdate(query, req.body, { new: true });
        if (!customer) {
            return res.status(404).json({ success: false, message: 'Customer not found' });
        }
        res.json({ success: true, data: { customer } });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error });
    }
};
exports.updateCustomer = updateCustomer;
const addWallet = async (req, res) => {
    try {
        const { amount, type, description, businessId } = req.body;
        const query = { _id: req.params['id'] };
        if (req.user?.role === 'super_admin' && businessId) {
            query.businessId = businessId;
        }
        else if (req.user?.role !== 'super_admin') {
            query.businessId = req.user?.businessId;
        }
        const customer = await Customer_js_1.Customer.findOne(query);
        if (!customer) {
            return res.status(404).json({ success: false, message: 'Customer not found' });
        }
        customer.wallet.balance += amount;
        if (type === 'debit') {
            customer.wallet.balance -= amount;
        }
        customer.wallet.transactions.push({
            type,
            amount,
            description,
            createdAt: new Date(),
        });
        await customer.save();
        res.json({ success: true, data: { customer } });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error });
    }
};
exports.addWallet = addWallet;
const deleteCustomer = async (req, res) => {
    try {
        const query = { _id: req.params['id'] };
        if (req.user?.role === 'super_admin' && req.query.businessId) {
            query.businessId = req.query.businessId;
        }
        else if (req.user?.role !== 'super_admin') {
            query.businessId = req.user?.businessId;
        }
        const customer = await Customer_js_1.Customer.findOneAndDelete(query);
        if (!customer) {
            return res.status(404).json({ success: false, message: 'Customer not found' });
        }
        res.json({ success: true, message: 'Customer deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error });
    }
};
exports.deleteCustomer = deleteCustomer;
//# sourceMappingURL=crmController.js.map