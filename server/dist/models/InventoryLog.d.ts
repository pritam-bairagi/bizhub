import mongoose, { Document } from 'mongoose';
export interface InventoryLogDocument extends Document {
    businessId: mongoose.Types.ObjectId;
    productId: mongoose.Types.ObjectId;
    warehouseId: mongoose.Types.ObjectId;
    type: 'in' | 'out' | 'adjustment' | 'transfer' | 'return' | 'sale' | 'purchase';
    quantity: number;
    previousQty: number;
    newQty: number;
    referenceId?: mongoose.Types.ObjectId;
    referenceType?: string;
    note?: string;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
}
export declare const InventoryLog: mongoose.Model<InventoryLogDocument, {}, {}, {}, mongoose.Document<unknown, {}, InventoryLogDocument, {}, {}> & InventoryLogDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=InventoryLog.d.ts.map