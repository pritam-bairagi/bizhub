"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSalesReport = exports.getDailySales = exports.createReturn = exports.processPayment = exports.updateOrderStatus = exports.getOrder = exports.getOrders = exports.createOrder = void 0;
const index_js_1 = require("../models/index.js");
const index_js_2 = require("../middleware/index.js");
const helpers_js_1 = require("../utils/helpers.js");
const mongoose_1 = __importDefault(require("mongoose"));
const logger_js_1 = require("../utils/logger.js");
const createOrder = async (businessId, branchId, userId, data) => {
    const branch = await index_js_1.Branch.findOne({ _id: branchId, businessId });
    if (!branch) {
        throw new index_js_2.AppError('Branch not found', 404);
    }
    let customer = null;
    if (data.customer?.id) {
        customer = await index_js_1.Customer.findOne({ _id: data.customer.id, businessId });
    }
    const orderItems = [];
    let subtotal = 0;
    let totalVat = 0;
    for (const item of data.items) {
        const product = await index_js_1.Product.findOne({
            _id: item.productId,
            businessId,
            status: 'active',
        });
        if (!product) {
            throw new index_js_2.AppError(`Product not found: ${item.productId}`, 404);
        }
        const itemTotal = item.qty * item.unitPrice;
        const itemDiscount = item.discount || 0;
        const itemVat = item.vat || (itemTotal * product.tax.vatRate) / 100;
        const itemFinalTotal = itemTotal - itemDiscount + itemVat;
        orderItems.push({
            productId: product._id,
            name: product.name.en,
            sku: product.sku,
            qty: item.qty,
            unitPrice: item.unitPrice,
            discount: itemDiscount,
            vat: itemVat,
            total: itemFinalTotal,
        });
        subtotal += itemTotal;
        totalVat += itemVat;
    }
    let discountAmount = 0;
    if (data.discount) {
        if (data.discount.type === 'percentage') {
            discountAmount = (subtotal * data.discount.value) / 100;
        }
        else {
            discountAmount = data.discount.value;
        }
    }
    const total = subtotal - discountAmount + totalVat;
    const totalPaid = (data.payments || []).reduce((sum, p) => sum + p.amount, 0);
    const due = Math.max(0, total - totalPaid);
    const order = await index_js_1.Order.create({
        businessId,
        branchId,
        orderNumber: (0, helpers_js_1.generateOrderNumber)(businessId),
        type: 'sale',
        customer: {
            id: customer?._id,
            name: data.customer?.name || 'Walk-in Customer',
            phone: data.customer?.phone || '',
        },
        items: orderItems,
        subtotal,
        discount: {
            type: data.discount?.type || 'fixed',
            value: data.discount?.value || 0,
            amount: discountAmount,
        },
        vat: totalVat,
        total,
        paid: totalPaid,
        due,
        payments: data.payments || [],
        status: due > 0 ? 'pending' : 'confirmed',
        note: data.note,
        createdBy: userId,
    });
    // Update inventory - Deduct from the default warehouse of the branch
    const warehouse = await index_js_1.Warehouse.findOne({ branchId, businessId });
    for (const item of orderItems) {
        if (item.productId && warehouse) {
            const stock = await index_js_1.InventoryStock.findOne({
                productId: item.productId,
                warehouseId: warehouse._id,
            });
            const previousQty = stock ? stock.quantity : 0;
            const newQty = previousQty - item.qty;
            await index_js_1.InventoryStock.updateOne({
                productId: item.productId,
                warehouseId: warehouse._id,
                businessId
            }, {
                $inc: {
                    quantity: -item.qty,
                    availableQty: -item.qty,
                },
            }, { upsert: true });
            // Log the movement
            await index_js_1.InventoryLog.create({
                businessId,
                productId: item.productId,
                warehouseId: warehouse._id,
                type: 'sale',
                quantity: item.qty,
                previousQty,
                newQty,
                referenceId: order._id,
                referenceType: 'Order',
                createdBy: userId,
            });
        }
    }
    // Update customer wallet and loyalty
    if (customer) {
        const loyaltyPoints = Math.floor(total / 100);
        const newLifetimeValue = customer.loyalty.lifetimeValue + total;
        let newTier = customer.loyalty.tier;
        if (newLifetimeValue > 100000) {
            newTier = 'platinum';
        }
        else if (newLifetimeValue > 50000) {
            newTier = 'gold';
        }
        else if (newLifetimeValue > 10000) {
            newTier = 'silver';
        }
        await index_js_1.Customer.findByIdAndUpdate(customer._id, {
            $inc: {
                'loyalty.points': loyaltyPoints,
                'loyalty.lifetimeValue': total,
            },
            $set: {
                'loyalty.tier': newTier,
            },
        });
    }
    logger_js_1.logger.info(`Order created: ${order._id} for business ${businessId}`);
    return order;
};
exports.createOrder = createOrder;
const getOrders = async (businessId, options = {}) => {
    const { page = 1, limit = 20, branchId, status, type, startDate, endDate, search } = options;
    const query = {};
    if (businessId && mongoose_1.default.Types.ObjectId.isValid(businessId)) {
        query.businessId = new mongoose_1.default.Types.ObjectId(businessId);
    }
    if (branchId)
        query.branchId = new mongoose_1.default.Types.ObjectId(branchId);
    if (status)
        query.status = status;
    if (type)
        query.type = type;
    if (startDate || endDate) {
        query.createdAt = {};
        if (startDate)
            query.createdAt.$gte = startDate;
        if (endDate)
            query.createdAt.$lte = endDate;
    }
    if (search) {
        query.$or = [
            { orderNumber: { $regex: search, $options: 'i' } },
            { 'customer.phone': { $regex: search, $options: 'i' } },
            { 'customer.name': { $regex: search, $options: 'i' } },
            { 'items.name': { $regex: search, $options: 'i' } },
            { 'items.sku': { $regex: search, $options: 'i' } },
        ];
    }
    const orders = await index_js_1.Order.find(query)
        .populate('branchId', 'name code')
        .populate('createdBy', 'profile.firstName profile.lastName role')
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 });
    const total = await index_js_1.Order.countDocuments(query);
    return {
        orders,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};
