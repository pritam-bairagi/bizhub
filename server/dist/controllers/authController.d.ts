import { Request, Response } from 'express';
import type { AuthRequest } from '../types/index.js';
export declare const register: (import("express-validator").ValidationChain | ((req: Request, res: Response) => Promise<void>))[];
export declare const employeeRegister: (import("express-validator").ValidationChain | ((req: Request, res: Response) => Promise<void>))[];
export declare const login: (import("express-validator").ValidationChain | ((req: Request, res: Response) => Promise<void>))[];
export declare const refreshToken: (req: Request, res: Response) => Promise<void>;
export declare const logout: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getProfile: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateProfile: (req: AuthRequest, res: Response) => Promise<void>;
export declare const changePassword: (req: AuthRequest, res: Response) => Promise<void>;
export declare const unlockAccount: (req: AuthRequest, res: Response) => Promise<void>;
export declare const forgotPassword: (req: Request, res: Response) => Promise<void>;
export declare const resetPassword: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=authController.d.ts.map