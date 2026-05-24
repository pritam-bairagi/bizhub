import mongoose, { Document } from 'mongoose';
import type { IPayroll } from '../types/index.js';
export interface PayrollDocument extends Omit<IPayroll, '_id'>, Document {
}
export declare const Payroll: mongoose.Model<PayrollDocument, {}, {}, {}, mongoose.Document<unknown, {}, PayrollDocument, {}, {}> & PayrollDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Payroll.d.ts.map