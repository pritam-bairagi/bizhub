import mongoose, { Document } from 'mongoose';
export interface ExpenseDocument extends Document {
    businessId: mongoose.Types.ObjectId;
    title: string;
    category: 'bill' | 'fee' | 'investment' | 'cost' | 'other';
    amount: number;
    date: Date;
    note?: string;
    createdBy: mongoose.Types.ObjectId;
}
export declare const Expense: mongoose.Model<ExpenseDocument, {}, {}, {}, mongoose.Document<unknown, {}, ExpenseDocument, {}, {}> & ExpenseDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Expense.d.ts.map