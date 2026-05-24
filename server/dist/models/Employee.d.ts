import mongoose, { Document } from 'mongoose';
import type { IEmployee } from '../types/index.js';
export interface EmployeeDocument extends Omit<IEmployee, '_id'>, Document {
}
export declare const Employee: mongoose.Model<EmployeeDocument, {}, {}, {}, mongoose.Document<unknown, {}, EmployeeDocument, {}, {}> & EmployeeDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Employee.d.ts.map