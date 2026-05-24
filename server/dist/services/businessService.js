"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncDefaults = exports.createWarehouse = exports.getWarehouses = exports.updateBusinessSettings = exports.getBusinessSettings = exports.deleteBranch = exports.updateBranch = exports.createBranch = exports.getBranches = exports.updateBusiness = exports.getBusiness = exports.createBusiness = exports.deleteBusinessShare = exports.updateBusinessShare = exports.createBusinessShare = exports.getBusinessShares = void 0;
const index_js_1 = require("../models/index.js");
const index_js_2 = require("../middleware/index.js");
const logger_js_1 = require("../utils/logger.js");
const getBusinessShares = async (businessId) => {
    return await index_js_1.BusinessShare.find({ businessId }).sort({ createdAt: -1 });
};
exports.getBusinessShares = getBusinessShares;
const createBusinessShare = async (businessId, data) => {
    const currentShares = await index_js_1.BusinessShare.find({ businessId });
    const totalPercentage = currentShares.reduce((acc, s) => acc + (s.sharePercentage || 0), 0);
    if (totalPercentage + (data.sharePercentage || 0) > 100) {
        throw new index_js_2.AppError(`Total share percentage cannot exceed 100%. Currently allocated: ${totalPercentage}%`, 400);
    }
    const share = new index_js_1.BusinessShare({
        ...data,
        businessId,
    });
    return await share.save();
};
exports.createBusinessShare = createBusinessShare;
const updateBusinessShare = async (shareId, businessId, data) => {
    return await index_js_1.BusinessShare.findOneAndUpdate({ _id: shareId, businessId }, { $set: data }, { new: true });
};
exports.updateBusinessShare = updateBusinessShare;
const deleteBusinessShare = async (shareId, businessId) => {
    return await index_js_1.BusinessShare.deleteOne({ _id: shareId, businessId });
};
exports.deleteBusinessShare = deleteBusinessShare;
const createBusiness = async (ownerId, data) => {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const existingBusiness = await index_js_1.Business.findOne({
        $or: [
            { slug },
            { 'contact.email': data.contact.email },
            { 'contact.phone': data.contact.phone },
        ],
    });
    if (existingBusiness) {
        if (existingBusiness.slug === slug) {
            throw new index_js_2.AppError('A business with this name already exists. Please choose a different name.', 400);
        }
        throw new index_js_2.AppError('Business with this email or phone already exists', 400);
    }
    let business;
    try {
        business = await index_js_1.Business.create({
            ...data,
            owner: ownerId,
            subscription: {
                plan: 'starter',
                startDate: new Date(),
                endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                features: ['pos', 'inventory', 'basic_accounting'],
            },
        });
        const defaultBranch = await index_js_1.Branch.create({
            businessId: business._id,
            name: 'Main Branch',
            code: 'MAIN',
            type: 'main_branch',
            contact: {
                phone: data.contact.phone,
                email: data.contact.email,
                manager: ownerId,
            },
            settings: {
                posEnabled: true,
                warehouseEnabled: true,
                defaultWarehouse: true,
            },
        });
        // Create default warehouse
        await index_js_1.Warehouse.create({
            businessId: business._id,
            branchId: defaultBranch._id,
            name: 'Main Warehouse',
            code: 'MW01',
            type: 'main',
        });
        // Create default accounts
        const defaultAccounts = [
            { name: 'Cash', code: '1001', type: 'asset', subType: 'Cash', openingBalance: 0 },
            { name: 'Bank Account', code: '1002', type: 'asset', subType: 'Bank', openingBalance: 0 },
            { name: 'Inventory', code: '1003', type: 'asset', subType: 'Inventory', openingBalance: 0 },
            { name: 'Sales Income', code: '4001', type: 'income', openingBalance: 0 },
            { name: 'Purchase Expense', code: '5001', type: 'expense', openingBalance: 0 },
        ];
        await index_js_1.Account.insertMany(defaultAccounts.map(acc => ({ ...acc, businessId: business._id })));
        await index_js_1.User.findByIdAndUpdate(ownerId, {
            businessId: business._id,
            branchId: defaultBranch._id,
            role: 'owner',
            permissions: ['*'],
        });
        logger_js_1.logger.info(`Business created: ${business._id} with default branch, warehouse, and accounts`);
        return { business, defaultBranch };
    }
    catch (error) {
        if (business) {
            await index_js_1.Business.findByIdAndDelete(business._id);
            await index_js_1.Branch.deleteMany({ businessId: business._id });
            await index_js_1.Warehouse.deleteMany({ businessId: business._id });
            await index_js_1.Account.deleteMany({ businessId: business._id });
        }
        throw error;
    }
};
exports.createBusiness = createBusiness;
const getBusiness = async (businessId) => {
    const business = await index_js_1.Business.findById(businessId).populate('owner', 'profile email');
    if (!business) {
        throw new index_js_2.AppError('Business not found', 404);
    }
    return business;
};
exports.getBusiness = getBusiness;
const updateBusiness = async (businessId, userId, data) => {
    const business = await index_js_1.Business.findById(businessId);
    if (!business) {
        throw new index_js_2.AppError('Business not found', 404);
    }
    if (business.owner.toString() !== userId) {
        throw new index_js_2.AppError('Not authorized to update this business', 403);
    }
    // Handle nested object updates properly
    const updateData = { ...data };
    // If contact is being updated, merge with existing
    if (data.contact) {
        updateData.contact = { ...business.contact.toObject(), ...data.contact };
    }
    // If settings is being updated, merge with existing
    if (data.settings) {
        updateData.settings = { ...business.settings, ...data.settings };
    }
    const updatedBusiness = await index_js_1.Business.findByIdAndUpdate(businessId, updateData, {
        new: true,
        runValidators: true,
    });
    return updatedBusiness;
};
exports.updateBusiness = updateBusiness;
const getBranches = async (businessId) => {
    const branches = await index_js_1.Branch.find({ businessId }).sort({ createdAt: -1 });
    return { branches };
};
exports.getBranches = getBranches;
const createBranch = async (businessId, data) => {
    const existingBranch = await index_js_1.Branch.findOne({
        businessId,
        code: data.code.toUpperCase(),
    });
    if (existingBranch) {
        throw new index_js_2.AppError('Branch with this code already exists', 400);
    }
    const branch = await index_js_1.Branch.create({
        ...data,
        businessId,
        code: data.code.toUpperCase(),
    });
    logger_js_1.logger.info(`Branch created: ${branch._id} for business ${businessId}`);
    return branch;
};
exports.createBranch = createBranch;
const updateBranch = async (branchId, businessId, data) => {
    const branch = await index_js_1.Branch.findOneAndUpdate({ _id: branchId, businessId }, data, { new: true });
    if (!branch) {
        throw new index_js_2.AppError('Branch not found', 404);
    }
    return branch;
};
exports.updateBranch = updateBranch;
const deleteBranch = async (branchId, businessId) => {
    const branch = await index_js_1.Branch.findOneAndDelete({
        _id: branchId,
        businessId,
    });
    if (!branch) {
        throw new index_js_2.AppError('Branch not found', 404);
    }
    if (branch.settings?.defaultWarehouse) {
        throw new index_js_2.AppError('Cannot delete default branch', 400);
    }
    logger_js_1.logger.info(`Branch deleted: ${branchId}`);
    return { message: 'Branch deleted successfully' };
};
exports.deleteBranch = deleteBranch;
const getBusinessSettings = async (businessId) => {
    const business = await index_js_1.Business.findById(businessId).select('settings');
    if (!business) {
        throw new index_js_2.AppError('Business not found', 404);
    }
    return business.settings;
};
exports.getBusinessSettings = getBusinessSettings;
const updateBusinessSettings = async (businessId, userId, settings) => {
    const business = await index_js_1.Business.findById(businessId);
    if (!business) {
        throw new index_js_2.AppError('Business not found', 404);
    }
    if (business.owner.toString() !== userId) {
        throw new index_js_2.AppError('Not authorized to update settings', 403);
    }
    const updatedBusiness = await index_js_1.Business.findByIdAndUpdate(businessId, { $set: { settings } }, { new: true });
    return updatedBusiness?.settings;
};
exports.updateBusinessSettings = updateBusinessSettings;
const getWarehouses = async (businessId) => {
    const warehouses = await index_js_1.Warehouse.find({ businessId }).populate('branchId', 'name');
    return warehouses;
};
exports.getWarehouses = getWarehouses;
const createWarehouse = async (businessId, data) => {
    const existing = await index_js_1.Warehouse.findOne({ businessId, code: data.code.toUpperCase() });
    if (existing) {
        throw new index_js_2.AppError('Warehouse with this code already exists', 400);
    }
    const warehouse = await index_js_1.Warehouse.create({
        ...data,
        businessId,
        code: data.code.toUpperCase(),
    });
    return warehouse;
};
exports.createWarehouse = createWarehouse;
const syncDefaults = async (businessId) => {
    // Ensure default branch exists
    let branch = await index_js_1.Branch.findOne({ businessId, code: 'MAIN' });
    if (!branch) {
        // Get phone from business to satisfy required field
        const biz = await index_js_1.Business.findById(businessId).select('contact');
        branch = await index_js_1.Branch.create({
            businessId,
            name: 'Main Branch',
            code: 'MAIN',
            type: 'main_branch',
            contact: {
                phone: biz?.contact?.phone || '0000000000',
                email: biz?.contact?.email || '',
            },
            settings: { posEnabled: true, warehouseEnabled: true, defaultWarehouse: true }
        });
        logger_js_1.logger.info(`Sync: Created default MAIN branch for business ${businessId}`);
    }
    // Ensure default warehouse exists
    const warehouse = await index_js_1.Warehouse.findOne({ businessId });
    if (!warehouse) {
        await index_js_1.Warehouse.create({
            businessId,
            branchId: branch._id,
            name: 'Main Warehouse',
            code: 'MW01',
            type: 'main'
        });
        logger_js_1.logger.info(`Sync: Created default warehouse for business ${businessId}`);
    }
    // Ensure default accounts exist
    const accountCount = await index_js_1.Account.countDocuments({ businessId });
    if (accountCount === 0) {
        const defaultAccounts = [
            { name: 'Cash', code: '1001', type: 'asset', subType: 'Cash', openingBalance: 0 },
            { name: 'Bank Account', code: '1002', type: 'asset', subType: 'Bank', openingBalance: 0 },
            { name: 'Sales Income', code: '4001', type: 'income', openingBalance: 0 },
            { name: 'Purchase Expense', code: '5001', type: 'expense', openingBalance: 0 },
        ];
        await index_js_1.Account.insertMany(defaultAccounts.map(acc => ({ ...acc, businessId })));
        logger_js_1.logger.info(`Sync: Created default accounts for business ${businessId}`);
    }
};
exports.syncDefaults = syncDefaults;
//# sourceMappingURL=businessService.js.map