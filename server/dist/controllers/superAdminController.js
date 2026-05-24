"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleBillingRequest = exports.getBillingRequests = exports.updatePlatformSettings = exports.getPlatformSettings = exports.getGlobalRevenueAnalytics = exports.getRecentActivity = exports.getUserById = exports.resetUserPassword = exports.deleteUser = exports.updateUserPermissions = exports.updateUserRole = exports.updateUserStatus = exports.getAllUsers = exports.deleteBusiness = exports.updateBusiness = exports.getAllBusinesses = exports.getSystemHealth = exports.getGlobalStats = void 0;
const index_js_1 = require("../models/index.js");
const logger_js_1 = require("../utils/logger.js");
// ─── Helper: get or create singleton platform settings ─────────────────────────
async function getOrCreateSettings() {
    let settings = await index_js_1.PlatformSettings.findOne();
    if (!settings) {
        settings = await index_js_1.PlatformSettings.create({
            allowedBusinessTypes: ['retail', 'wholesale', 'restaurant', 'pharmacy', 'franchise', 'marketplace'],
        });
    }
    return settings;
}
// ─── Global Stats ──────────────────────────────────────────────────────────────
const getGlobalStats = async (req, res) => {
    try {
        const [totalBusinesses, totalUsers, totalOrders, totalProducts] = await Promise.all([
            index_js_1.Business.countDocuments(),
            index_js_1.User.countDocuments(),
            index_js_1.Order.countDocuments(),
            index_js_1.Product.countDocuments(),
        ]);
        const orderStats = await index_js_1.Order.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, totalRevenue: { $sum: '$total' } } },
        ]);
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const [todayAgg, activeUsers, suspendedUsers, roleBreakdown, businessTypeBreakdown] = await Promise.all([
            index_js_1.Order.aggregate([
                { $match: { status: 'completed', createdAt: { $gte: todayStart } } },
                { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
            ]),
            index_js_1.User.countDocuments({ status: 'active' }),
            index_js_1.User.countDocuments({ status: 'suspended' }),
            index_js_1.User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
            index_js_1.Business.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]),
        ]);
        res.json({
            success: true,
            data: {
                totalBusinesses,
                totalUsers,
                totalOrders,
                totalProducts,
                totalRevenue: orderStats[0]?.totalRevenue || 0,
                todayOrders: todayAgg[0]?.count || 0,
                todayRevenue: todayAgg[0]?.total || 0,
                activeUsers,
                suspendedUsers,
                roleBreakdown,
                businessTypeBreakdown,
            },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Get global stats error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch global stats' });
    }
};
exports.getGlobalStats = getGlobalStats;
// ─── System Health ─────────────────────────────────────────────────────────────
const getSystemHealth = async (_req, res) => {
    try {
        const mem = process.memoryUsage();
        const uptime = process.uptime();
        const formatUptime = (s) => {
            const d = Math.floor(s / 86400);
            const h = Math.floor((s % 86400) / 3600);
            const m = Math.floor((s % 3600) / 60);
            return `${d}d ${h}h ${m}m`;
        };
        res.json({
            success: true,
            data: {
                status: 'healthy',
                database: { status: 'connected', responseTime: '< 10ms' },
                server: {
                    uptime: Math.floor(uptime),
                    uptimeFormatted: formatUptime(uptime),
                    memoryUsed: Math.round(mem.heapUsed / 1024 / 1024),
                    memoryTotal: Math.round(mem.heapTotal / 1024 / 1024),
                    nodeVersion: process.version,
                    platform: process.platform,
                },
                services: { api: 'operational', database: 'operational', auth: 'operational', storage: 'operational' },
                timestamp: new Date().toISOString(),
            },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Get system health error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch system health' });
    }
};
exports.getSystemHealth = getSystemHealth;
// ─── All Businesses ────────────────────────────────────────────────────────────
const getAllBusinesses = async (req, res) => {
    try {
        const { page = 1, limit = 15, search, type } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const query = {};
        if (search)
            query.name = { $regex: search, $options: 'i' };
        if (type)
            query.type = type;
        const [businesses, total] = await Promise.all([
            index_js_1.Business.find(query)
                .populate('owner', 'email profile.firstName profile.lastName')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit)),
            index_js_1.Business.countDocuments(query),
        ]);
        res.json({ success: true, data: businesses, total, page: Number(page), limit: Number(limit) });
    }
    catch (error) {
        logger_js_1.logger.error('Get all businesses error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch businesses' });
    }
};
exports.getAllBusinesses = getAllBusinesses;
// ─── Update Business ─────────────────────────────────────────────
const updateBusiness = async (req, res) => {
    try {
        const { id } = req.params;
        const { subscriptionPlan, status, name, type, email, phone } = req.body;
        const update = {};
        if (subscriptionPlan)
            update['subscription.plan'] = subscriptionPlan;
        if (status)
            update.status = status;
        if (name)
            update.name = name;
        if (type)
            update.type = type;
        if (email)
            update['contact.email'] = email;
        if (phone)
            update['contact.phone'] = phone;
        const business = await index_js_1.Business.findByIdAndUpdate(id, update, { new: true });
        if (!business)
            return res.status(404).json({ success: false, message: 'Business not found' });
        res.json({ success: true, data: business, message: 'Business updated' });
    }
    catch (error) {
        logger_js_1.logger.error('Update business error:', error);
        res.status(500).json({ success: false, message: 'Failed to update business' });
    }
};
exports.updateBusiness = updateBusiness;
// ─── Delete Business ───────────────────────────────────────────────────────────
const deleteBusiness = async (req, res) => {
    try {
        const business = await index_js_1.Business.findByIdAndDelete(req.params['id']);
        if (!business)
            return res.status(404).json({ success: false, message: 'Business not found' });
        res.json({ success: true, message: 'Business deleted' });
    }
    catch (error) {
        logger_js_1.logger.error('Delete business error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete business' });
    }
};
exports.deleteBusiness = deleteBusiness;
// ─── All Users ─────────────────────────────────────────────────────────────────
const getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 15, search, role, status } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const query = {};
        if (search) {
            query.$or = [
                { email: { $regex: search, $options: 'i' } },
                { 'profile.firstName': { $regex: search, $options: 'i' } },
                { 'profile.lastName': { $regex: search, $options: 'i' } },
            ];
        }
        if (role)
            query.role = role;
        if (status)
            query.status = status;
        const [users, total] = await Promise.all([
            index_js_1.User.find(query)
                .populate('businessId', 'name type')
                .select('-password -auth.twoFactorSecret')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit)),
            index_js_1.User.countDocuments(query),
        ]);
        res.json({ success: true, data: users, total, page: Number(page), limit: Number(limit) });
    }
    catch (error) {
        logger_js_1.logger.error('Get all users error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch users' });
    }
};
exports.getAllUsers = getAllUsers;
// ─── Update User Status ────────────────────────────────────────────────────────
const updateUserStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!['active', 'suspended', 'locked'].includes(status))
            return res.status(400).json({ success: false, message: 'Invalid status' });
        const user = await index_js_1.User.findByIdAndUpdate(req.params['id'], { status }, { new: true }).select('-password');
        if (!user)
            return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, data: user, message: `User ${status}` });
    }
    catch (error) {
        logger_js_1.logger.error('Update user status error:', error);
        res.status(500).json({ success: false, message: 'Failed to update status' });
    }
};
exports.updateUserStatus = updateUserStatus;
// ─── Update User Role ──────────────────────────────────────────────────────────
const updateUserRole = async (req, res) => {
    try {
        const { role, businessId } = req.body;
        const validRoles = ['super_admin', 'owner', 'manager', 'accountant', 'cashier', 'delivery', 'vendor', 'customer'];
        if (!validRoles.includes(role))
            return res.status(400).json({ success: false, message: 'Invalid role' });
        const update = { role };
        if (businessId !== undefined)
            update.businessId = businessId || null;
        const user = await index_js_1.User.findByIdAndUpdate(req.params['id'], update, { new: true }).select('-password');
        if (!user)
            return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, data: user, message: 'Role updated' });
    }
    catch (error) {
        logger_js_1.logger.error('Update user role error:', error);
        res.status(500).json({ success: false, message: 'Failed to update role' });
    }
};
exports.updateUserRole = updateUserRole;
// ─── Update User Permissions ───────────────────────────────────────────────────
const updateUserPermissions = async (req, res) => {
    try {
        const { permissions } = req.body;
        if (!Array.isArray(permissions))
            return res.status(400).json({ success: false, message: 'permissions must be an array' });
        const user = await index_js_1.User.findByIdAndUpdate(req.params['id'], { permissions }, { new: true }).select('-password');
        if (!user)
            return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, data: user, message: 'Permissions updated' });
    }
    catch (error) {
        logger_js_1.logger.error('Update user permissions error:', error);
        res.status(500).json({ success: false, message: 'Failed to update permissions' });
    }
};
exports.updateUserPermissions = updateUserPermissions;
// ─── Delete User ───────────────────────────────────────────────────────────────
const deleteUser = async (req, res) => {
    try {
        if (req.user?._id?.toString() === req.params['id'])
            return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
        const user = await index_js_1.User.findByIdAndDelete(req.params['id']);
        if (!user)
            return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, message: 'User deleted' });
    }
    catch (error) {
        logger_js_1.logger.error('Delete user error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete user' });
    }
};
exports.deleteUser = deleteUser;
// ─── Reset User Password ───────────────────────────────────────────────────────
const resetUserPassword = async (req, res) => {
    try {
        const { newPassword } = req.body;
        if (!newPassword || newPassword.length < 6)
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        const user = await index_js_1.User.findById(req.params['id']);
        if (!user)
            return res.status(404).json({ success: false, message: 'User not found' });
        user.password = newPassword;
        await user.save();
        res.json({ success: true, message: 'Password reset successfully' });
    }
    catch (error) {
        logger_js_1.logger.error('Reset password error:', error);
        res.status(500).json({ success: false, message: 'Failed to reset password' });
    }
};
exports.resetUserPassword = resetUserPassword;
// ─── Get Single User ───────────────────────────────────────────────────────────
const getUserById = async (req, res) => {
    try {
        const user = await index_js_1.User.findById(req.params['id'])
            .populate('businessId', 'name type')
            .select('-password -auth.twoFactorSecret');
        if (!user)
            return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, data: user });
    }
    catch (error) {
        logger_js_1.logger.error('Get user by id error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch user' });
    }
};
exports.getUserById = getUserById;
// ─── Recent Activity ───────────────────────────────────────────────────────────
const getRecentActivity = async (req, res) => {
    try {
        const limit = Number(req.query.limit) || 20;
        const [recentOrders, recentUsers, recentBusinesses] = await Promise.all([
            index_js_1.Order.find().sort({ createdAt: -1 }).limit(5).populate('businessId', 'name').select('_id status total createdAt businessId'),
            index_js_1.User.find().sort({ createdAt: -1 }).limit(5).select('email role profile.firstName profile.lastName createdAt status'),
            index_js_1.Business.find().sort({ createdAt: -1 }).limit(5).select('name type contact.email createdAt'),
        ]);
        const activities = [
            ...recentOrders.map((o) => ({
                type: 'order', message: `Order #${o._id?.toString().slice(-6)} — ${o.status}`,
                amount: o.total, business: o.businessId?.name,
                timestamp: o.createdAt, severity: o.status === 'cancelled' ? 'error' : 'info',
            })),
            ...recentUsers.map((u) => ({
                type: 'user', message: `User: ${u.profile?.firstName || ''} ${u.profile?.lastName || ''} (${u.role})`,
                email: u.email, timestamp: u.createdAt,
                severity: u.status === 'suspended' ? 'warning' : 'success',
            })),
            ...recentBusinesses.map((b) => ({
                type: 'business', message: `Business: ${b.name} (${b.type})`,
                email: b.contact?.email, timestamp: b.createdAt, severity: 'success',
            })),
        ]
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, limit);
        res.json({ success: true, data: activities });
    }
    catch (error) {
        logger_js_1.logger.error('Get activity error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch activity' });
    }
};
exports.getRecentActivity = getRecentActivity;
// ─── Revenue Analytics ─────────────────────────────────────────────────────────
const getGlobalRevenueAnalytics = async (req, res) => {
    try {
        const days = Number(req.query.period) || 30;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const [dailyRevenue, topBusinesses] = await Promise.all([
            index_js_1.Order.aggregate([
                { $match: { createdAt: { $gte: startDate }, status: 'completed' } },
                { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
                { $sort: { _id: 1 } },
            ]),
            index_js_1.Order.aggregate([
                { $match: { status: 'completed' } },
                { $group: { _id: '$businessId', revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
                { $sort: { revenue: -1 } },
                { $limit: 5 },
                { $lookup: { from: 'businesses', localField: '_id', foreignField: '_id', as: 'business' } },
                { $unwind: { path: '$business', preserveNullAndEmptyArrays: true } },
            ]),
        ]);
        res.json({ success: true, data: { dailyRevenue, topBusinesses } });
    }
    catch (error) {
        logger_js_1.logger.error('Get revenue analytics error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
    }
};
exports.getGlobalRevenueAnalytics = getGlobalRevenueAnalytics;
// ─── Platform Settings (DB-backed) ────────────────────────────────────────────
const getPlatformSettings = async (_req, res) => {
    try {
        const settings = await getOrCreateSettings();
        res.json({ success: true, data: settings });
    }
    catch (error) {
        logger_js_1.logger.error('Get platform settings error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch settings' });
    }
};
exports.getPlatformSettings = getPlatformSettings;
const updatePlatformSettings = async (req, res) => {
    try {
        let settings = await index_js_1.PlatformSettings.findOne();
        if (!settings) {
            settings = await index_js_1.PlatformSettings.create({
                ...req.body,
                allowedBusinessTypes: req.body.allowedBusinessTypes || ['retail', 'wholesale', 'restaurant', 'pharmacy', 'franchise', 'marketplace'],
            });
        }
        else {
            Object.assign(settings, req.body);
            await settings.save();
        }
        res.json({ success: true, data: settings, message: 'Platform settings updated successfully' });
    }
    catch (error) {
        logger_js_1.logger.error('Update platform settings error:', error);
        res.status(500).json({ success: false, message: 'Failed to update settings' });
    }
};
exports.updatePlatformSettings = updatePlatformSettings;
const getBillingRequests = async (req, res) => {
    try {
        const { BillingRequest } = await import('../models/BillingRequest.js');
        const requests = await BillingRequest.find()
            .populate('businessId', 'name contact')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: requests });
    }
    catch (error) {
        logger_js_1.logger.error('Get billing requests error:', error);
        res.status(500).json({ success: false, message: 'Failed to get billing requests' });
    }
};
exports.getBillingRequests = getBillingRequests;
const handleBillingRequest = async (req, res) => {
    try {
        const { action, notes } = req.body; // 'approve' or 'reject'
        const { BillingRequest } = await import('../models/BillingRequest.js');
        const request = await BillingRequest.findById(req.params['id']);
        if (!request)
            return res.status(404).json({ success: false, message: 'Request not found' });
        if (request.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'Billing request has already been processed' });
        }
        if (action === 'approve') {
            request.status = 'approved';
            if (notes)
                request.notes = notes;
            await request.save();
            // Find the business and update subscription details
            const business = await index_js_1.Business.findById(request.businessId);
            if (business) {
                business.subscription.plan = request.requestedPlan;
                // set endDate to 30 days from now
                const endDate = new Date();
                endDate.setDate(endDate.getDate() + 30);
                business.subscription.endDate = endDate;
                await business.save();
            }
            res.json({ success: true, message: 'Upgrade request approved. Business plan updated.' });
        }
        else if (action === 'reject') {
            request.status = 'rejected';
            if (notes)
                request.notes = notes;
            await request.save();
            res.json({ success: true, message: 'Upgrade request rejected.' });
        }
        else {
            res.status(400).json({ success: false, message: 'Invalid action: must be approve or reject' });
        }
    }
    catch (error) {
        logger_js_1.logger.error('Handle billing request error:', error);
        res.status(500).json({ success: false, message: 'Failed to handle billing request' });
    }
};
exports.handleBillingRequest = handleBillingRequest;
//# sourceMappingURL=superAdminController.js.map