import { Response } from 'express';
import type { AuthRequest } from '../types/index.js';
export declare const getAccounts: (req: AuthRequest, res: Response) => Promise<void>;
export declare const createAccount: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getTransactions: (req: AuthRequest, res: Response) => Promise<void>;
export declare const createTransaction: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getBalanceSheet: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getProfitLoss: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getCashFlow: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=accountingController.d.ts.map