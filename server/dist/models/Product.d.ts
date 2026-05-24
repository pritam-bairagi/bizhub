import mongoose, { Document } from 'mongoose';
import type { IProduct } from '../types/index.js';
export interface ProductDocument extends Omit<IProduct, '_id'>, Document {
}
export declare const Product: mongoose.Model<ProductDocument, {}, {}, {}, mongoose.Document<unknown, {}, ProductDocument, {}, {}> & ProductDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Product.d.ts.map