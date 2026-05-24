"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDateRange = exports.slugify = exports.isValidEmail = exports.isValidPhone = exports.parsePhone = exports.verifyOtp = exports.hashOtp = exports.generateOtp = exports.paginate = exports.calculateDiscount = exports.calculateVAT = exports.formatCurrency = exports.generateAccountCode = exports.generateEmployeeId = exports.generateCustomerCode = exports.generateSKU = exports.generateVoucherNumber = exports.generateOrderNumber = void 0;
const crypto_1 = __importDefault(require("crypto"));
const generateOrderNumber = (businessId) => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto_1.default.randomBytes(3).toString('hex').toUpperCase();
    return `ORD-${timestamp}-${random}`;
};
exports.generateOrderNumber = generateOrderNumber;
const generateVoucherNumber = (businessId, type) => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const prefix = type.toUpperCase().substring(0, 3);
    return `${prefix}-${timestamp}`;
};
exports.generateVoucherNumber = generateVoucherNumber;
const generateSKU = (categoryCode, productName) => {
    const initials = productName
        .substring(0, 3)
        .toUpperCase()
        .replace(/[^A-Z]/g, 'X');
    const random = crypto_1.default.randomBytes(2).toString('hex').toUpperCase();
    return `${categoryCode}-${initials}-${random}`;
};
exports.generateSKU = generateSKU;
const generateCustomerCode = (businessId) => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto_1.default.randomBytes(2).toString('hex').toUpperCase();
    return `CUS-${timestamp.slice(-4)}-${random}`;
};
exports.generateCustomerCode = generateCustomerCode;
const generateEmployeeId = (businessId) => {
    const timestamp = Date.now().toString(36).toUpperCase();
    return `EMP-${timestamp.slice(-6)}`;
};
exports.generateEmployeeId = generateEmployeeId;
const generateAccountCode = (type, parentCode) => {
    const typeCodes = {
        asset: '1',
        liability: '2',
        income: '3',
        expense: '4',
        equity: '5',
    };
    const prefix = typeCodes[type] || '0';
    const random = crypto_1.default.randomBytes(3).toString('hex');
    return parentCode ? `${parentCode}.${random.slice(0, 2)}` : `${prefix}${random}`;
};
exports.generateAccountCode = generateAccountCode;
const formatCurrency = (amount, currency = 'BDT') => {
    return new Intl.NumberFormat('en-BD', {
        style: 'currency',
        currency,
    }).format(amount);
};
exports.formatCurrency = formatCurrency;
const calculateVAT = (amount, rate) => {
    return (amount * rate) / (100 + rate);
};
exports.calculateVAT = calculateVAT;
const calculateDiscount = (amount, discountType, discountValue) => {
    if (discountType === 'percentage') {
        return (amount * discountValue) / 100;
    }
    return discountValue;
};
exports.calculateDiscount = calculateDiscount;
const paginate = (page, limit) => {
    const skip = (page - 1) * limit;
    return { skip, limit: Math.min(limit, 100) };
};
exports.paginate = paginate;
const generateOtp = (length = 6) => {
    return crypto_1.default.randomInt(0, Math.pow(10, length)).toString().padStart(length, '0');
};
exports.generateOtp = generateOtp;
const hashOtp = (otp) => {
    return crypto_1.default.createHash('sha256').update(otp).digest('hex');
};
exports.hashOtp = hashOtp;
const verifyOtp = (otp, hashedOtp) => {
    return (0, exports.hashOtp)(otp) === hashedOtp;
};
exports.verifyOtp = verifyOtp;
const parsePhone = (phone) => {
    let cleaned = phone.replace(/[^0-9]/g, '');
    if (cleaned.startsWith('880')) {
        cleaned = cleaned.substring(3);
    }
    else if (cleaned.startsWith('+880')) {
        cleaned = cleaned.substring(4);
    }
    else if (cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
    }
    return `0${cleaned}`;
};
exports.parsePhone = parsePhone;
const isValidPhone = (phone) => {
    const regex = /^(\+88)?01[3-9]\d{8}$/;
    return regex.test(phone);
};
exports.isValidPhone = isValidPhone;
const isValidEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
};
exports.isValidEmail = isValidEmail;
const slugify = (text) => {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
};
exports.slugify = slugify;
const getDateRange = (period) => {
    const endDate = new Date();
    const startDate = new Date();
    switch (period) {
        case 'today':
            startDate.setHours(0, 0, 0, 0);
            break;
        case 'yesterday':
            startDate.setDate(startDate.getDate() - 1);
            startDate.setHours(0, 0, 0, 0);
            endDate.setDate(endDate.getDate() - 1);
            endDate.setHours(23, 59, 59, 999);
            break;
        case 'week':
            startDate.setDate(startDate.getDate() - 7);
            break;
        case 'month':
            startDate.setMonth(startDate.getMonth() - 1);
            break;
        case 'year':
            startDate.setFullYear(startDate.getFullYear() - 1);
            break;
        default:
            startDate.setHours(0, 0, 0, 0);
    }
    return { startDate, endDate };
};
exports.getDateRange = getDateRange;
//# sourceMappingURL=helpers.js.map