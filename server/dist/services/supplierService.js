"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteSupplier = exports.updateSupplier = exports.createSupplier = exports.getSupplier = exports.getAllSuppliersArray = exports.getSuppliers = void 0;
const Supplier_js_1 = require("../models/Supplier.js");
const getSuppliers = async (businessId, options = {}) => {
    const { page = 1, limit = 20, search } = options;
    const query = {
        $or: [{ businessId }, { businessId: null }, { businessId: { $exists: false } }]
    };
    if (search) {
        query.$or = [
            { name: { $regex: search, $options: 'i' } },
            { companyName: { $regex: search, $options: 'i' } },
            { brand: { $regex: search, $options: 'i' } },
            { phone: { $regex: search, $options: 'i' } },
        ];
    }
    const suppliers = await Supplier_js_1.Supplier.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
    const total = await Supplier_js_1.Supplier.countDocuments(query);
    return {
        suppliers,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};
exports.getSuppliers = getSuppliers;
const getAllSuppliersArray = async (businessId) => {
    return await Supplier_js_1.Supplier.find({
        $or: [{ businessId }, { businessId: null }, { businessId: { $exists: false } }]
    }).sort({ createdAt: -1 });
};
exports.getAllSuppliersArray = getAllSuppliersArray;
const getSupplier = async (supplierId, businessId) => {
    return await Supplier_js_1.Supplier.findOne({ _id: supplierId, businessId });
};
exports.getSupplier = getSupplier;
const createSupplier = async (businessId, data) => {
    const balance = data.balance !== undefined ? data.balance : (data.openingBalance || 0);
    const supplier = new Supplier_js_1.Supplier({
        ...data,
        balance,
        businessId,
    });
    return await supplier.save();
};
exports.createSupplier = createSupplier;
const updateSupplier = async (supplierId, businessId, data) => {
    return await Supplier_js_1.Supplier.findOneAndUpdate({ _id: supplierId, businessId }, { $set: data }, { new: true });
};
exports.updateSupplier = updateSupplier;
const deleteSupplier = async (supplierId, businessId) => {
    const result = await Supplier_js_1.Supplier.deleteOne({ _id: supplierId, businessId });
    return result.deletedCount > 0;
};
exports.deleteSupplier = deleteSupplier;
//# sourceMappingURL=supplierService.js.map