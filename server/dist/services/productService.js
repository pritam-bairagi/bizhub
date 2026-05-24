"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllCategories = exports.getCategoryTree = exports.getCategories = exports.createCategory = exports.getInventoryStats = exports.adjustStock = exports.getProductStock = exports.deleteProduct = exports.updateProduct = exports.getProduct = exports.getProducts = exports.createProduct = void 0;
const index_js_1 = require("../models/index.js");
const index_js_2 = require("../middleware/index.js");
const logger_js_1 = require("../utils/logger.js");
const mongoose_1 = __importDefault(require("mongoose"));
const createProduct = async (businessId, data) => {
    const existingProduct = await index_js_1.Product.findOne({
        businessId,
        $or: [{ sku: data.sku }, ...(data.barcode ? [{ barcode: data.barcode }] : [])],
    });
    if (existingProduct) {
        throw new index_js_2.AppError('Product with this SKU or barcode already exists', 400);
    }
    // Map status values from frontend
    let productStatus = data.status || 'active';
    if (productStatus === 'Live')
        productStatus = 'active';
    if (productStatus === 'Draft')
        productStatus = 'draft';
    if (productStatus === 'Damage')
        productStatus = 'damage';
    if (productStatus === 'Out of stock')
        productStatus = 'out_of_stock';
    const product = await index_js_1.Product.create({
        businessId,
        name: data.name,
        sku: data.sku,
        barcode: data.barcode,
        category: new mongoose_1.default.Types.ObjectId(data.category),
        brand: data.brand,
        unit: data.unit || 'পিস',
        description: data.description,
        images: data.images,
        pricing: data.pricing,
        tax: data.tax,
        inventory: data.inventory,
        expiry: data.expiry,
        variants: data.variants || [],
        status: productStatus,
        vendorId: data.vendorId,
        createdBy: data.createdBy ? new mongoose_1.default.Types.ObjectId(data.createdBy) : undefined,
    });
    // Auto-create inventory stock:
    // Priority: branchId (resolve to branch's warehouse) -> warehouseId (direct)
    let resolvedWarehouseId = data.warehouseId;
    if (data.branchId) {
        // Find the warehouse for this branch (use Main Warehouse if multiple)
        const branchWarehouse = await index_js_1.Warehouse.findOne({
            businessId,
            branchId: new mongoose_1.default.Types.ObjectId(data.branchId),
        }).sort({ createdAt: 1 }); // Pick oldest/first warehouse for branch
        if (branchWarehouse) {
            resolvedWarehouseId = branchWarehouse._id.toString();
            logger_js_1.logger.info(`Resolved branchId ${data.branchId} to warehouseId ${resolvedWarehouseId}`);
        }
        else {
            // No warehouse exists for this branch yet — auto-create one
            const { Branch } = await import('../models/Branch.js');
            const branch = await Branch.findById(data.branchId);
            if (branch) {
                const newWarehouse = await index_js_1.Warehouse.create({
                    businessId,
                    branchId: branch._id,
                    name: `${branch.name} Warehouse`,
                    code: `WH-${(branch.code || branch.name.substring(0, 3)).toUpperCase()}-${Date.now().toString().slice(-4)}`,
                    type: 'sub',
                    status: 'active',
                });
                resolvedWarehouseId = newWarehouse._id.toString();
                logger_js_1.logger.info(`Auto-created warehouse ${resolvedWarehouseId} for branch ${data.branchId}`);
            }
        }
    }
    if (resolvedWarehouseId && data.stockQuantity && data.stockQuantity > 0) {
        const warehouse = await index_js_1.Warehouse.findOne({ _id: resolvedWarehouseId, businessId });
        if (warehouse) {
            await index_js_1.InventoryStock.create({
                businessId,
                productId: product._id,
                warehouseId: resolvedWarehouseId,
                quantity: data.stockQuantity,
                availableQty: data.stockQuantity,
                costPrice: data.pricing?.costPrice || 0,
            });
            await index_js_1.InventoryLog.create({
                businessId,
                productId: product._id,
                warehouseId: resolvedWarehouseId,
                type: 'adjustment',
                quantity: data.stockQuantity,
                previousQty: 0,
                newQty: data.stockQuantity,
                note: 'Initial stock on product creation',
                createdBy: businessId,
            });
            logger_js_1.logger.info(`Initial stock created: ${data.stockQuantity} units for product ${product._id} in warehouse ${resolvedWarehouseId}`);
        }
    }
    logger_js_1.logger.info(`Product created: ${product._id} for business ${businessId}`);
    return product;
};
exports.createProduct = createProduct;
const getProducts = async (businessId, options = {}) => {
    const { page = 1, limit = 20, category, search, status } = options;
    const query = {};
    if (businessId) {
        query.businessId = businessId;
    }
    if (category) {
        query.category = category;
    }
    if (status) {
        query.status = status;
    }
    if (search) {
        query.$or = [
            { 'name.en': { $regex: search, $options: 'i' } },
            { 'name.bn': { $regex: search, $options: 'i' } },
            { sku: { $regex: search, $options: 'i' } },
            { brand: { $regex: search, $options: 'i' } },
            { 'description.en': { $regex: search, $options: 'i' } },
        ];
    }
    const products = await index_js_1.Product.find(query)
        .populate('category', 'name slug')
        .populate('createdBy', 'profile.firstName profile.lastName email')
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 })
        .lean();
    const total = await index_js_1.Product.countDocuments(query);
    // Fetch stock data for each product
    const productIds = products.map((p) => p._id);
    const stockData = await index_js_1.InventoryStock.aggregate([
        {
            $match: {
                productId: { $in: productIds },
                ...(businessId ? { businessId: new mongoose_1.default.Types.ObjectId(businessId) } : {}),
            },
        },
        {
            $group: {
                _id: '$productId',
                totalQuantity: { $sum: '$quantity' },
                totalAvailable: { $sum: '$availableQty' },
                totalReserved: { $sum: '$reservedQty' },
            },
        },
    ]);
    const stockMap = new Map(stockData.map((s) => [s._id.toString(), s]));
    const productsWithStock = products.map((product) => {
        const stock = stockMap.get(product._id.toString());
        return {
            ...product,
            stock: {
                quantity: stock?.totalQuantity || 0,
                available: stock?.totalAvailable || 0,
                reserved: stock?.totalReserved || 0,
            },
        };
    });
    return {
        products: productsWithStock,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};
