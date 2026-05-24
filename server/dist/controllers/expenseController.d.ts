import { Response } from 'express';
import type { AuthRequest } from '../types/index.js';
export declare const createExpense: (import("express-validator").ValidationChain | ((req: AuthRequest, res: Response) => Promise<void>))[];
export declare const getExpenses: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteExpense: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=expenseController.d.ts.map