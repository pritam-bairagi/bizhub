import mongoose, { Document } from 'mongoose';
export interface IChatMessage extends Document {
    businessId: mongoose.Types.ObjectId;
    senderId: mongoose.Types.ObjectId;
    receiverId?: mongoose.Types.ObjectId;
    isGlobal: boolean;
    message: string;
    type: 'text' | 'notice' | 'system';
    readBy: mongoose.Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}
export declare const ChatMessage: mongoose.Model<IChatMessage, {}, {}, {}, mongoose.Document<unknown, {}, IChatMessage, {}, {}> & IChatMessage & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=ChatMessage.d.ts.map