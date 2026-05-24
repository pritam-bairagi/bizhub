import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types/index.js';
export declare const authenticate: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const authorize: (...roles: string[]) => (req: AuthRequest, res: Response, next: NextFunction) => void;
export declare const checkPermission: (permission: string) => (req: AuthRequest, res: Response, next: NextFunction) => void;
export declare const getDefaultPermissionsForRole: (role: string) => string[];
//# sourceMappingURL=auth.d.ts.map