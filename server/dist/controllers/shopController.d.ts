import { Response } from 'express';
import type { AuthRequest } from '../types/index.js';
export declare const getProducts: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getCategories: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getCart: (req: AuthRequest, res: Response) => Promise<void>;
export declare const addToCart: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateCartItem: (req: AuthRequest, res: Response) => Promise<void>;
export declare const removeCartItem: (req: AuthRequest, res: Response) => Promise<void>;
export declare const checkout: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getOrders: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getOrderById: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=shopController.d.ts.map