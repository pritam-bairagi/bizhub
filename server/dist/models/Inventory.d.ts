import mongoose, { Document } from 'mongoose';
import type { IInventoryStock } from '../types/index.js';
export interface InventoryStockDocument extends Omit<IInventoryStock, '_id'>, Document {
}
export declare const InventoryStock: mongoose.Model<InventoryStockDocument, {}, {}, {}, mongoose.Document<unknown, {}, InventoryStockDocument, {}, {}> & InventoryStockDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Inventory.d.ts.map