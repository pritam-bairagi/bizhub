import { Response } from 'express';
import type { AuthRequest } from '../types/index.js';
export declare const getEmployees: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getEmployeeById: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createEmployee: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateEmployee: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateEmployeePermissions: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteEmployee: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getAttendance: (req: AuthRequest, res: Response) => Promise<void>;
export declare const recordAttendance: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getPayroll: (req: AuthRequest, res: Response) => Promise<void>;
export declare const generatePayroll: (req: AuthRequest, res: Response) => Promise<void>;
export declare const paySalary: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=hrmController.d.ts.map