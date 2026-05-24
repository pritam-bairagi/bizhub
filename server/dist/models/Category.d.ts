import mongoose, { Document } from 'mongoose';
import type { ICategory } from '../types/index.js';
export interface CategoryDocument extends Omit<ICategory, '_id'>, Document {
}
export declare const Category: mongoose.Model<CategoryDocument, {}, {}, {}, mongoose.Document<unknown, {}, CategoryDocument, {}, {}> & CategoryDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Category.d.ts.map