import mongoose from 'mongoose';
export declare const createOrder: (businessId: string, branchId: string, userId: string, data: {
    customer?: {
        id?: string;
        name: string;
        phone: string;
    };
    items: Array<{
        productId: string;
        variantId?: string;
        qty: number;
        unitPrice: number;
        discount?: number;
        vat?: number;
    }>;
    discount?: {
        type: "fixed" | "percentage";
        value: number;
    };
    note?: string;
    payments?: Array<{
        method: string;
        amount: number;
        reference?: string;
    }>;
}) => Promise<mongoose.Document<unknown, {}, import("../models/Order.js").OrderDocument, {}, {}> & import("../models/Order.js").OrderDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const getOrders: (businessId: string, options?: {
    page?: number;
    limit?: number;
    branchId?: string;
    status?: string;
    type?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
    customerId?: string;
}) => Promise<{
    orders: (mongoose.Document<unknown, {}, import("../models/Order.js").OrderDocument, {}, {}> & import("../models/Order.js").OrderDocument & Required<{
        _id: mongoose.Types.ObjectId;
    }> & {
        __v: number;
    })[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}>;
export declare const getOrder: (orderId: string, businessId: string) => Promise<mongoose.Document<unknown, {}, import("../models/Order.js").OrderDocument, {}, {}> & import("../models/Order.js").OrderDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const updateOrderStatus: (orderId: string, businessId: string, status: string) => Promise<mongoose.Document<unknown, {}, import("../models/Order.js").OrderDocument, {}, {}> & import("../models/Order.js").OrderDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const processPayment: (orderId: string, businessId: string, payments: Array<{
    method: string;
    amount: number;
    reference?: string;
}>) => Promise<(mongoose.Document<unknown, {}, import("../models/Order.js").OrderDocument, {}, {}> & import("../models/Order.js").OrderDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}) | null>;
export declare const createReturn: (orderId: string, businessId: string, userId: string, data: {
    items: Array<{
        productId: string;
        qty: number;
        reason?: string;
    }>;
    refundAmount: number;
    refundMethod: string;
    note?: string;
}) => Promise<mongoose.Document<unknown, {}, import("../models/Order.js").OrderDocument, {}, {}> & import("../models/Order.js").OrderDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const getDailySales: (businessId: string, branchId?: string) => Promise<{
    totalSales: number;
    totalPaid: number;
    totalDue: number;
    orderCount: number;
    paymentBreakdown: Record<string, number>;
}>;
export declare const getSalesReport: (businessId: string, startDate: Date, endDate: Date, branchId?: string) => Promise<{
    totalSales: number;
    totalVat: number;
    totalDiscount: number;
    orderCount: number;
    byBranch: Record<string, number>;
}>;
//# sourceMappingURL=orderService.d.ts.map