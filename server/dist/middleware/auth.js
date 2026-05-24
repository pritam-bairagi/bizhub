"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDefaultPermissionsForRole = exports.checkPermission = exports.authorize = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const index_js_1 = __importDefault(require("../config/index.js"));
const index_js_2 = require("../models/index.js");
const logger_js_1 = require("../utils/logger.js");
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.',
            });
            return;
        }
        const token = authHeader.split(' ')[1];
        const decoded = jsonwebtoken_1.default.verify(token, index_js_1.default.jwt.accessSecret);
        const user = await index_js_2.User.findById(decoded.userId)
            .select('-password')
            .populate('customRoleId');
        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Invalid token. User not found.',
            });
            return;
        }
        if (user.status === 'suspended' || user.status === 'locked') {
            res.status(403).json({
                success: false,
                message: 'Account is suspended or locked.',
            });
            return;
        }
        // Merge custom role permissions if exists
        const userAny = user;
        if (userAny.customRoleId && userAny.customRoleId.permissions) {
            const rolePermissions = userAny.customRoleId.permissions;
            user.permissions = Array.from(new Set([...(user.permissions || []), ...rolePermissions]));
        }
        // Auto-heal missing branchId for business-associated users (e.g. registered employees)
        if (user.businessId && !user.branchId && user.role !== 'super_admin') {
            const { Branch } = await import('../models/Branch.js');
            const firstBranch = await Branch.findOne({ businessId: user.businessId }).sort({ createdAt: 1 });
            if (firstBranch) {
                user.branchId = firstBranch._id;
                await index_js_2.User.findByIdAndUpdate(user._id, { $set: { branchId: firstBranch._id } });
                logger_js_1.logger.info(`Self-healed branch association: user ${user._id} assigned to branch ${firstBranch._id}`);
            }
        }
        // Only add role defaults when user has NO explicitly stored permissions.
        // This ensures owner-granted permissions are respected and not overridden.
        if (!user.permissions || user.permissions.length === 0) {
            user.permissions = (0, exports.getDefaultPermissionsForRole)(user.role);
        }
        req.user = user;
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            res.status(401).json({
                success: false,
                message: 'Token expired.',
            });
            return;
        }
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            res.status(401).json({
                success: false,
                message: 'Invalid token.',
            });
            return;
        }
        logger_js_1.logger.error('Auth middleware error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};
exports.authenticate = authenticate;
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated.',
            });
            return;
        }
        // super_admin, owner, and manager always bypass checks and have full access
        const normalizedUserRole = (req.user.role || '').trim().toLowerCase();
        if (normalizedUserRole === 'super_admin' ||
            normalizedUserRole === 'owner' ||
            normalizedUserRole === 'manager') {
            next();
            return;
        }
        logger_js_1.logger.info(`Authorizing role: ${req.user.role} against required: ${roles.join(', ')}`);
        // 1. Check if role is directly permitted
        const normalizedRoles = roles.map(r => r.trim().toLowerCase());
        if (normalizedRoles.includes(normalizedUserRole)) {
            next();
            return;
        }
        // 2. Otherwise, check if they have matching direct permissions for this path
        const path = req.originalUrl || req.baseUrl + req.path;
        let requiredPermissions = [];
        if (path.includes('/products') || path.includes('/purchases') || path.includes('/suppliers')) {
            requiredPermissions.push('manage_inventory');
        }
        if (path.includes('/orders')) {
            requiredPermissions.push('manage_orders');
            requiredPermissions.push('manage_pos');
        }
        if (path.includes('/crm')) {
            requiredPermissions.push('manage_customers');
            requiredPermissions.push('manage_pos');
        }
        if (path.includes('/hrm') || path.includes('/roles')) {
            requiredPermissions.push('manage_employees');
        }
        if (path.includes('/accounting')) {
            requiredPermissions.push('manage_accounting');
        }
        if (path.includes('/analytics')) {
            requiredPermissions.push('manage_dashboard');
            requiredPermissions.push('view_reports');
        }
        if (path.includes('/business/settings')) {
            requiredPermissions.push('manage_settings');
        }
        if (path.includes('/business/branches') || path.includes('/business/warehouses')) {
            requiredPermissions.push('manage_branches');
        }
        if (path.includes('/business/shares')) {
            requiredPermissions.push('manage_settings');
        }
        const userPermissions = req.user.permissions || [];
        logger_js_1.logger.info(`[Auth Debug] Path: "${path}", Role: "${req.user.role}", UserPerms: ${JSON.stringify(userPermissions)}, RequiredPerms: ${JSON.stringify(requiredPermissions)}`);
        const hasPermission = requiredPermissions.some((perm) => userPermissions.includes(perm) || userPermissions.includes('*'));
        if (hasPermission) {
            next();
            return;
        }
        logger_js_1.logger.warn(`Access denied for role: ${req.user.role}. Required roles: ${roles.join(', ')} or permissions: ${requiredPermissions.join(', ')}`);
        res.status(403).json({
            success: false,
            message: 'Access denied. Insufficient permissions.',
        });
    };
};
exports.authorize = authorize;
const checkPermission = (permission) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated.' });
            return;
        }
        const role = (req.user.role || '').trim().toLowerCase();
        // Admin roles always bypass permission checks
        if (role === 'super_admin' || role === 'owner' || role === 'manager') {
            next();
            return;
        }
        const userPermissions = req.user.permissions || [];
        // 1. Check explicitly stored/granted permissions
        if (userPermissions.includes(permission) || userPermissions.includes('*')) {
            next();
            return;
        }
        // 2. Fallback: check if their role would grant this permission by default
        //    This covers old accounts created before default permissions were stored.
        const roleDefaults = (0, exports.getDefaultPermissionsForRole)(role);
        if (roleDefaults.includes(permission) || roleDefaults.includes('*')) {
            next();
            return;
        }
        res.status(403).json({ success: false, message: 'Permission denied.' });
    };
};
exports.checkPermission = checkPermission;
const getDefaultPermissionsForRole = (role) => {
    const normalizedRole = (role || '').trim().toLowerCase();
    switch (normalizedRole) {
        case 'owner':
        case 'super_admin':
            return ['*'];
        case 'manager':
            return ['manage_dashboard', 'manage_pos', 'manage_orders', 'manage_inventory', 'manage_customers', 'manage_employees', 'manage_branches', 'manage_accounting'];
        case 'cashier':
            return ['manage_pos', 'manage_orders', 'manage_customers'];
        case 'accountant':
            return ['manage_accounting', 'manage_orders'];
        case 'salesman':
            return ['manage_pos', 'manage_customers', 'manage_orders'];
        case 'delivery':
            return ['manage_orders'];
        default:
            return ['manage_pos'];
    }
};
exports.getDefaultPermissionsForRole = getDefaultPermissionsForRole;
//# sourceMappingURL=auth.js.map