import mongoose, { Document } from 'mongoose';
import type { ITransaction } from '../types/index.js';
export interface TransactionDocument extends Omit<ITransaction, '_id'>, Document {
}
export declare const Transaction: mongoose.Model<TransactionDocument, {}, {}, {}, mongoose.Document<unknown, {}, TransactionDocument, {}, {}> & TransactionDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Transaction.d.ts.map