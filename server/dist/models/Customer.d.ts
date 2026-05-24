import mongoose, { Document } from 'mongoose';
import type { ICustomer } from '../types/index.js';
export interface CustomerDocument extends Omit<ICustomer, '_id'>, Document {
}
export declare const Customer: mongoose.Model<CustomerDocument, {}, {}, {}, mongoose.Document<unknown, {}, CustomerDocument, {}, {}> & CustomerDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Customer.d.ts.map