import mongoose from 'mongoose';
export declare const createPurchase: (businessId: string, userId: string, data: {
    supplierId?: string;
    supplierName: string;
    purchaseNumber: string;
    items: Array<{
        productId: string;
        name?: string;
        sku?: string;
        qty: number;
        costPrice: number;
    }>;
    tax?: number;
    paidAmount: number;
    purchaseDate?: Date;
    note?: string;
    warehouseId: string;
}) => Promise<mongoose.Document<unknown, {}, import("../models/Purchase.js").PurchaseDocument, {}, {}> & import("../models/Purchase.js").PurchaseDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const getPurchases: (businessId: string, options?: any) => Promise<{
    purchases: (mongoose.Document<unknown, {}, import("../models/Purchase.js").PurchaseDocument, {}, {}> & import("../models/Purchase.js").PurchaseDocument & Required<{
        _id: mongoose.Types.ObjectId;
    }> & {
        __v: number;
    })[];
    pagination: {
        page: any;
        limit: any;
        total: number;
        totalPages: number;
    };
}>;
export declare const getPurchaseById: (id: string, businessId: string) => Promise<mongoose.Document<unknown, {}, import("../models/Purchase.js").PurchaseDocument, {}, {}> & import("../models/Purchase.js").PurchaseDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
//# sourceMappingURL=purchaseService.d.ts.map