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
exports.Business = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const businessSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true,
    },
    type: {
        type: String,
        enum: ['retail', 'wholesale', 'restaurant', 'pharmacy', 'franchise', 'marketplace'],
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'verified', 'suspended', 'rejected'],
        default: 'pending',
    },
    industry: {
        type: String,
    },
    logo: {
        type: String,
    },
    contact: {
        email: { type: String, required: true },
        phone: { type: String, required: true },
        address: { type: String, required: true },
        district: { type: String },
        thana: { type: String },
    },
    registration: {
        bin: { type: String },
        nbr: { type: String },
        tradeLicense: { type: String },
    },
    settings: {
        currency: { type: String, default: 'BDT' },
        timezone: { type: String, default: 'Asia/Dhaka' },
        language: { type: String, default: 'en' },
        dateFormat: { type: String, default: 'DD/MM/YYYY' },
        taxNumber: { type: String },
        invoicePrefix: { type: String, default: 'INV' },
    },
    subscription: {
        plan: { type: String, default: 'free' },
        startDate: { type: Date, default: Date.now },
        endDate: { type: Date },
        features: [{ type: String }],
    },
    owner: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: true,
});
businessSchema.pre('save', function (next) {
    if (!this.slug) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
    next();
});
businessSchema.index({ owner: 1 });
exports.Business = mongoose_1.default.model('Business', businessSchema);
//# sourceMappingURL=Business.js.map