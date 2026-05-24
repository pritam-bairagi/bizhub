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
exports.PlatformSettings = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const platformSettingsSchema = new mongoose_1.Schema({
    maintenance: { type: Boolean, default: false },
    registrationOpen: { type: Boolean, default: true },
    maxBusinessesPerUser: { type: Number, default: 5 },
    defaultSubscriptionPlan: { type: String, default: 'free' },
    emailVerificationRequired: { type: Boolean, default: false },
    minPasswordLength: { type: Number, default: 6 },
    sessionTimeoutMinutes: { type: Number, default: 60 },
    allowedBusinessTypes: [{ type: String }],
    supportEmail: { type: String, default: 'support@bizhub.com' },
    supportPhone: { type: String, default: '+880-1700-000000' },
    platformVersion: { type: String, default: '2.0.0' },
    termsVersion: { type: String, default: '1.0' },
    privacyVersion: { type: String, default: '1.0' },
    smtpHost: { type: String, default: '' },
    smtpPort: { type: Number, default: 587 },
    smtpUser: { type: String, default: '' },
    defaultLanguage: { type: String, default: 'en' },
    defaultCurrency: { type: String, default: 'BDT' },
    defaultTimezone: { type: String, default: 'Asia/Dhaka' },
    maxUploadSizeMb: { type: Number, default: 10 },
    allowGuestCheckout: { type: Boolean, default: false },
    loyaltyPointsEnabled: { type: Boolean, default: true },
    loyaltyPointsRate: { type: Number, default: 1 },
    taxEnabled: { type: Boolean, default: true },
    defaultTaxRate: { type: Number, default: 5 },
    smsEnabled: { type: Boolean, default: false },
    emailNotificationsEnabled: { type: Boolean, default: true },
    pushNotificationsEnabled: { type: Boolean, default: false },
    marqueeMessage: { type: String, default: 'Welcome to BizHub ERP & POS!' },
    developerNotice: { type: String, default: '' },
    serviceCharge: { type: Number, default: 0 },
    deliveryCharge: { type: Number, default: 0 },
    locationText: { type: String, default: 'Dhaka, Bangladesh' },
    numberVerificationRequired: { type: Boolean, default: false },
}, { timestamps: true });
exports.PlatformSettings = mongoose_1.default.model('PlatformSettings', platformSettingsSchema);
//# sourceMappingURL=PlatformSettings.js.map