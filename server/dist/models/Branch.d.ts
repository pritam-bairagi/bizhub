import mongoose, { Document } from 'mongoose';
import type { IBranch } from '../types/index.js';
export interface BranchDocument extends Omit<IBranch, '_id'>, Document {
}
export declare const Branch: mongoose.Model<BranchDocument, {}, {}, {}, mongoose.Document<unknown, {}, BranchDocument, {}, {}> & BranchDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Branch.d.ts.map