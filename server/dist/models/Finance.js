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
exports.Association = exports.DueRecord = exports.EMIRecord = void 0;
const mongoose_1 = __importStar(require("mongoose"));
// ── EMI Model ──────────────────────────────────────────────────────────────────
const emiPaymentSchema = new mongoose_1.Schema({
    date: { type: Date, default: Date.now },
    amount: { type: Number, required: true },
    note: { type: String },
}, { _id: false });
const emiSchema = new mongoose_1.Schema({
    businessId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Business', required: true },
    title: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    installmentAmount: { type: Number, required: true },
    totalInstallments: { type: Number, required: true },
    paidInstallments: { type: Number, default: 0 },
    frequency: { type: String, enum: ['weekly', 'monthly', 'quarterly'], default: 'monthly' },
    startDate: { type: Date, required: true },
    nextDueDate: { type: Date },
    borrowerName: { type: String, default: '' },
    borrowerPhone: { type: String, default: '' },
    note: { type: String, default: '' },
    status: { type: String, enum: ['active', 'completed', 'overdue'], default: 'active' },
    payments: [emiPaymentSchema],
    createdBy: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });
emiSchema.pre('save', function (next) {
    if (!this.nextDueDate) {
        this.nextDueDate = new Date(this.startDate);
    }
    // Update status
    if (this.paidAmount >= this.totalAmount) {
        this.status = 'completed';
    }
    else if (this.nextDueDate && new Date(this.nextDueDate) < new Date()) {
        this.status = 'overdue';
    }
    else {
        this.status = 'active';
    }
    next();
});
exports.EMIRecord = mongoose_1.default.model('EMIRecord', emiSchema);
// ── Dues Model ─────────────────────────────────────────────────────────────────
const duePaymentSchema = new mongoose_1.Schema({
    date: { type: Date, default: Date.now },
    amount: { type: Number, required: true },
    note: { type: String },
}, { _id: false });
const duesSchema = new mongoose_1.Schema({
    businessId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Business', required: true },
    personName: { type: String, required: true },
    personPhone: { type: String, default: '' },
    personType: { type: String, enum: ['customer', 'supplier', 'employee', 'other'], default: 'customer' },
    description: { type: String, default: '' },
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'partial', 'paid', 'overdue'], default: 'pending' },
    payments: [duePaymentSchema],
    createdBy: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });
duesSchema.pre('save', function (next) {
    if (this.paidAmount >= this.totalAmount) {
        this.status = 'paid';
    }
    else if (this.paidAmount > 0) {
        this.status = 'partial';
    }
    else if (new Date(this.dueDate) < new Date()) {
        this.status = 'overdue';
    }
    else {
        this.status = 'pending';
    }
    next();
});
exports.DueRecord = mongoose_1.default.model('DueRecord', duesSchema);
// ── Association Model ──────────────────────────────────────────────────────────
const assocMemberSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    phone: { type: String, default: '' },
    shareAmount: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    joinDate: { type: Date, default: Date.now },
}, { _id: false });
const assocTransactionSchema = new mongoose_1.Schema({
    date: { type: Date, default: Date.now },
    type: { type: String, enum: ['credit', 'debit'], required: true },
    amount: { type: Number, required: true },
    description: { type: String, required: true },
    member: { type: String },
}, { _id: false });
const associationSchema = new mongoose_1.Schema({
    businessId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Business', required: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    monthlyContribution: { type: Number, default: 0 },
    totalFund: { type: Number, default: 0 },
    memberCount: { type: Number, default: 0 },
    members: [assocMemberSchema],
    transactions: [assocTransactionSchema],
    createdBy: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });
exports.Association = mongoose_1.default.model('Association', associationSchema);
//# sourceMappingURL=Finance.js.map