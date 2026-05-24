import mongoose, { Document } from 'mongoose';
import type { ISupplier } from '../types/index.js';
export interface SupplierDocument extends Omit<ISupplier, '_id'>, Document {
}
export declare const Supplier: mongoose.Model<SupplierDocument, {}, {}, {}, mongoose.Document<unknown, {}, SupplierDocument, {}, {}> & SupplierDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Supplier.d.ts.map