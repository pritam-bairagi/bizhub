"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.unlockAccount = exports.employeeRegister = exports.changePassword = exports.updateUserProfile = exports.getUserProfile = exports.logoutUser = exports.refreshToken = exports.loginUser = exports.registerUser = exports.verifyRefreshToken = exports.generateTokens = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const index_js_1 = __importDefault(require("../config/index.js"));
const index_js_2 = require("../models/index.js");
const index_js_3 = require("../middleware/index.js");
const logger_js_1 = require("../utils/logger.js");
const generateTokens = (payload) => {
    const accessToken = jsonwebtoken_1.default.sign(payload, index_js_1.default.jwt.accessSecret, {
        expiresIn: index_js_1.default.jwt.accessExpiry,
    });
    const refreshToken = jsonwebtoken_1.default.sign(payload, index_js_1.default.jwt.refreshSecret, {
        expiresIn: index_js_1.default.jwt.refreshExpiry,
    });
    return { accessToken, refreshToken };
};
exports.generateTokens = generateTokens;
const verifyRefreshToken = (token) => {
    return jsonwebtoken_1.default.verify(token, index_js_1.default.jwt.refreshSecret);
};
exports.verifyRefreshToken = verifyRefreshToken;
const registerUser = async (data) => {
    const existingUser = await index_js_2.User.findOne({
        $or: [
            ...(data.email ? [{ email: data.email }] : []),
            ...(data.phone ? [{ phone: data.phone }] : []),
        ],
    });
    if (existingUser) {
        throw new index_js_3.AppError(existingUser.email === data.email
            ? 'Email already registered'
            : 'Phone already registered', 400);
    }
    const user = await index_js_2.User.create({
        email: data.email,
        phone: data.phone,
        password: data.password,
        profile: {
            firstName: data.firstName || '',
            lastName: data.lastName || '',
        },
        role: data.role || 'owner',
    });
    const payload = {
        userId: user._id.toString(),
        role: user.role,
    };
    const tokens = (0, exports.generateTokens)(payload);
    await index_js_2.User.findByIdAndUpdate(user._id, {
        $push: {
            sessions: {
                device: 'web',
                ip: '0.0.0.0',
                lastActive: new Date(),
            },
        },
    });
    logger_js_1.logger.info(`New user registered: ${user._id}`);
    return { user, tokens };
};
exports.registerUser = registerUser;
const loginUser = async (data) => {
    const query = data.email
        ? { email: data.email }
        : data.phone
            ? { phone: data.phone }
            : {};
    const user = await index_js_2.User.findOne(query);
    if (!user) {
        throw new index_js_3.AppError('Invalid credentials', 401);
    }
    // Check account status BEFORE password validation
    if (user.status === 'locked') {
        throw new index_js_3.AppError('Account locked due to multiple failed attempts. Please contact your administrator.', 403);
    }
    if (user.status === 'suspended') {
        throw new index_js_3.AppError('Account is suspended', 403);
    }
    const isValidPassword = await user.comparePassword(data.password);
    if (!isValidPassword) {
        // Count only failed login attempts (loginHistory entries without a session)
        const failedAttempts = user.failedLoginAttempts || 0;
        const newFailedCount = failedAttempts + 1;
        if (newFailedCount >= 5) {
            await index_js_2.User.findByIdAndUpdate(user._id, {
                status: 'locked',
                failedLoginAttempts: newFailedCount,
            });
            throw new index_js_3.AppError('Account locked due to multiple failed attempts. Please contact your administrator.', 403);
        }
        await index_js_2.User.findByIdAndUpdate(user._id, {
            $inc: { failedLoginAttempts: 1 },
        });
        const remaining = 5 - newFailedCount;
        throw new index_js_3.AppError(remaining > 0
            ? `Invalid credentials. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before account lock.`
            : 'Invalid credentials', 401);
    }
    // Check business status if user is associated with a business
    if (user.businessId && user.role !== 'super_admin') {
        const business = await index_js_2.Business.findById(user.businessId);
        if (business) {
            if (business.status === 'pending') {
                throw new index_js_3.AppError('Your business is pending admin verification. Please wait for approval.', 403);
            }
            if (business.status === 'suspended') {
                throw new index_js_3.AppError('Your business has been suspended by an admin.', 403);
            }
            if (business.status === 'rejected') {
                throw new index_js_3.AppError('Your business registration was rejected.', 403);
            }
        }
    }
    // Successful login — reset failed attempts and create session
    const payload = {
        userId: user._id.toString(),
        role: user.role,
        businessId: user.businessId?.toString(),
        branchId: user.branchId?.toString(),
    };
    const tokens = (0, exports.generateTokens)(payload);
    await index_js_2.User.findByIdAndUpdate(user._id, {
        $set: { failedLoginAttempts: 0 },
        $push: {
            sessions: {
                device: data.device || 'web',
                ip: data.ip || '0.0.0.0',
                lastActive: new Date(),
            },
        },
    });
    logger_js_1.logger.info(`User logged in: ${user._id}`);
    return { user, tokens };
};
exports.loginUser = loginUser;
const refreshToken = async (refreshToken) => {
    try {
        const decoded = (0, exports.verifyRefreshToken)(refreshToken);
        const user = await index_js_2.User.findById(decoded.userId);
        if (!user) {
            throw new index_js_3.AppError('User not found', 404);
        }
        const payload = {
            userId: user._id.toString(),
            role: user.role,
            businessId: user.businessId?.toString(),
            branchId: user.branchId?.toString(),
        };
        const tokens = (0, exports.generateTokens)(payload);
        return { tokens };
    }
    catch (error) {
        throw new index_js_3.AppError('Invalid refresh token', 401);
    }
};
exports.refreshToken = refreshToken;
const logoutUser = async (userId) => {
    await index_js_2.User.findByIdAndUpdate(userId, {
        $pull: {
            sessions: { lastActive: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
        },
    });
    logger_js_1.logger.info(`User logged out: ${userId}`);
};
exports.logoutUser = logoutUser;
const getUserProfile = async (userId) => {
    const user = await index_js_2.User.findById(userId).select('-password');
    if (!user) {
        throw new index_js_3.AppError('User not found', 404);
    }
    return user;
};
exports.getUserProfile = getUserProfile;
const updateUserProfile = async (userId, data) => {
    const user = await index_js_2.User.findByIdAndUpdate(userId, {
        $set: {
            'profile.firstName': data.firstName,
            'profile.lastName': data.lastName,
            'profile.avatar': data.avatar,
            'profile.address': data.address,
        },
    }, { new: true }).select('-password');
    if (!user) {
        throw new index_js_3.AppError('User not found', 404);
    }
    return user;
};
exports.updateUserProfile = updateUserProfile;
const changePassword = async (userId, oldPassword, newPassword) => {
    const user = await index_js_2.User.findById(userId);
    if (!user) {
        throw new index_js_3.AppError('User not found', 404);
    }
    const isValid = await user.comparePassword(oldPassword);
    if (!isValid) {
        throw new index_js_3.AppError('Current password is incorrect', 400);
    }
    await index_js_2.User.findByIdAndUpdate(userId, { password: newPassword });
    logger_js_1.logger.info(`Password changed for user: ${userId}`);
    return { message: 'Password changed successfully' };
};
exports.changePassword = changePassword;
const employeeRegister = async (data) => {
    const query = data.email ? { email: data.email } : data.phone ? { phone: data.phone } : null;
    if (!query)
        throw new index_js_3.AppError('Email or phone is required', 400);
    const employee = await index_js_2.Employee.findOne(query);
    if (!employee)
        throw new index_js_3.AppError('You are not registered as an employee by any business owner.', 404);
    if (employee.userId)
        throw new index_js_3.AppError('You have already registered an account.', 400);
    const existingUser = await index_js_2.User.findOne(query);
    if (existingUser)
        throw new index_js_3.AppError('User already exists.', 400);
    // Default role if designation is not one of the enum values
    const validRoles = ['manager', 'accountant', 'cashier', 'delivery', 'salesman', 'vendor'];
    const assignedRole = employee.designation && validRoles.includes(employee.designation.toLowerCase())
        ? employee.designation.toLowerCase()
        : 'salesman';
    // Assign default permissions based on role
    let defaultPermissions = [];
    switch (assignedRole) {
        case 'manager':
            defaultPermissions = ['manage_dashboard', 'manage_pos', 'manage_orders', 'manage_inventory', 'manage_customers', 'manage_employees', 'manage_branches', 'manage_accounting'];
            break;
        case 'cashier':
            defaultPermissions = ['manage_pos', 'manage_orders', 'manage_customers'];
            break;
        case 'accountant':
            defaultPermissions = ['manage_accounting', 'manage_orders'];
            break;
        case 'salesman':
            defaultPermissions = ['manage_pos', 'manage_customers', 'manage_orders'];
            break;
        case 'delivery':
            defaultPermissions = ['manage_orders'];
            break;
        default:
            defaultPermissions = ['manage_pos'];
    }
    const user = await index_js_2.User.create({
        email: employee.email,
        phone: employee.phone,
        password: data.password,
        profile: {
            firstName: employee.name,
            lastName: employee.surname || '',
        },
        role: assignedRole,
        permissions: defaultPermissions,
        businessId: employee.businessId,
    });
    employee.userId = user._id;
    await employee.save();
    const payload = {
        userId: user._id.toString(),
        role: user.role,
        businessId: user.businessId?.toString(),
    };
    const tokens = (0, exports.generateTokens)(payload);
    return { user, tokens };
};
exports.employeeRegister = employeeRegister;
const unlockAccount = async (data) => {
    if (!data.userId && !data.email && !data.phone) {
        throw new index_js_3.AppError('userId, email, or phone is required', 400);
    }
    const query = data.userId
        ? { _id: data.userId }
        : data.email
            ? { email: data.email }
            : { phone: data.phone };
    const user = await index_js_2.User.findOne(query);
    if (!user)
        throw new index_js_3.AppError('User not found', 404);
    await index_js_2.User.findByIdAndUpdate(user._id, {
        $set: { status: 'active', failedLoginAttempts: 0 },
    });
    logger_js_1.logger.info(`Account unlocked for user: ${user._id}`);
    return { message: 'Account unlocked successfully' };
};
exports.unlockAccount = unlockAccount;
//# sourceMappingURL=authService.js.map