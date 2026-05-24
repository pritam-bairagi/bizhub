import mongoose, { Document } from 'mongoose';
export interface INotification {
    _id: string;
    businessId: string;
    userId?: string;
    title: string;
    message: string;
    type: 'info' | 'warning' | 'alert' | 'success';
    category: 'order' | 'stock' | 'payment' | 'system' | 'employee' | 'general';
    isRead: boolean;
    metadata?: Record<string, unknown>;
    createdAt: Date;
    updatedAt: Date;
}
export interface NotificationDocument extends Omit<INotification, '_id'>, Document {
}
export declare const Notification: mongoose.Model<NotificationDocument, {}, {}, {}, mongoose.Document<unknown, {}, NotificationDocument, {}, {}> & NotificationDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Notification.d.ts.map