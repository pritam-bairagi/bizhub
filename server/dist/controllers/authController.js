"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.unlockAccount = exports.changePassword = exports.updateProfile = exports.getProfile = exports.logout = exports.refreshToken = exports.login = exports.employeeRegister = exports.register = void 0;
const express_validator_1 = require("express-validator");
const authService = __importStar(require("../services/authService.js"));
const businessService_js_1 = require("../services/businessService.js");
exports.register = [
    (0, express_validator_1.body)('email').optional().isEmail().withMessage('Invalid email'),
    (0, express_validator_1.body)('phone').optional().isString().withMessage('Invalid phone number'),
    (0, express_validator_1.body)('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    (0, express_validator_1.body)('firstName').optional().isString(),
    (0, express_validator_1.body)('lastName').optional().isString(),
    async (req, res) => {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                res.status(400).json({ success: false, errors: errors.array() });
                return;
            }
            const { email, phone, password, firstName, lastName } = req.body;
            const result = await authService.registerUser({
                email,
                phone,
                password,
                firstName,
                lastName,
            });
            res.status(201).json({
                success: true,
                message: 'Registration successful',
                data: result,
            });
        }
        catch (error) {
            const err = error;
            res.status(err.statusCode || 500).json({
                success: false,
                message: err.message || 'Registration failed',
            });
        }
    },
];
exports.employeeRegister = [
    (0, express_validator_1.body)('email').optional().isEmail().withMessage('Invalid email'),
    (0, express_validator_1.body)('phone').optional().isString().withMessage('Invalid phone number'),
    (0, express_validator_1.body)('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    async (req, res) => {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                res.status(400).json({ success: false, errors: errors.array() });
                return;
            }
            const { email, phone, password } = req.body;
            const result = await authService.employeeRegister({
                email,
                phone,
                password,
            });
            res.status(201).json({
                success: true,
                message: 'Employee registration successful',
                data: result,
            });
        }
        catch (error) {
            const err = error;
            res.status(err.statusCode || 500).json({
                success: false,
                message: err.message || 'Registration failed',
            });
        }
    },
];
exports.login = [
    (0, express_validator_1.body)('email').optional().isEmail(),
    (0, express_validator_1.body)('phone').optional().isString(),
    (0, express_validator_1.body)('password').notEmpty(),
    async (req, res) => {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                res.status(400).json({ success: false, errors: errors.array() });
                return;
            }
            const { email, phone, password } = req.body;
            const device = req.headers['user-agent'] || 'unknown';
            const ip = req.ip || '0.0.0.0';
            const result = await authService.loginUser({
                email,
                phone,
                password,
                device,
                ip,
            });
            res.json({
                success: true,
                message: 'Login successful',
                data: result,
            });
        }
        catch (error) {
            const err = error;
            res.status(err.statusCode || 500).json({
                success: false,
                message: err.message || 'Login failed',
            });
        }
    },
];
const refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            res.status(400).json({ success: false, message: 'Refresh token required' });
            return;
        }
        const result = await authService.refreshToken(refreshToken);
        res.json({
            success: true,
            message: 'Token refreshed',
            data: result,
        });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Token refresh failed',
        });
    }
};
exports.refreshToken = refreshToken;
const logout = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        await authService.logoutUser(req.user._id.toString());
        res.json({ success: true, message: 'Logged out successfully' });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Logout failed',
        });
    }
};
exports.logout = logout;
const getProfile = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        if (req.user.businessId) {
            await (0, businessService_js_1.syncDefaults)(req.user.businessId.toString());
        }
        const user = await authService.getUserProfile(req.user._id.toString());
        res.json({
            success: true,
            data: user,
        });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to get profile',
        });
    }
};
exports.getProfile = getProfile;
const updateProfile = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        const { firstName, lastName, avatar, address } = req.body;
        const user = await authService.updateUserProfile(req.user._id.toString(), {
            firstName,
            lastName,
            avatar,
            address,
        });
        res.json({
            success: true,
            message: 'Profile updated',
            data: user,
        });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to update profile',
        });
    }
};
exports.updateProfile = updateProfile;
const changePassword = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        const { oldPassword, newPassword } = req.body;
        const result = await authService.changePassword(req.user._id.toString(), oldPassword, newPassword);
        res.json({
            success: true,
            message: result.message,
        });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to change password',
        });
    }
};
exports.changePassword = changePassword;
const unlockAccount = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        const allowedRoles = ['super_admin', 'owner', 'manager'];
        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({ success: false, message: 'Not authorized to unlock accounts' });
            return;
        }
        const { userId, email, phone } = req.body;
        const result = await authService.unlockAccount({ userId, email, phone });
        res.json({
            success: true,
            message: result.message,
        });
    }
    catch (error) {
        const err = error;
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to unlock account',
        });
    }
};
exports.unlockAccount = unlockAccount;
//# sourceMappingURL=authController.js.map