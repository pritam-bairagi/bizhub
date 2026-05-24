import mongoose, { Document } from 'mongoose';
import type { IAttendanceRecord } from '../types/index.js';
export interface AttendanceDocument extends Omit<IAttendanceRecord, '_id'>, Document {
}
export declare const Attendance: mongoose.Model<AttendanceDocument, {}, {}, {}, mongoose.Document<unknown, {}, AttendanceDocument, {}, {}> & AttendanceDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Attendance.d.ts.map