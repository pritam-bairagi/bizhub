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
exports.getBusinessBillingRequests = exports.requestPlanUpgrade = exports.deleteBusinessShare = exports.updateBusinessShare = exports.createBusinessShare = exports.getBusinessShares = exports.createWarehouse = exports.getWarehouses = exports.updateSettings = exports.getSettings = exports.deleteBranch = exports.updateBranch = exports.createBranch = exports.getBranches = exports.updateBusiness = exports.getBusiness = exports.createBusiness = void 0;
const express_validator_1 = require("express-validator");
const businessService = __importStar(require("../services/businessService.js"));
const logger_js_1 = require("../utils/logger.js");
exports.createBusiness = [
    (0, express_validator_1.body)('name').notEmpty().withMessage('Business name is required'),
    (0, express_validator_1.body)('type').isIn(['retail', 'wholesale', 'restaurant', 'pharmacy', 'franchise', 'marketplace']),
    (0, express_validator_1.body)('contact.email').isEmail(),
    (0, express_validator_1.body)('contact.phone').notEmpty(),
    (0, express_validator_1.body)('contact.address').notEmpty(),
    async (req, res) => {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                res.status(400).json({ success: false, errors: errors.array() });
                return;
            }
            if (!req.user) {
                res.status(401).json({ success: false, message: 'Not authenticated' });
                return;
            }
            const result = await businessService.createBusiness(req.user._id.toString(), req.body);
            res.status(201).json({
                success: true,
                message: 'Business created successfully',
                data: result,
            });
        }
        catch (error) {
            const err = error;
            logger_js_1.logger.error('Create business error:', error);
            res.status(err.statusCode || 500).json({
                success: false,
                message: err.message || 'Failed to create business',
                error: process.env.NODE_ENV === 'development' ? error : undefined
            });
        }
    },
];
const getBusiness = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            if (req.user?.role === 'super_admin') {
                // Super admin might not have a businessId associated, return a placeholder or empty success
                res.json({ success: true, data: null, message: 'Super Admin: No business selected' });
                return;
            }
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const businessId = req.user.businessId.toString();
        // Sync default data (warehouses, accounts) if missing
        await businessService.syncDefaults(businessId);
        const business = await businessService.getBusiness(businessId);
        res.json({ success: true, data: business });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get business',
        });
    }
};
exports.getBusiness = getBusiness;
const updateBusiness = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const business = await businessService.updateBusiness(req.user.businessId.toString(), req.user._id.toString(), req.body);
        res.json({ success: true, message: 'Business updated', data: business });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to update business',
        });
    }
};
exports.updateBusiness = updateBusiness;
const getBranches = async (req, res) => {
    try {
        let businessId = req.user?.businessId?.toString();
        if (req.user?.role === 'super_admin' && req.query.businessId) {
            businessId = req.query.businessId;
        }
        if (!businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const branches = await businessService.getBranches(businessId);
        res.json({ success: true, data: branches });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get branches',
        });
    }
};
exports.getBranches = getBranches;
exports.createBranch = [
    (0, express_validator_1.body)('name').notEmpty(),
    (0, express_validator_1.body)('code').notEmpty(),
    (0, express_validator_1.body)('contact.phone').notEmpty(),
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
            const branch = await businessService.createBranch(req.user.businessId.toString(), req.body);
            res.status(201).json({
                success: true,
                message: 'Branch created',
                data: branch,
            });
        }
        catch (error) {
            const err = error;
            res.status(err.statusCode || 500).json({
                success: false,
                message: err.message || 'Failed to create branch',
            });
        }
    },
];
const updateBranch = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { branchId } = req.params;
        const branch = await businessService.updateBranch(branchId, req.user.businessId.toString(), req.body);
        res.json({ success: true, message: 'Branch updated', data: branch });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to update branch',
        });
    }
};
exports.updateBranch = updateBranch;
const deleteBranch = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { branchId } = req.params;
        await businessService.deleteBranch(branchId, req.user.businessId.toString());
        res.json({ success: true, message: 'Branch deleted' });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to delete branch',
        });
    }
};
exports.deleteBranch = deleteBranch;
const getSettings = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const settings = await businessService.getBusinessSettings(req.user.businessId.toString());
        res.json({ success: true, data: settings });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get settings',
        });
    }
};
exports.getSettings = getSettings;
const updateSettings = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const settings = await businessService.updateBusinessSettings(req.user.businessId.toString(), req.user._id.toString(), req.body);
        res.json({ success: true, message: 'Settings updated', data: settings });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to update settings',
        });
    }
};
exports.updateSettings = updateSettings;
const getWarehouses = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const warehouses = await businessService.getWarehouses(req.user.businessId.toString());
        res.json({ success: true, data: warehouses });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get warehouses',
        });
    }
};
exports.getWarehouses = getWarehouses;
exports.createWarehouse = [
    (0, express_validator_1.body)('name').notEmpty(),
    (0, express_validator_1.body)('code').notEmpty(),
    (0, express_validator_1.body)('branchId').notEmpty(),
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
            const warehouse = await businessService.createWarehouse(req.user.businessId.toString(), req.body);
            res.status(201).json({
                success: true,
                message: 'Warehouse created',
                data: warehouse,
            });
        }
        catch (error) {
            const err = error;
            res.status(err.statusCode || 500).json({
                success: false,
                message: err.message || 'Failed to create warehouse',
            });
        }
    },
];
const getBusinessShares = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const shares = await businessService.getBusinessShares(req.user.businessId.toString());
        res.json({ success: true, data: shares });
    }
    catch (error) {
        logger_js_1.logger.error('Get business shares error:', error);
        res.status(500).json({ success: false, message: 'Failed to get business shares' });
    }
};
exports.getBusinessShares = getBusinessShares;
exports.createBusinessShare = [
    (0, express_validator_1.body)('partnerName').notEmpty(),
    (0, express_validator_1.body)('phone').notEmpty(),
    (0, express_validator_1.body)('sharePercentage').isNumeric(),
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
            const share = await businessService.createBusinessShare(req.user.businessId.toString(), req.body);
            res.status(201).json({ success: true, message: 'Share registered successfully', data: share });
        }
        catch (error) {
            logger_js_1.logger.error('Create business share error:', error);
            res.status(500).json({ success: false, message: 'Failed to register share' });
        }
    },
];
const updateBusinessShare = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { id } = req.params;
        const share = await businessService.updateBusinessShare(id, req.user.businessId.toString(), req.body);
        if (!share) {
            res.status(404).json({ success: false, message: 'Share not found' });
            return;
        }
        res.json({ success: true, message: 'Share updated successfully', data: share });
    }
    catch (error) {
        logger_js_1.logger.error('Update business share error:', error);
        res.status(500).json({ success: false, message: 'Failed to update share' });
    }
};
exports.updateBusinessShare = updateBusinessShare;
const deleteBusinessShare = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { id } = req.params;
        await businessService.deleteBusinessShare(id, req.user.businessId.toString());
        res.json({ success: true, message: 'Share removed successfully' });
    }
    catch (error) {
        logger_js_1.logger.error('Delete business share error:', error);
        res.status(500).json({ success: false, message: 'Failed to remove share' });
    }
};
exports.deleteBusinessShare = deleteBusinessShare;
const requestPlanUpgrade = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { requestedPlan, amount, paymentMethod, transactionId, notes } = req.body;
        if (!requestedPlan || !amount || !paymentMethod || !transactionId) {
            res.status(400).json({ success: false, message: 'Required fields: requestedPlan, amount, paymentMethod, transactionId' });
            return;
        }
        const { BillingRequest } = await import('../models/BillingRequest.js');
        // Check if duplicate transactionId
        const existing = await BillingRequest.findOne({ transactionId });
        if (existing) {
            res.status(400).json({ success: false, message: 'Transaction ID already used or submitted.' });
            return;
        }
        const request = await BillingRequest.create({
            businessId: req.user.businessId,
            requestedPlan,
            amount,
            paymentMethod,
            transactionId,
            status: 'pending',
            notes,
        });
        res.status(201).json({
            success: true,
            message: 'Upgrade request submitted to Super Admin for verification',
            data: request,
        });
    }
    catch (error) {
        logger_js_1.logger.error('Request plan upgrade error:', error);
        res.status(500).json({ success: false, message: 'Failed to request plan upgrade' });
    }
};
exports.requestPlanUpgrade = requestPlanUpgrade;
const getBusinessBillingRequests = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { BillingRequest } = await import('../models/BillingRequest.js');
        const requests = await BillingRequest.find({ businessId: req.user.businessId }).sort({ createdAt: -1 });
        res.json({ success: true, data: requests });
    }
    catch (error) {
        logger_js_1.logger.error('Get business billing requests error:', error);
        res.status(500).json({ success: false, message: 'Failed to get billing requests' });
    }
};
exports.getBusinessBillingRequests = getBusinessBillingRequests;
//# sourceMappingURL=businessController.js.map