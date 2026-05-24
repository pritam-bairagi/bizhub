import type { IProduct, ICategory } from '../types/index.js';
import mongoose from 'mongoose';
export declare const createProduct: (businessId: string, data: {
    name: {
        en: string;
        bn?: string;
    };
    sku: string;
    barcode?: string;
    category: string;
    brand?: string;
    unit?: string;
    description?: {
        en?: string;
        bn?: string;
    };
    images?: string[];
    pricing?: {
        costPrice?: number;
        sellingPrice?: number;
        mrp?: number;
        wholeSalePrice?: number;
    };
    tax?: {
        vatRate?: number;
        taxCategory?: string;
    };
    inventory?: {
        trackInventory?: boolean;
        lowStockAlert?: number;
        reorderPoint?: number;
        isSerial?: boolean;
        isBatch?: boolean;
    };
    expiry?: {
        trackExpiry?: boolean;
        expiryWarningDays?: number;
    };
    status?: string;
    vendorId?: string;
    variants?: {
        name: string;
        priceOverride?: number;
        stock?: number;
    }[];
    warehouseId?: string;
    branchId?: string;
    supplierId?: string;
    stockQuantity?: number;
    createdBy?: string;
}) => Promise<mongoose.Document<unknown, {}, import("../models/Product.js").ProductDocument, {}, {}> & import("../models/Product.js").ProductDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const getProducts: (businessId: string | undefined, options?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    status?: string;
}) => Promise<{
    products: any[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}>;
export declare const getProduct: (productId: string, businessId: string | undefined) => Promise<any>;
export declare const updateProduct: (productId: string, businessId: string | undefined, data: Partial<IProduct>) => Promise<mongoose.Document<unknown, {}, import("../models/Product.js").ProductDocument, {}, {}> & import("../models/Product.js").ProductDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const deleteProduct: (productId: string, businessId: string | undefined) => Promise<{
    message: string;
}>;
export declare const getProductStock: (productId: string, businessId: string | undefined) => Promise<{
    product: mongoose.Document<unknown, {}, import("../models/Product.js").ProductDocument, {}, {}> & import("../models/Product.js").ProductDocument & Required<{
        _id: mongoose.Types.ObjectId;
    }> & {
        __v: number;
    };
    totalStock: any;
    byWarehouse: any[];
}>;
export declare const adjustStock: (productId: string, businessId: string | undefined, data: {
    warehouseId: string;
    quantity: number;
    type: "add" | "remove" | "set";
    batch?: string;
    expiryDate?: Date;
    costPrice?: number;
    note?: string;
}) => Promise<mongoose.Document<unknown, {}, import("../models/Inventory.js").InventoryStockDocument, {}, {}> & import("../models/Inventory.js").InventoryStockDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const getInventoryStats: (businessId: string) => Promise<{
    totalProducts: number;
    inStock: number;
    lowStock: number;
    outOfStock: number;
    stockValue: {
        investment: number;
        profit: number;
    };
}>;
export declare const createCategory: (businessId: string, data: {
    name: {
        en: string;
        bn?: string;
    };
    parentId?: string;
    slug?: string;
    image?: string;
    icon?: string;
    order?: number;
}) => Promise<mongoose.Document<unknown, {}, import("../models/Category.js").CategoryDocument, {}, {}> & import("../models/Category.js").CategoryDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const getCategories: (businessId: string | undefined, parentId?: string) => Promise<(mongoose.Document<unknown, {}, import("../models/Category.js").CategoryDocument, {}, {}> & import("../models/Category.js").CategoryDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare const getCategoryTree: (businessId: string | undefined) => Promise<ICategory[]>;
export declare const getAllCategories: (businessId: string | undefined) => Promise<(mongoose.Document<unknown, {}, import("../models/Category.js").CategoryDocument, {}, {}> & import("../models/Category.js").CategoryDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
})[]>;
//# sourceMappingURL=productService.d.ts.map