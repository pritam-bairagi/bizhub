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
exports.getInventoryStats = exports.getAllCategories = exports.getCategoryTree = exports.getCategories = exports.createCategory = exports.adjustStock = exports.getProductStock = exports.deleteProduct = exports.updateProduct = exports.getProduct = exports.getProducts = exports.createProduct = void 0;
const express_validator_1 = require("express-validator");
const productService = __importStar(require("../services/productService.js"));
const logger_js_1 = require("../utils/logger.js");
exports.createProduct = [
    (0, express_validator_1.body)('name.en').notEmpty().withMessage('Product name is required'),
    (0, express_validator_1.body)('sku').notEmpty().withMessage('SKU is required'),
    (0, express_validator_1.body)('category').notEmpty().withMessage('Category is required'),
    async (req, res) => {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                res.status(400).json({ success: false, errors: errors.array() });
                return;
            }
            if (!req.user?.businessId && req.user?.role !== 'super_admin') {
                res.status(400).json({ success: false, message: 'No business associated' });
                return;
            }
            const businessId = req.user?.role === 'super_admin' ? req.body.businessId : req.user?.businessId?.toString();
            if (!businessId) {
                res.status(400).json({ success: false, message: 'Business ID is required' });
                return;
            }
            // Enforce subscription plan limits
            const { Business } = await import('../models/Business.js');
            const { Product } = await import('../models/Product.js');
            const businessObj = await Business.findById(businessId);
            if (businessObj) {
                const plan = businessObj.subscription?.plan || 'free';
                let limitVal = 100;
                if (plan === 'standard')
                    limitVal = 1000;
                else if (plan === 'professional')
                    limitVal = Infinity;
                if (limitVal !== Infinity) {
                    const currentCount = await Product.countDocuments({ businessId });
                    if (currentCount >= limitVal) {
                        res.status(403).json({
                            success: false,
                            message: `Plan limit reached. Your subscription plan (${plan.toUpperCase()}) supports a maximum of ${limitVal} products. Please upgrade your plan in settings to list more.`
                        });
                        return;
                    }
                }
            }
            const product = await productService.createProduct(businessId, { ...req.body, createdBy: req.user?._id?.toString() });
            res.status(201).json({
                success: true,
                message: 'Product created',
                data: product,
            });
        }
        catch (error) {
            const err = error;
            res.status(err.statusCode || 500).json({
                success: false,
                message: err.message || 'Failed to create product',
            });
        }
    },
];
const getProducts = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { page, limit, category, search, status } = req.query;
        // For super_admin: if businessId is provided in query, use it; otherwise return all products
        // For other roles: use their assigned businessId
        const businessId = req.user?.role === 'super_admin'
            ? (req.query.businessId || undefined)
            : req.user?.businessId?.toString();
        const result = await productService.getProducts(businessId, {
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
            category: category,
            search: search,
            status: status,
        });
        res.json({ success: true, data: result });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get products',
        });
    }
};
exports.getProducts = getProducts;
const getProduct = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { productId } = req.params;
        const businessId = req.user?.role === 'super_admin'
            ? (req.query.businessId || undefined)
            : req.user?.businessId?.toString();
        const product = await productService.getProduct(productId, businessId);
        res.json({ success: true, data: product });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get product',
        });
    }
};
exports.getProduct = getProduct;
const updateProduct = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { productId } = req.params;
        const businessId = req.user?.role === 'super_admin'
            ? (req.body.businessId || undefined)
            : req.user?.businessId?.toString();
        const product = await productService.updateProduct(productId, businessId, req.body);
        res.json({ success: true, message: 'Product updated', data: product });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to update product',
        });
    }
};
exports.updateProduct = updateProduct;
const deleteProduct = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { productId } = req.params;
        const businessId = req.user?.role === 'super_admin'
            ? (req.query.businessId || undefined)
            : req.user?.businessId?.toString();
        await productService.deleteProduct(productId, businessId);
        res.json({ success: true, message: 'Product deleted' });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to delete product',
        });
    }
};
exports.deleteProduct = deleteProduct;
const getProductStock = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { productId } = req.params;
        const businessId = req.user?.role === 'super_admin'
            ? (req.query.businessId || undefined)
            : req.user?.businessId?.toString();
        const stock = await productService.getProductStock(productId, businessId);
        res.json({ success: true, data: stock });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get stock',
        });
    }
};
exports.getProductStock = getProductStock;
const adjustStock = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { productId } = req.params;
        const businessId = req.user?.role === 'super_admin'
            ? (req.body.businessId || undefined)
            : req.user?.businessId?.toString();
        const stock = await productService.adjustStock(productId, businessId, req.body);
        res.json({ success: true, message: 'Stock adjusted', data: stock });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to adjust stock',
        });
    }
};
exports.adjustStock = adjustStock;
exports.createCategory = [
    (0, express_validator_1.body)('name.en').notEmpty(),
    async (req, res) => {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                res.status(400).json({ success: false, errors: errors.array() });
                return;
            }
            if (!req.user?.businessId && req.user?.role !== 'super_admin') {
                res.status(400).json({ success: false, message: 'No business associated' });
                return;
            }
            const businessId = req.user?.role === 'super_admin' ? req.body.businessId : req.user?.businessId?.toString();
            if (!businessId) {
                res.status(400).json({ success: false, message: 'Business ID is required' });
                return;
            }
            const category = await productService.createCategory(businessId, req.body);
            res.status(201).json({
                success: true,
                message: 'Category created',
                data: category,
            });
        }
        catch (error) {
            const err = error;
            logger_js_1.logger.error('Create category error:', error);
            res.status(err.statusCode || 500).json({
                success: false,
                message: err.message || 'Failed to create category',
            });
        }
    },
];
const getCategories = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { parentId } = req.query;
        const businessId = req.user?.role === 'super_admin'
            ? (req.query.businessId || undefined)
            : req.user?.businessId?.toString();
        const categories = await productService.getCategories(businessId, parentId);
        res.json({ success: true, data: categories });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get categories',
        });
    }
};
exports.getCategories = getCategories;
const getCategoryTree = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const businessId = req.user?.role === 'super_admin'
            ? (req.query.businessId || undefined)
            : req.user?.businessId?.toString();
        const categories = await productService.getCategoryTree(businessId);
        res.json({ success: true, data: categories });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get category tree',
        });
    }
};
exports.getCategoryTree = getCategoryTree;
const getAllCategories = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const businessId = req.user?.role === 'super_admin'
            ? (req.query.businessId || undefined)
            : req.user?.businessId?.toString();
        const categories = await productService.getAllCategories(businessId);
        res.json({ success: true, data: { categories } });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get all categories',
        });
    }
};
exports.getAllCategories = getAllCategories;
const getInventoryStats = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const businessId = req.user?.role === 'super_admin'
            ? (req.query.businessId || undefined)
            : req.user?.businessId?.toString();
        if (!businessId) {
            res.status(400).json({ success: false, message: 'Business ID required' });
            return;
        }
        const stats = await productService.getInventoryStats(businessId);
        res.json({ success: true, data: stats });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get inventory stats',
        });
    }
};
exports.getInventoryStats = getInventoryStats;
//# sourceMappingURL=productController.js.map