exports.getOrders = getOrders;
const getOrder = async (orderId, businessId) => {
    const order = await index_js_1.Order.findOne({ _id: orderId, businessId })
        .populate('branchId')
        .populate('createdBy', 'profile.firstName profile.lastName role')
        .populate('customer.id');
    if (!order) {
        throw new index_js_2.AppError('Order not found', 404);
    }
    return order;
};
exports.getOrder = getOrder;
const updateOrderStatus = async (orderId, businessId, status) => {
    const order = await index_js_1.Order.findOneAndUpdate({ _id: orderId, businessId }, { status }, { new: true });
    if (!order) {
        throw new index_js_2.AppError('Order not found', 404);
    }
    logger_js_1.logger.info(`Order ${orderId} status updated to ${status}`);
    return order;
};
exports.updateOrderStatus = updateOrderStatus;
const processPayment = async (orderId, businessId, payments) => {
    const order = await index_js_1.Order.findOne({ _id: orderId, businessId });
    if (!order) {
        throw new index_js_2.AppError('Order not found', 404);
    }
    const totalPaid = order.paid + payments.reduce((sum, p) => sum + p.amount, 0);
    const due = Math.max(0, order.total - totalPaid);
    const updatedOrder = await index_js_1.Order.findByIdAndUpdate(orderId, {
        $push: { payments: { $each: payments } },
        $set: { paid: totalPaid, due, status: due > 0 ? 'pending' : 'confirmed' },
    }, { new: true });
    logger_js_1.logger.info(`Payment processed for order ${orderId}: ${payments.reduce((s, p) => s + p.amount, 0)}`);
    return updatedOrder;
};
exports.processPayment = processPayment;
const createReturn = async (orderId, businessId, userId, data) => {
    const originalOrder = await index_js_1.Order.findOne({ _id: orderId, businessId });
    if (!originalOrder) {
        throw new index_js_2.AppError('Original order not found', 404);
    }
    const returnOrder = await index_js_1.Order.create({
        businessId,
        branchId: originalOrder.branchId,
        orderNumber: (0, helpers_js_1.generateOrderNumber)(businessId),
        type: 'return',
        customer: originalOrder.customer,
        items: data.items.map((item) => {
            const originalItem = originalOrder.items.find((i) => i.productId.toString() === item.productId);
            return {
                productId: new mongoose_1.default.Types.ObjectId(item.productId),
                name: originalItem?.name || '',
                sku: originalItem?.sku || '',
                qty: item.qty,
                unitPrice: originalItem?.unitPrice || 0,
                discount: 0,
                vat: 0,
                total: -item.qty * (originalItem?.unitPrice || 0),
            };
        }),
        subtotal: -data.refundAmount,
        discount: { type: 'fixed', value: 0, amount: 0 },
        vat: 0,
        total: -data.refundAmount,
        paid: 0,
        due: 0,
        payments: [
            {
                method: data.refundMethod,
                amount: data.refundAmount,
            },
        ],
        status: 'completed',
        note: data.note,
        createdBy: userId,
    });
    // Restore inventory
    const warehouse = await index_js_1.Warehouse.findOne({ branchId: originalOrder.branchId, businessId });
    for (const item of data.items) {
        if (warehouse) {
            const stock = await index_js_1.InventoryStock.findOne({
                productId: item.productId,
                warehouseId: warehouse._id,
            });
            const previousQty = stock ? stock.quantity : 0;
            const newQty = previousQty + item.qty;
            await index_js_1.InventoryStock.updateOne({
                productId: item.productId,
                warehouseId: warehouse._id,
                businessId
            }, {
                $inc: {
                    quantity: item.qty,
                    availableQty: item.qty,
                },
            });
            // Log the movement
            await index_js_1.InventoryLog.create({
                businessId,
                productId: item.productId,
                warehouseId: warehouse._id,
                type: 'return',
                quantity: item.qty,
                previousQty,
                newQty,
                referenceId: returnOrder._id,
                referenceType: 'Order',
                createdBy: userId,
            });
        }
    }
    logger_js_1.logger.info(`Return order created: ${returnOrder._id} for original order ${orderId}`);
    return returnOrder;
};
exports.createReturn = createReturn;
const getDailySales = async (businessId, branchId) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const query = {
        businessId,
        createdAt: { $gte: today },
        type: 'sale',
        status: { $ne: 'cancelled' },
    };
    if (branchId) {
        query.branchId = new mongoose_1.default.Types.ObjectId(branchId);
    }
    const orders = await index_js_1.Order.find(query);
    const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
    const totalPaid = orders.reduce((sum, o) => sum + o.paid, 0);
    const totalDue = orders.reduce((sum, o) => sum + o.due, 0);
    const orderCount = orders.length;
    const paymentBreakdown = orders.reduce((acc, order) => {
        for (const payment of order.payments) {
            acc[payment.method] = (acc[payment.method] || 0) + payment.amount;
        }
        return acc;
    }, {});
    return {
        totalSales,
        totalPaid,
        totalDue,
        orderCount,
        paymentBreakdown,
    };
};
exports.getDailySales = getDailySales;
const getSalesReport = async (businessId, startDate, endDate, branchId) => {
    const query = {
        businessId,
        createdAt: { $gte: startDate, $lte: endDate },
        type: 'sale',
        status: { $ne: 'cancelled' },
    };
    if (branchId) {
        query.branchId = new mongoose_1.default.Types.ObjectId(branchId);
    }
    const orders = await index_js_1.Order.find(query).populate('branchId', 'name');
    const report = orders.reduce((acc, order) => {
        acc.totalSales += order.total;
        acc.totalVat += order.vat;
        acc.totalDiscount += order.discount.amount;
        acc.orderCount += 1;
        if (order.branchId) {
            const branchName = order.branchId.name;
            acc.byBranch[branchName] = (acc.byBranch[branchName] || 0) + order.total;
        }
        return acc;
    }, {
        totalSales: 0,
        totalVat: 0,
        totalDiscount: 0,
        orderCount: 0,
        byBranch: {},
    });
    return report;
};
exports.getSalesReport = getSalesReport;
//# sourceMappingURL=orderService.js.map