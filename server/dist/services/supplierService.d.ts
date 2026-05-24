import type { ISupplier } from '../types/index.js';
export declare const getSuppliers: (businessId: string, options?: {
    page?: number;
    limit?: number;
    search?: string;
}) => Promise<{
    suppliers: ISupplier[];
    pagination: any;
}>;
export declare const getAllSuppliersArray: (businessId: string) => Promise<ISupplier[]>;
export declare const getSupplier: (supplierId: string, businessId: string) => Promise<ISupplier | null>;
export declare const createSupplier: (businessId: string, data: Partial<ISupplier>) => Promise<ISupplier>;
export declare const updateSupplier: (supplierId: string, businessId: string, data: Partial<ISupplier>) => Promise<ISupplier | null>;
export declare const deleteSupplier: (supplierId: string, businessId: string) => Promise<boolean>;
//# sourceMappingURL=supplierService.d.ts.map