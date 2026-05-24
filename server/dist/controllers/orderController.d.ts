import { Response } from 'express';
import type { AuthRequest } from '../types/index.js';
export declare const createOrder: (import("express-validator").ValidationChain | ((req: AuthRequest, res: Response) => Promise<void>))[];
export declare const getOrders: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getOrder: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateOrderStatus: (req: AuthRequest, res: Response) => Promise<void>;
export declare const processPayment: (import("express-validator").ValidationChain | ((req: AuthRequest, res: Response) => Promise<void>))[];
export declare const createReturn: (import("express-validator").ValidationChain | ((req: AuthRequest, res: Response) => Promise<void>))[];
export declare const getDailySales: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getSalesReport: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=orderController.d.ts.map