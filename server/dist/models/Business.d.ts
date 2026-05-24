import mongoose, { Document } from 'mongoose';
import type { IBusiness } from '../types/index.js';
export interface BusinessDocument extends Omit<IBusiness, '_id'>, Document {
}
export declare const Business: mongoose.Model<BusinessDocument, {}, {}, {}, mongoose.Document<unknown, {}, BusinessDocument, {}, {}> & BusinessDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Business.d.ts.map