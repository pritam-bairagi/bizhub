import mongoose, { Document } from 'mongoose';
import type { IOrder } from '../types/index.js';
export interface OrderDocument extends Omit<IOrder, '_id'>, Document {
}
export declare const Order: mongoose.Model<OrderDocument, {}, {}, {}, mongoose.Document<unknown, {}, OrderDocument, {}, {}> & OrderDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Order.d.ts.map