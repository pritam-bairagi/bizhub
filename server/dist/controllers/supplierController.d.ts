import { Response } from 'express';
import type { AuthRequest } from '../types/index.js';
export declare const getSuppliers: (req: AuthRequest, res: Response) => Promise<void>;
export declare const createSupplier: (import("express-validator").ValidationChain | ((req: AuthRequest, res: Response) => Promise<void>))[];
export declare const updateSupplier: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteSupplier: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=supplierController.d.ts.map