import mongoose, { Document } from 'mongoose';
import type { IPurchase } from '../types/index.js';
export interface PurchaseDocument extends Omit<IPurchase, '_id'>, Document {
}
export declare const Purchase: mongoose.Model<PurchaseDocument, {}, {}, {}, mongoose.Document<unknown, {}, PurchaseDocument, {}, {}> & PurchaseDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Purchase.d.ts.map