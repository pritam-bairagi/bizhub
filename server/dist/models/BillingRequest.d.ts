import mongoose, { Document } from 'mongoose';
export interface IBillingRequest {
    businessId: mongoose.Types.ObjectId;
    requestedPlan: string;
    amount: number;
    paymentMethod: string;
    transactionId: string;
    status: 'pending' | 'approved' | 'rejected';
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface BillingRequestDocument extends IBillingRequest, Document {
}
export declare const BillingRequest: mongoose.Model<BillingRequestDocument, {}, {}, {}, mongoose.Document<unknown, {}, BillingRequestDocument, {}, {}> & BillingRequestDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=BillingRequest.d.ts.map