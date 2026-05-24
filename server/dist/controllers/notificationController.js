"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNotification = exports.markAllAsRead = exports.markAsRead = exports.getNotifications = void 0;
const Notification_js_1 = require("../models/Notification.js");
const logger_js_1 = require("../utils/logger.js");
const getNotifications = async (req, res) => {
    try {
        if (!req.user?.businessId && req.user?.role !== 'super_admin') {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const { limit = 20, unreadOnly } = req.query;
        const query = {};
        if (req.user?.businessId) {
            query.$or = [
                { businessId: req.user.businessId },
                { userId: req.user._id },
            ];
        }
        if (unreadOnly === 'true') {
            query.isRead = false;
        }
        const notifications = await Notification_js_1.Notification.find(query)
            .sort({ createdAt: -1 })
            .limit(Number(limit));
        const unreadCount = await Notification_js_1.Notification.countDocuments({
            ...query,
            isRead: false,
        });
        res.json({
            success: true,
            data: { notifications, unreadCount },
        });
    }
    catch (error) {
        const err = error;
        logger_js_1.logger.error('Get notifications error:', error);
        res.status(500).json({ success: false, message: err.message || 'Failed to get notifications' });
    }
};
exports.getNotifications = getNotifications;
const markAsRead = async (req, res) => {
    try {
        const { notificationId } = req.params;
        await Notification_js_1.Notification.findByIdAndUpdate(notificationId, { isRead: true });
        res.json({ success: true, message: 'Notification marked as read' });
    }
    catch (error) {
        const err = error;
        res.status(500).json({ success: false, message: err.message || 'Failed to mark notification' });
    }
};
exports.markAsRead = markAsRead;
const markAllAsRead = async (req, res) => {
    try {
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        await Notification_js_1.Notification.updateMany({
            $or: [
                { businessId: req.user.businessId },
                { userId: req.user._id },
            ],
            isRead: false,
        }, { isRead: true });
        res.json({ success: true, message: 'All notifications marked as read' });
    }
    catch (error) {
        const err = error;
        res.status(500).json({ success: false, message: err.message || 'Failed to mark all notifications' });
    }
};
exports.markAllAsRead = markAllAsRead;
const createNotification = async (req, res) => {
    try {
        const { title, message, type, category, userId } = req.body;
        if (!req.user?.businessId) {
            res.status(400).json({ success: false, message: 'No business associated' });
            return;
        }
        const notification = await Notification_js_1.Notification.create({
            businessId: req.user.businessId,
            userId,
            title,
            message,
            type: type || 'info',
            category: category || 'general',
        });
        res.status(201).json({ success: true, data: notification });
    }
    catch (error) {
        const err = error;
        res.status(500).json({ success: false, message: err.message || 'Failed to create notification' });
    }
};
exports.createNotification = createNotification;
//# sourceMappingURL=notificationController.js.map