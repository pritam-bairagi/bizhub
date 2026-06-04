import mongoose, { Document } from 'mongoose';
export interface IOtp extends Document {
    email: string;
    otp: string;
    expiresAt: Date;
}
export declare const Otp: mongoose.Model<IOtp, {}, {}, {}, mongoose.Document<unknown, {}, IOtp, {}, {}> & IOtp & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Otp.d.ts.map