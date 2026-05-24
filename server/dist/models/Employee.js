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
exports.Employee = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const employeeSchema = new mongoose_1.Schema({
    businessId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Business',
        required: true,
    },
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
    },
    employeeId: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    surname: {
        type: String,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        trim: true,
    },
    phone: {
        type: String,
        required: true,
        trim: true,
    },
    education: {
        type: String,
    },
    photo: {
        type: String,
    },
    department: {
        type: String,
    },
    designation: {
        type: String,
    },
    nid: {
        type: String,
    },
    birthCertificate: {
        type: String,
    },
    roleId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Role',
    },
    joiningDate: {
        type: Date,
        default: Date.now,
    },
    salary: {
        basic: { type: Number, default: 0, min: 0 },
        houseRent: { type: Number, default: 0, min: 0 },
        medical: { type: Number, default: 0, min: 0 },
        transport: { type: Number, default: 0, min: 0 },
        other: { type: Number, default: 0, min: 0 },
        total: { type: Number, default: 0, min: 0 },
    },
    attendance: {
        deviceId: { type: String },
        faceId: { type: String },
    },
    leaveBalance: {
        casual: { type: Number, default: 12 },
        sick: { type: Number, default: 10 },
        annual: { type: Number, default: 18 },
    },
    status: {
        type: String,
        enum: ['active', 'terminated', 'onleave'],
        default: 'active',
    },
}, {
    timestamps: true,
});
employeeSchema.index({ businessId: 1, employeeId: 1 }, { unique: true });
employeeSchema.index({ businessId: 1, userId: 1 });
employeeSchema.index({ businessId: 1, department: 1 });
exports.Employee = mongoose_1.default.model('Employee', employeeSchema);
//# sourceMappingURL=Employee.js.map