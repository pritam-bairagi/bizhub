import mongoose, { Document } from 'mongoose';
export interface PlatformSettingsDocument extends Document {
    maintenance: boolean;
    registrationOpen: boolean;
    maxBusinessesPerUser: number;
    defaultSubscriptionPlan: string;
    emailVerificationRequired: boolean;
    minPasswordLength: number;
    sessionTimeoutMinutes: number;
    allowedBusinessTypes: string[];
    supportEmail: string;
    supportPhone: string;
    platformVersion: string;
    termsVersion: string;
    privacyVersion: string;
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    defaultLanguage: string;
    defaultCurrency: string;
    defaultTimezone: string;
    maxUploadSizeMb: number;
    allowGuestCheckout: boolean;
    loyaltyPointsEnabled: boolean;
    loyaltyPointsRate: number;
    taxEnabled: boolean;
    defaultTaxRate: number;
    smsEnabled: boolean;
    emailNotificationsEnabled: boolean;
    pushNotificationsEnabled: boolean;
    marqueeMessage: string;
    developerNotice: string;
    serviceCharge: number;
    deliveryCharge: number;
    locationText: string;
    numberVerificationRequired: boolean;
    updatedAt: Date;
}
export declare const PlatformSettings: mongoose.Model<PlatformSettingsDocument, {}, {}, {}, mongoose.Document<unknown, {}, PlatformSettingsDocument, {}, {}> & PlatformSettingsDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=PlatformSettings.d.ts.map