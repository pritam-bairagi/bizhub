import mongoose, { Document } from 'mongoose';
import type { IWarehouse } from '../types/index.js';
export interface WarehouseDocument extends Omit<IWarehouse, '_id'>, Document {
}
export declare const Warehouse: mongoose.Model<WarehouseDocument, {}, {}, {}, mongoose.Document<unknown, {}, WarehouseDocument, {}, {}> & WarehouseDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Warehouse.d.ts.map