exports.getProducts = getProducts;
const getProduct = async (productId, businessId) => {
    const query = { _id: productId };
    if (businessId) {
        query.businessId = businessId;
    }
    const product = await index_js_1.Product.findOne(query)
        .populate('category', 'name slug')
        .populate('createdBy', 'profile.firstName profile.lastName email')
        .lean();
    if (!product) {
        throw new index_js_2.AppError('Product not found', 404);
    }
    // Get stock info
    const stockMatch = { productId: new mongoose_1.default.Types.ObjectId(productId) };
    if (businessId) {
        stockMatch.businessId = new mongoose_1.default.Types.ObjectId(businessId);
    }
    const stockData = await index_js_1.InventoryStock.aggregate([
        { $match: stockMatch },
        {
            $group: {
                _id: '$warehouseId',
                quantity: { $sum: '$quantity' },
                availableQty: { $sum: '$availableQty' },
                reservedQty: { $sum: '$reservedQty' },
            },
        },
        {
            $lookup: {
                from: 'warehouses',
                localField: '_id',
                foreignField: '_id',
                as: 'warehouse',
            },
        },
        { $unwind: { path: '$warehouse', preserveNullAndEmptyArrays: true } },
    ]);
    return {
        ...product,
        stockByWarehouse: stockData,
        totalStock: stockData.reduce((sum, s) => sum + s.quantity, 0),
    };
};
exports.getProduct = getProduct;
const updateProduct = async (productId, businessId, data) => {
    const query = { _id: productId };
    if (businessId) {
        query.businessId = businessId;
    }
    const product = await index_js_1.Product.findOneAndUpdate(query, data, { new: true });
    if (!product) {
        throw new index_js_2.AppError('Product not found', 404);
    }
    return product;
};
exports.updateProduct = updateProduct;
const deleteProduct = async (productId, businessId) => {
    const query = { _id: productId };
    if (businessId) {
        query.businessId = businessId;
    }
    const product = await index_js_1.Product.findOneAndDelete(query);
    if (!product) {
        throw new index_js_2.AppError('Product not found', 404);
    }
    await index_js_1.InventoryStock.deleteMany({ productId, businessId: businessId || undefined });
    logger_js_1.logger.info(`Product deleted: ${productId}`);
    return { message: 'Product deleted successfully' };
};
exports.deleteProduct = deleteProduct;
const getProductStock = async (productId, businessId) => {
    const productQuery = { _id: productId };
    if (businessId) {
        productQuery.businessId = businessId;
    }
    const product = await index_js_1.Product.findOne(productQuery);
    if (!product) {
        throw new index_js_2.AppError('Product not found', 404);
    }
    const stockMatch = { productId: new mongoose_1.default.Types.ObjectId(productId) };
    if (businessId) {
        stockMatch.businessId = new mongoose_1.default.Types.ObjectId(businessId);
    }
    const stock = await index_js_1.InventoryStock.aggregate([
        { $match: stockMatch },
        {
            $group: {
                _id: '$warehouseId',
                quantity: { $sum: '$quantity' },
                availableQty: { $sum: '$availableQty' },
                reservedQty: { $sum: '$reservedQty' },
            },
        },
        {
            $lookup: {
                from: 'warehouses',
                localField: '_id',
                foreignField: '_id',
                as: 'warehouse',
            },
        },
        { $unwind: '$warehouse' },
        {
            $project: {
                warehouse: '$warehouse.name',
                quantity: 1,
                availableQty: 1,
                reservedQty: 1,
            },
        },
    ]);
    const totalStock = stock.reduce((sum, s) => sum + s.quantity, 0);
    return {
        product,
        totalStock,
        byWarehouse: stock,
    };
};
exports.getProductStock = getProductStock;
const adjustStock = async (productId, businessId, data) => {
    if (!businessId) {
        throw new index_js_2.AppError('Business ID is required for stock adjustment', 400);
    }
    const product = await index_js_1.Product.findOne({ _id: productId, businessId });
    if (!product) {
        throw new index_js_2.AppError('Product not found', 404);
    }
    const warehouse = await index_js_1.Warehouse.findOne({
        _id: data.warehouseId,
        businessId,
    });
    if (!warehouse) {
        throw new index_js_2.AppError('Warehouse not found', 404);
    }
    let stock = await index_js_1.InventoryStock.findOne({
        productId,
        warehouseId: data.warehouseId,
        ...(data.batch ? { batch: data.batch } : {}),
    });
    let newQuantity;
    if (data.type === 'add') {
        newQuantity = (stock?.quantity || 0) + data.quantity;
    }
    else if (data.type === 'remove') {
        newQuantity = (stock?.quantity || 0) - data.quantity;
        if (newQuantity < 0) {
            throw new index_js_2.AppError('Insufficient stock', 400);
        }
    }
    else {
        newQuantity = data.quantity;
    }
    if (stock) {
        const previousQty = stock.quantity;
        stock.quantity = newQuantity;
        stock.availableQty = newQuantity - stock.reservedQty;
        if (data.costPrice)
            stock.costPrice = data.costPrice;
        if (data.batch)
            stock.batch = data.batch;
        if (data.expiryDate)
            stock.expiryDate = data.expiryDate;
        await stock.save();
        await index_js_1.InventoryLog.create({
            businessId,
            productId: new mongoose_1.default.Types.ObjectId(productId),
            warehouseId: new mongoose_1.default.Types.ObjectId(data.warehouseId),
            type: 'adjustment',
            quantity: Math.abs(newQuantity - previousQty),
            previousQty,
            newQty: newQuantity,
            note: data.note,
            createdBy: businessId, // Should ideally be userId
        });
    }
    else {
        stock = await index_js_1.InventoryStock.create({
            businessId,
            productId,
            warehouseId: data.warehouseId,
            quantity: newQuantity,
            availableQty: newQuantity,
            costPrice: data.costPrice || product.pricing.costPrice,
            batch: data.batch,
            expiryDate: data.expiryDate,
        });
        await index_js_1.InventoryLog.create({
            businessId,
            productId: new mongoose_1.default.Types.ObjectId(productId),
            warehouseId: new mongoose_1.default.Types.ObjectId(data.warehouseId),
            type: 'adjustment',
            quantity: newQuantity,
            previousQty: 0,
            newQty: newQuantity,
            note: data.note,
            createdBy: businessId,
        });
    }
    logger_js_1.logger.info(`Stock adjusted for product ${productId}: ${data.type} ${data.quantity}`);
    return stock;
};
exports.adjustStock = adjustStock;
// Inventory Stats
const getInventoryStats = async (businessId) => {
    const totalProducts = await index_js_1.Product.countDocuments({ businessId });
    // Get stock data per product
    const stockAgg = await index_js_1.InventoryStock.aggregate([
        { $match: { businessId: new mongoose_1.default.Types.ObjectId(businessId) } },
        {
            $group: {
                _id: '$productId',
                totalQty: { $sum: '$quantity' },
                totalCost: { $sum: { $multiply: ['$quantity', '$costPrice'] } },
            },
        },
    ]);
    const stockMap = new Map(stockAgg.map((s) => [s._id.toString(), s]));
    // Count by stock status
    const allProducts = await index_js_1.Product.find({ businessId }).select('_id pricing inventory').lean();
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    let totalInvestment = 0;
    let totalProfit = 0;
    for (const product of allProducts) {
        const stock = stockMap.get(product._id.toString());
        const qty = stock?.totalQty || 0;
        const lowAlert = product.inventory?.lowStockAlert || 10;
        if (qty <= 0) {
            outOfStock++;
        }
        else if (qty <= lowAlert) {
            lowStock++;
        }
        else {
            inStock++;
        }
        const costPrice = product.pricing?.costPrice || 0;
        const sellingPrice = product.pricing?.sellingPrice || 0;
        totalInvestment += costPrice * qty;
        totalProfit += (sellingPrice - costPrice) * qty;
    }
    return {
        totalProducts,
        inStock,
        lowStock,
        outOfStock,
        stockValue: {
            investment: totalInvestment,
            profit: totalProfit,
        },
    };
};
exports.getInventoryStats = getInventoryStats;
// Category Services
const createCategory = async (businessId, data) => {
    const slug = data.slug || data.name.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const category = await index_js_1.Category.create({
        ...data,
        slug,
        businessId,
        parentId: data.parentId && data.parentId.length > 0 ? new mongoose_1.default.Types.ObjectId(data.parentId) : undefined,
    });
    return category;
};
exports.createCategory = createCategory;
const getCategories = async (businessId, parentId) => {
    const query = {};
    if (businessId) {
        query.$or = [{ businessId }, { businessId: null }, { businessId: { $exists: false } }];
    }
    if (parentId) {
        query.parentId = new mongoose_1.default.Types.ObjectId(parentId);
    }
    else {
        query.parentId = { $exists: false };
    }
    const categories = await index_js_1.Category.find(query).sort({ order: 1, name: 1 });
    return categories;
};
exports.getCategories = getCategories;
const getCategoryTree = async (businessId) => {
    const query = {};
    if (businessId) {
        query.$or = [{ businessId }, { businessId: null }, { businessId: { $exists: false } }];
    }
    const categories = await index_js_1.Category.find(query).sort({ order: 1, name: 1 });
    const buildTree = (parentId) => {
        return categories
            .filter((c) => {
            if (parentId) {
                return c.parentId?.toString() === parentId.toString();
            }
            return !c.parentId;
        })
            .map((cat) => ({
            ...cat.toObject(),
            children: buildTree(cat._id.toString()),
        }));
    };
    return buildTree();
};
exports.getCategoryTree = getCategoryTree;
// Get ALL categories for a business (flat list for dropdown selects)
const getAllCategories = async (businessId) => {
    const query = { status: 'active' };
    if (businessId) {
        query.$or = [
            { businessId, status: 'active' },
            { businessId: null, status: 'active' },
            { businessId: { $exists: false }, status: 'active' }
        ];
    }
    const categories = await index_js_1.Category.find(query).sort({ 'name.en': 1 });
    return categories;
};
exports.getAllCategories = getAllCategories;
//# sourceMappingURL=productService.js.map