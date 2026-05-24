import mongoose, { Document } from 'mongoose';
import type { IAccount } from '../types/index.js';
export interface AccountDocument extends Omit<IAccount, '_id'>, Document {
}
export declare const Account: mongoose.Model<AccountDocument, {}, {}, {}, mongoose.Document<unknown, {}, AccountDocument, {}, {}> & AccountDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Account.d.ts.map