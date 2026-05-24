import { Branch } from '../models/index.js';
import type { IBusiness, IBusinessShare } from '../types/index.js';
export declare const getBusinessShares: (businessId: string) => Promise<(import("mongoose").Document<unknown, {}, import("../models/BusinessShare.js").BusinessShareDocument, {}, {}> & import("../models/BusinessShare.js").BusinessShareDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare const createBusinessShare: (businessId: string, data: Partial<IBusinessShare>) => Promise<import("mongoose").Document<unknown, {}, import("../models/BusinessShare.js").BusinessShareDocument, {}, {}> & import("../models/BusinessShare.js").BusinessShareDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const updateBusinessShare: (shareId: string, businessId: string, data: Partial<IBusinessShare>) => Promise<(import("mongoose").Document<unknown, {}, import("../models/BusinessShare.js").BusinessShareDocument, {}, {}> & import("../models/BusinessShare.js").BusinessShareDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}) | null>;
export declare const deleteBusinessShare: (shareId: string, businessId: string) => Promise<any>;
export declare const createBusiness: (ownerId: string, data: {
    name: string;
    type: string;
    industry?: string;
    contact: {
        email: string;
        phone: string;
        address: string;
        district?: string;
        thana?: string;
    };
    registration?: {
        bin?: string;
        nbr?: string;
        tradeLicense?: string;
    };
}) => Promise<{
    business: any;
    defaultBranch: import("mongoose").Document<unknown, {}, import("../models/Branch.js").BranchDocument, {}, {}> & import("../models/Branch.js").BranchDocument & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    };
}>;
export declare const getBusiness: (businessId: string) => Promise<import("mongoose").Document<unknown, {}, import("../models/Business.js").BusinessDocument, {}, {}> & import("../models/Business.js").BusinessDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const updateBusiness: (businessId: string, userId: string, data: Partial<IBusiness>) => Promise<(import("mongoose").Document<unknown, {}, import("../models/Business.js").BusinessDocument, {}, {}> & import("../models/Business.js").BusinessDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}) | null>;
export declare const getBranches: (businessId: string) => Promise<{
    branches: (import("mongoose").Document<unknown, {}, import("../models/Branch.js").BranchDocument, {}, {}> & import("../models/Branch.js").BranchDocument & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[];
}>;
export declare const createBranch: (businessId: string, data: {
    name: string;
    code: string;
    type?: string;
    address?: {
        street?: string;
        district?: string;
        thana?: string;
        zip?: string;
    };
    contact: {
        phone: string;
        email?: string;
    };
}) => Promise<import("mongoose").Document<unknown, {}, import("../models/Branch.js").BranchDocument, {}, {}> & import("../models/Branch.js").BranchDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const updateBranch: (branchId: string, businessId: string, data: Partial<typeof Branch>) => Promise<import("mongoose").Document<unknown, {}, import("../models/Branch.js").BranchDocument, {}, {}> & import("../models/Branch.js").BranchDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const deleteBranch: (branchId: string, businessId: string) => Promise<{
    message: string;
}>;
export declare const getBusinessSettings: (businessId: string) => Promise<import("../types/index.js").IBusinessSettings>;
export declare const updateBusinessSettings: (businessId: string, userId: string, settings: Partial<IBusiness["settings"]>) => Promise<import("../types/index.js").IBusinessSettings | undefined>;
export declare const getWarehouses: (businessId: string) => Promise<(import("mongoose").Document<unknown, {}, import("../models/Warehouse.js").WarehouseDocument, {}, {}> & import("../models/Warehouse.js").WarehouseDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare const createWarehouse: (businessId: string, data: {
    name: string;
    code: string;
    branchId: string;
    type?: string;
}) => Promise<import("mongoose").Document<unknown, {}, import("../models/Warehouse.js").WarehouseDocument, {}, {}> & import("../models/Warehouse.js").WarehouseDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const syncDefaults: (businessId: string) => Promise<void>;
//# sourceMappingURL=businessService.d.ts.map