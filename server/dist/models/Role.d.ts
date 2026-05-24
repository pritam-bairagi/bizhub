import mongoose, { Document } from 'mongoose';
export interface IRole {
    businessId: string;
    name: string;
    description?: string;
    permissions: string[];
    isSystem: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface RoleDocument extends IRole, Document {
    _id: mongoose.Types.ObjectId;
}
export declare const Role: mongoose.Model<RoleDocument, {}, {}, {}, mongoose.Document<unknown, {}, RoleDocument, {}, {}> & RoleDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Role.d.ts.map