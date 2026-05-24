import { Response } from 'express';
import type { AuthRequest } from '../types/index.js';
export declare const createProduct: (import("express-validator").ValidationChain | ((req: AuthRequest, res: Response) => Promise<void>))[];
export declare const getProducts: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getProduct: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateProduct: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteProduct: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getProductStock: (req: AuthRequest, res: Response) => Promise<void>;
export declare const adjustStock: (req: AuthRequest, res: Response) => Promise<void>;
export declare const createCategory: (import("express-validator").ValidationChain | ((req: AuthRequest, res: Response) => Promise<void>))[];
export declare const getCategories: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getCategoryTree: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllCategories: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getInventoryStats: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=productController.d.ts.map