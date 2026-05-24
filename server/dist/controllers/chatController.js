"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUnreadCount = exports.markRead = exports.sendMessage = exports.getChatUsers = exports.getMessages = void 0;
const ChatMessage_js_1 = require("../models/ChatMessage.js");
const logger_js_1 = require("../utils/logger.js");
// Get conversation messages between two users (or global notices)
const getMessages = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        const { peerId, limit = 50 } = req.query;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        let query = { businessId };
        if (peerId) {
            query.$or = [
                { senderId: req.user?._id, receiverId: peerId },
                { senderId: peerId, receiverId: req.user?._id },
            ];
        }
        else {
            query.isGlobal = true;
        }
        const messages = await ChatMessage_js_1.ChatMessage.find(query)
            .populate('senderId', 'email profile role')
            .sort({ createdAt: -1 })
            .limit(Number(limit));
        res.json({ success: true, data: messages.reverse() });
    }
    catch (error) {
        logger_js_1.logger.error('Get messages error:', error);
        res.status(500).json({ success: false, message: 'Failed to get messages' });
    }
};
exports.getMessages = getMessages;
// Get list of users in same business for conversation list
const getChatUsers = async (req, res) => {
    try {
        const { User } = await import('../models/User.js');
        const businessId = req.user?.businessId;
        const users = await User.find({
            businessId,
            _id: { $ne: req.user?._id },
            status: 'active',
        }).select('email profile role status');
        res.json({ success: true, data: users });
    }
    catch (error) {
        logger_js_1.logger.error('Get chat users error:', error);
        res.status(500).json({ success: false, message: 'Failed to get chat users' });
    }
};
exports.getChatUsers = getChatUsers;
// Send a message (REST fallback — real-time via socket)
const sendMessage = async (req, res) => {
    try {
        const { receiverId, message, isGlobal } = req.body;
        const businessId = req.user?.businessId;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        if (!message?.trim())
            return res.status(400).json({ success: false, message: 'Message required' });
        const msg = await ChatMessage_js_1.ChatMessage.create({
            businessId,
            senderId: req.user?._id,
            receiverId: receiverId || undefined,
            isGlobal: isGlobal || false,
            message: message.trim(),
            type: isGlobal ? 'notice' : 'text',
        });
        await msg.populate('senderId', 'email profile role');
        // Emit via socket if available
        const io = req.app.get('io');
        if (io) {
            const room = `business:${businessId}`;
            io.to(room).emit('chat:message', msg);
        }
        res.status(201).json({ success: true, data: msg });
    }
    catch (error) {
        logger_js_1.logger.error('Send message error:', error);
        res.status(500).json({ success: false, message: 'Failed to send message' });
    }
};
exports.sendMessage = sendMessage;
// Mark messages as read
const markRead = async (req, res) => {
    try {
        const { peerId } = req.body;
        await ChatMessage_js_1.ChatMessage.updateMany({
            senderId: peerId,
            receiverId: req.user?._id,
            readBy: { $ne: req.user?._id },
        }, { $addToSet: { readBy: req.user?._id } });
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to mark read' });
    }
};
exports.markRead = markRead;
// Get unread count
const getUnreadCount = async (req, res) => {
    try {
        const count = await ChatMessage_js_1.ChatMessage.countDocuments({
            receiverId: req.user?._id,
            readBy: { $ne: req.user?._id },
        });
        res.json({ success: true, data: { count } });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to get unread count' });
    }
};
exports.getUnreadCount = getUnreadCount;
//# sourceMappingURL=chatController.js.map