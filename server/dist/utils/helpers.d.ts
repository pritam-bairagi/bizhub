export declare const generateOrderNumber: (businessId: string) => string;
export declare const generateVoucherNumber: (businessId: string, type: string) => string;
export declare const generateSKU: (categoryCode: string, productName: string) => string;
export declare const generateCustomerCode: (businessId: string) => string;
export declare const generateEmployeeId: (businessId: string) => string;
export declare const generateAccountCode: (type: string, parentCode?: string) => string;
export declare const formatCurrency: (amount: number, currency?: string) => string;
export declare const calculateVAT: (amount: number, rate: number) => number;
export declare const calculateDiscount: (amount: number, discountType: "fixed" | "percentage", discountValue: number) => number;
export declare const paginate: (page: number, limit: number) => {
    skip: number;
    limit: number;
};
export declare const generateOtp: (length?: number) => string;
export declare const hashOtp: (otp: string) => string;
export declare const verifyOtp: (otp: string, hashedOtp: string) => boolean;
export declare const parsePhone: (phone: string) => string;
export declare const isValidPhone: (phone: string) => boolean;
export declare const isValidEmail: (email: string) => boolean;
export declare const slugify: (text: string) => string;
export declare const getDateRange: (period: string) => {
    startDate: Date;
    endDate: Date;
};
//# sourceMappingURL=helpers.d.ts.map