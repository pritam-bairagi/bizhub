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
exports.deleteSupplier = exports.updateSupplier = exports.createSupplier = exports.getSuppliers = void 0;
const express_validator_1 = require("express-validator");
const supplierService = __importStar(require("../services/supplierService.js"));
const logger_js_1 = require("../utils/logger.js");
const getSuppliers = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { page, limit, search } = req.query;
        if (page || limit || search) {
            const result = await supplierService.getSuppliers(req.user.businessId.toString(), {
                page: page ? Number(page) : 1,
                limit: limit ? Number(limit) : 20,
                search: search,
            });
            res.json({ success: true, data: result });
        }
        else {
            const suppliers = await supplierService.getAllSuppliersArray(req.user.businessId.toString());
            res.json({ success: true, data: suppliers });
        }
    }
    catch (error) {
        logger_js_1.logger.error('Get suppliers error:', error);
        res.status(500).json({ success: false, message: 'Failed to get suppliers' });
    }
};
exports.getSuppliers = getSuppliers;
exports.createSupplier = [
    (0, express_validator_1.body)('name').notEmpty().withMessage('Supplier name is required'),
    (0, express_validator_1.body)('phone').notEmpty().withMessage('Phone number is required'),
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
            const supplier = await supplierService.createSupplier(req.user.businessId.toString(), req.body);
            res.status(201).json({ success: true, message: 'Supplier created successfully', data: supplier });
        }
        catch (error) {
            logger_js_1.logger.error('Create supplier error:', error);
            res.status(500).json({ success: false, message: 'Failed to create supplier' });
        }
    },
];
const updateSupplier = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { id } = req.params;
        const supplier = await supplierService.updateSupplier(id, req.user.businessId.toString(), req.body);
        if (!supplier) {
            res.status(404).json({ success: false, message: 'Supplier not found' });
            return;
        }
        res.json({ success: true, message: 'Supplier updated successfully', data: supplier });
    }
    catch (error) {
        logger_js_1.logger.error('Update supplier error:', error);
        res.status(500).json({ success: false, message: 'Failed to update supplier' });
    }
};
exports.updateSupplier = updateSupplier;
const deleteSupplier = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { id } = req.params;
        const success = await supplierService.deleteSupplier(id, req.user.businessId.toString());
        if (!success) {
            res.status(404).json({ success: false, message: 'Supplier not found' });
            return;
        }
        res.json({ success: true, message: 'Supplier deleted successfully' });
    }
    catch (error) {
        logger_js_1.logger.error('Delete supplier error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete supplier' });
    }
};
exports.deleteSupplier = deleteSupplier;
//# sourceMappingURL=supplierController.js.map