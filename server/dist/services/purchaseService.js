"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPurchaseById = exports.getPurchases = exports.createPurchase = void 0;
const Purchase_js_1 = require("../models/Purchase.js");
const index_js_1 = require("../models/index.js");
const index_js_2 = require("../middleware/index.js");
const mongoose_1 = __importDefault(require("mongoose"));
const createPurchase = async (businessId, userId, data) => {
    const session = await mongoose_1.default.startSession();
    session.startTransaction();
    try {
        let subtotal = 0;
        const purchaseItems = [];
        const purchaseId = new mongoose_1.default.Types.ObjectId();
        for (const item of data.items) {
            let product = null;
            if (item.productId && !item.productId.startsWith('manual-')) {
                product = await index_js_1.Product.findOne({ _id: item.productId, businessId }).session(session);
            }
            const itemTotal = item.qty * item.costPrice;
            subtotal += itemTotal;
            purchaseItems.push({
                productId: product ? product._id : item.productId,
                name: product ? (product.name.en || product.name) : (item.name || 'Unknown Item'),
                sku: product ? product.sku : (item.sku || 'N/A'),
                qty: item.qty,
                costPrice: item.costPrice,
                total: itemTotal,
            });
            if (product) {
                // Update Product cost price if it changed
                if (product.pricing.costPrice !== item.costPrice) {
                    product.pricing.costPrice = item.costPrice;
                    await product.save({ session });
                }
                // Update Inventory Stock
                let stock = await index_js_1.InventoryStock.findOne({
                    businessId,
                    productId: product._id,
                    warehouseId: data.warehouseId,
                }).session(session);
                const previousQty = stock ? stock.quantity : 0;
                const newQty = previousQty + item.qty;
                if (stock) {
                    stock.quantity = newQty;
                    stock.availableQty = newQty - stock.reservedQty;
                    stock.costPrice = item.costPrice;
                    await stock.save({ session });
                }
                else {
                    const createdStocks = await index_js_1.InventoryStock.create([{
                            businessId,
                            productId: product._id,
                            warehouseId: data.warehouseId,
                            quantity: newQty,
                            availableQty: newQty,
                            costPrice: item.costPrice,
                        }], { session });
                    stock = createdStocks[0];
                }
                // Log Inventory Movement
                await index_js_1.InventoryLog.create([{
                        businessId,
                        productId: product._id,
                        warehouseId: data.warehouseId,
                        type: 'purchase',
                        quantity: item.qty,
                        previousQty,
                        newQty,
                        referenceId: purchaseId,
                        referenceType: 'Purchase',
                        note: `Purchase ${data.purchaseNumber} from ${data.supplierName}`,
                        createdBy: userId,
                    }], { session });
            }
        }
        const tax = data.tax || 0;
        const total = subtotal + tax;
        const dueAmount = Math.max(0, total - data.paidAmount);
        const purchase = await Purchase_js_1.Purchase.create([{
                _id: purchaseId,
                businessId,
                supplierId: data.supplierId && mongoose_1.default.Types.ObjectId.isValid(data.supplierId) ? new mongoose_1.default.Types.ObjectId(data.supplierId) : undefined,
                supplierName: data.supplierName,
                purchaseNumber: data.purchaseNumber,
                items: purchaseItems,
                subtotal,
                tax,
                total,
                paidAmount: data.paidAmount,
                dueAmount,
                status: 'received',
                purchaseDate: data.purchaseDate || new Date(),
                note: data.note,
                createdBy: userId,
            }], { session });
        // Update supplier balance and total purchases if supplierId is provided
        if (data.supplierId && mongoose_1.default.Types.ObjectId.isValid(data.supplierId)) {
            const { Supplier } = await import('../models/Supplier.js');
            await Supplier.findByIdAndUpdate(data.supplierId, { $inc: { balance: dueAmount, totalPurchases: total } }, { session });
        }
        // Handle Accounting - Create Transaction for Cash Out (total purchase)
        // Record the full purchase amount as Cash Out (cash going out for inventory purchase)
        if (total > 0) {
            // Find default Cash account
            const cashAccount = await index_js_1.Account.findOne({ businessId, type: 'asset', isBank: false }).session(session);
            const inventoryAccount = await index_js_1.Account.findOne({ businessId, type: 'asset', name: /Inventory/i }).session(session);
            if (cashAccount && inventoryAccount) {
                // Cash Out - money going out from cash account
                await index_js_1.Transaction.create([{
                        businessId,
                        voucherNumber: `PUR-${Date.now()}`,
                        date: data.purchaseDate || new Date(),
                        type: 'debit', // Debit to inventory (asset increase)
                        accountId: inventoryAccount._id,
                        contraAccountId: cashAccount._id,
                        amount: total,
                        description: `Cash Out - Purchase ${data.purchaseNumber} from ${data.supplierName}`,
                        reference: data.purchaseNumber,
                        createdBy: userId,
                    }], { session });
                // If there's a due amount, also record the payable
                if (dueAmount > 0) {
                    const payableAccount = await index_js_1.Account.findOne({ businessId, type: 'liability', name: /Payable/i }).session(session);
                    if (payableAccount) {
                        await index_js_1.Transaction.create([{
                                businessId,
                                voucherNumber: `PUR-${Date.now()}-DUE`,
                                date: data.purchaseDate || new Date(),
                                type: 'credit', // Credit to payable (liability increase)
                                accountId: payableAccount._id,
                                contraAccountId: inventoryAccount._id,
                                amount: dueAmount,
                                description: `Purchase ${data.purchaseNumber} - Due Amount`,
                                reference: data.purchaseNumber,
                                createdBy: userId,
                            }], { session });
                    }
                }
            }
        }
        await session.commitTransaction();
        return purchase[0];
    }
    catch (error) {
        await session.abortTransaction();
        throw error;
    }
    finally {
        session.endSession();
    }
};
exports.createPurchase = createPurchase;
const getPurchases = async (businessId, options = {}) => {
    const { page = 1, limit = 20, search, startDate, endDate } = options;
    const query = { businessId };
    if (startDate || endDate) {
        query.purchaseDate = {};
        if (startDate)
            query.purchaseDate.$gte = new Date(startDate);
        if (endDate)
            query.purchaseDate.$lte = new Date(endDate);
    }
    if (search) {
        query.$or = [
            { purchaseNumber: { $regex: search, $options: 'i' } },
            { supplierName: { $regex: search, $options: 'i' } },
        ];
    }
    const purchases = await Purchase_js_1.Purchase.find(query)
        .populate('createdBy', 'profile.firstName profile.lastName')
        .sort({ purchaseDate: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
    const total = await Purchase_js_1.Purchase.countDocuments(query);
    return {
        purchases,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};
exports.getPurchases = getPurchases;
const getPurchaseById = async (id, businessId) => {
    const purchase = await Purchase_js_1.Purchase.findOne({ _id: id, businessId })
        .populate('createdBy', 'profile.firstName profile.lastName');
    if (!purchase) {
        throw new index_js_2.AppError('Purchase not found', 404);
    }
    return purchase;
};
exports.getPurchaseById = getPurchaseById;
//# sourceMappingURL=purchaseService.js.map