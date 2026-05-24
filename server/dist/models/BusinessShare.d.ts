import mongoose, { Document } from 'mongoose';
import type { IBusinessShare } from '../types/index.js';
export interface BusinessShareDocument extends Omit<IBusinessShare, '_id'>, Document {
}
export declare const BusinessShare: mongoose.Model<BusinessShareDocument, {}, {}, {}, mongoose.Document<unknown, {}, BusinessShareDocument, {}, {}> & BusinessShareDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=BusinessShare.d.ts.map