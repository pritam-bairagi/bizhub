import type { ITokens, IPayload } from '../types/index.js';
export declare const generateTokens: (payload: IPayload) => ITokens;
export declare const verifyRefreshToken: (token: string) => IPayload;
export declare const registerUser: (data: {
    email?: string;
    phone?: string;
    password: string;
    firstName?: string;
    lastName?: string;
    role?: string;
}) => Promise<{
    user: import("mongoose").Document<unknown, {}, import("../models/User.js").UserDocument, {}, {}> & import("../models/User.js").UserDocument & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    };
    tokens: ITokens;
}>;
export declare const loginUser: (data: {
    email?: string;
    phone?: string;
    password: string;
    device?: string;
    ip?: string;
}) => Promise<{
    user: import("mongoose").Document<unknown, {}, import("../models/User.js").UserDocument, {}, {}> & import("../models/User.js").UserDocument & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    };
    tokens: ITokens;
}>;
export declare const refreshToken: (refreshToken: string) => Promise<{
    tokens: ITokens;
}>;
export declare const logoutUser: (userId: string) => Promise<void>;
export declare const getUserProfile: (userId: string) => Promise<import("mongoose").Document<unknown, {}, import("../models/User.js").UserDocument, {}, {}> & import("../models/User.js").UserDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const updateUserProfile: (userId: string, data: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
    address?: string;
}) => Promise<import("mongoose").Document<unknown, {}, import("../models/User.js").UserDocument, {}, {}> & import("../models/User.js").UserDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const changePassword: (userId: string, oldPassword: string, newPassword: string) => Promise<{
    message: string;
}>;
export declare const employeeRegister: (data: {
    email?: string;
    phone?: string;
    password: string;
}) => Promise<{
    user: import("mongoose").Document<unknown, {}, import("../models/User.js").UserDocument, {}, {}> & import("../models/User.js").UserDocument & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    };
    tokens: ITokens;
}>;
export declare const unlockAccount: (data: {
    userId?: string;
    email?: string;
    phone?: string;
}) => Promise<{
    message: string;
}>;
//# sourceMappingURL=authService.d.ts.map