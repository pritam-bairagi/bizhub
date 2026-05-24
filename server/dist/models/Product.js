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
exports.Product = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const productVariantSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    priceOverride: { type: Number },
    stock: { type: Number, default: 0 },
}, { _id: true });
const productSchema = new mongoose_1.Schema({
    businessId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Business',
        required: true,
    },
    name: {
        en: { type: String, required: true },
        bn: { type: String },
    },
    sku: {
        type: String,
        required: true,
    },
    barcode: {
        type: String,
    },
    category: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Category',
        required: true,
    },
    brand: {
        type: String,
    },
    unit: {
        type: String,
        default: 'পিস',
    },
    description: {
        en: { type: String },
        bn: { type: String },
    },
    images: [{
            type: String,
        }],
    pricing: {
        costPrice: { type: Number, default: 0, min: 0 },
        sellingPrice: { type: Number, default: 0, min: 0 },
        mrp: { type: Number, default: 0, min: 0 },
        wholeSalePrice: { type: Number, min: 0 },
    },
    tax: {
        vatRate: { type: Number, default: 0, min: 0, max: 100 },
        taxCategory: { type: String },
    },
    inventory: {
        trackInventory: { type: Boolean, default: true },
        lowStockAlert: { type: Number, default: 10 },
        reorderPoint: { type: Number, default: 20 },
        isSerial: { type: Boolean, default: false },
        isBatch: { type: Boolean, default: false },
    },
    expiry: {
        trackExpiry: { type: Boolean, default: false },
        expiryWarningDays: { type: Number, default: 30 },
    },
    variants: [productVariantSchema],
    status: {
        type: String,
        enum: ['active', 'inactive', 'draft', 'damage', 'out_of_stock'],
        default: 'active',
    },
    vendorId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
    },
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
    },
}, {
    timestamps: true,
});
productSchema.index({ businessId: 1, sku: 1 }, { unique: true });
productSchema.index({ businessId: 1, barcode: 1 });
productSchema.index({ businessId: 1, category: 1 });
productSchema.index({ businessId: 1, status: 1 });
productSchema.index({ 'name.en': 'text', 'name.bn': 'text', sku: 'text' });
exports.Product = mongoose_1.default.model('Product', productSchema);
//# sourceMappingURL=Product.js.map