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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const userSchema = new mongoose_1.Schema({
    email: {
        type: String,
        unique: true,
        sparse: true,
        lowercase: true,
        trim: true,
    },
    phone: {
        type: String,
        unique: true,
        sparse: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
    },
    role: {
        type: String,
        enum: [
            'super_admin',
            'owner',
            'share_holder',
            'manager',
            'accountant',
            'cashier',
            'delivery',
            'salesman',
            'vendor',
            'customer',
            'custom'
        ],
        default: 'customer',
    },
    businessId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Business',
    },
    branchId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Branch',
    },
    customRoleId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Role',
    },
    permissions: [{
            type: String,
        }],
    profile: {
        firstName: { type: String, default: '' },
        lastName: { type: String, default: '' },
        avatar: { type: String },
        nid: { type: String },
        address: { type: String },
    },
    auth: {
        googleId: { type: String },
        facebookId: { type: String },
        twoFactorEnabled: { type: Boolean, default: false },
        twoFactorSecret: { type: String },
        emailVerified: { type: Boolean, default: false },
        phoneVerified: { type: Boolean, default: false },
    },
    sessions: [{
            device: { type: String },
            ip: { type: String },
            lastActive: { type: Date },
            createdAt: { type: Date, default: Date.now },
        }],
    loginHistory: [{
            ip: { type: String },
            device: { type: String },
            location: { type: String },
            timestamp: { type: Date, default: Date.now },
        }],
    failedLoginAttempts: {
        type: Number,
        default: 0,
    },
    status: {
        type: String,
        enum: ['active', 'suspended', 'locked'],
        default: 'active',
    },
}, {
    timestamps: true,
});
userSchema.pre('save', async function (next) {
    if (!this.isModified('password'))
        return next();
    try {
        const salt = await bcryptjs_1.default.genSalt(12);
        this.password = await bcryptjs_1.default.hash(this.password, salt);
        next();
    }
    catch (error) {
        next(error);
    }
});
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcryptjs_1.default.compare(candidatePassword, this.password);
};
userSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    delete obj.auth?.twoFactorSecret;
    return obj;
};
userSchema.index({ businessId: 1 });
userSchema.index({ role: 1 });
exports.User = mongoose_1.default.model('User', userSchema);
//# sourceMappingURL=User.js.map