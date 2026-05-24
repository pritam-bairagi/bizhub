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
exports.Order = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const orderSchema = new mongoose_1.Schema({
    businessId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Business',
        required: true,
    },
    branchId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
    },
    orderNumber: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ['sale', 'return', 'exchange'],
        default: 'sale',
    },
    customer: {
        id: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Customer' },
        name: { type: String, default: 'Walk-in Customer' },
        phone: { type: String, default: '' },
    },
    items: [{
            productId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Product', required: true },
            name: { type: String, required: true },
            sku: { type: String, required: true },
            qty: { type: Number, required: true, min: 1 },
            unitPrice: { type: Number, required: true, min: 0 },
            discount: { type: Number, default: 0, min: 0 },
            vat: { type: Number, default: 0, min: 0 },
            total: { type: Number, required: true, min: 0 },
            batch: { type: String },
            serial: { type: String },
        }],
    subtotal: {
        type: Number,
        required: true,
        min: 0,
    },
    discount: {
        type: {
            type: String,
            enum: ['fixed', 'percentage'],
            default: 'fixed',
        },
        value: { type: Number, default: 0, min: 0 },
        amount: { type: Number, default: 0, min: 0 },
    },
    vat: {
        type: Number,
        default: 0,
        min: 0,
    },
    total: {
        type: Number,
        required: true,
        min: 0,
    },
    paid: {
        type: Number,
        default: 0,
        min: 0,
    },
    due: {
        type: Number,
        default: 0,
        min: 0,
    },
    payments: [{
            method: {
                type: String,
                enum: ['cash', 'card', 'bkash', 'nagad', 'rocket', 'wallet', 'giftcard'],
                required: true,
            },
            amount: { type: Number, required: true, min: 0 },
            reference: { type: String },
            gateway: { type: String },
        }],
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'processing', 'ready', 'delivered', 'cancelled'],
        default: 'pending',
    },
    note: {
        type: String,
    },
    invoice: {
        number: { type: String },
        url: { type: String },
    },
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: true,
});
orderSchema.index({ businessId: 1, orderNumber: 1 }, { unique: true });
orderSchema.index({ businessId: 1, branchId: 1 });
orderSchema.index({ businessId: 1, createdAt: -1 });
orderSchema.index({ businessId: 1, status: 1 });
orderSchema.index({ 'customer.phone': 1 });
exports.Order = mongoose_1.default.model('Order', orderSchema);
//# sourceMappingURL=Order.js.map