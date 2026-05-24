"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCoupon = exports.updateCoupon = exports.createCoupon = exports.getCoupons = exports.applyCoupon = void 0;
const Coupon_js_1 = require("../models/Coupon.js");
const logger_js_1 = require("../utils/logger.js");
// ─── Apply/Validate Coupon (POS & Shop) ────────────────────────────────────
const applyCoupon = async (req, res) => {
    try {
        const { code, orderTotal } = req.body;
        if (!code)
            return res.status(400).json({ success: false, message: 'Coupon code required' });
        const coupon = await Coupon_js_1.Coupon.findOne({
            code: code.toUpperCase().trim(),
            isActive: true,
            validFrom: { $lte: new Date() },
            validUntil: { $gte: new Date() },
            $or: [
                { businessId: req.user?.businessId || null },
                { businessId: null },
                { businessId: { $exists: false } },
            ],
        });
        if (!coupon) {
            return res.status(404).json({ success: false, message: 'Invalid or expired coupon code' });
        }
        if (coupon.usedCount >= coupon.usageLimit) {
            return res.status(400).json({ success: false, message: 'Coupon usage limit has been reached' });
        }
        const total = Number(orderTotal) || 0;
        if (coupon.minOrderAmount > 0 && total < coupon.minOrderAmount) {
            return res.status(400).json({
                success: false,
                message: `Minimum order amount of ৳${coupon.minOrderAmount} required to apply this coupon`,
            });
        }
        let discountAmount = coupon.type === 'percentage'
            ? (total * coupon.value) / 100
            : coupon.value;
        if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
            discountAmount = coupon.maxDiscountAmount;
        }
        res.json({
            success: true,
            data: {
                couponId: coupon._id,
                code: coupon.code,
                type: coupon.type,
                value: coupon.value,
                discountAmount,
                description: coupon.description,
            },
        });
    }
    catch (error) {
        logger_js_1.logger.error('Apply coupon error:', error);
        res.status(500).json({ success: false, message: 'Failed to apply coupon' });
    }
};
exports.applyCoupon = applyCoupon;
// ─── Admin: Get all coupons ───────────────────────────────────────────────
const getCoupons = async (req, res) => {
    try {
        const isSuperAdmin = req.user?.role === 'super_admin';
        const filter = {};
        if (!isSuperAdmin) {
            filter.$or = [{ businessId: req.user?.businessId }, { businessId: null }];
        }
        const coupons = await Coupon_js_1.Coupon.find(filter).populate('createdBy', 'email profile').sort({ createdAt: -1 });
        res.json({ success: true, data: coupons });
    }
    catch (error) {
        logger_js_1.logger.error('Get coupons error:', error);
        res.status(500).json({ success: false, message: 'Failed to get coupons' });
    }
};
exports.getCoupons = getCoupons;
// ─── Admin: Create coupon ─────────────────────────────────────────────────
const createCoupon = async (req, res) => {
    try {
        const isSuperAdmin = req.user?.role === 'super_admin';
        const coupon = await Coupon_js_1.Coupon.create({
            ...req.body,
            code: req.body.code?.toUpperCase().trim(),
            businessId: isSuperAdmin ? (req.body.businessId || null) : req.user?.businessId,
            createdBy: req.user?._id,
        });
        res.status(201).json({ success: true, data: coupon, message: 'Coupon created successfully' });
    }
    catch (error) {
        logger_js_1.logger.error('Create coupon error:', error);
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: 'Coupon code already exists' });
        }
        res.status(500).json({ success: false, message: 'Failed to create coupon' });
    }
};
exports.createCoupon = createCoupon;
// ─── Admin: Update coupon ─────────────────────────────────────────────────
const updateCoupon = async (req, res) => {
    try {
        const coupon = await Coupon_js_1.Coupon.findByIdAndUpdate(req.params['id'], req.body, { new: true });
        if (!coupon)
            return res.status(404).json({ success: false, message: 'Coupon not found' });
        res.json({ success: true, data: coupon, message: 'Coupon updated' });
    }
    catch (error) {
        logger_js_1.logger.error('Update coupon error:', error);
        res.status(500).json({ success: false, message: 'Failed to update coupon' });
    }
};
exports.updateCoupon = updateCoupon;
// ─── Admin: Delete coupon ─────────────────────────────────────────────────
const deleteCoupon = async (req, res) => {
    try {
        const coupon = await Coupon_js_1.Coupon.findByIdAndDelete(req.params['id']);
        if (!coupon)
            return res.status(404).json({ success: false, message: 'Coupon not found' });
        res.json({ success: true, message: 'Coupon deleted' });
    }
    catch (error) {
        logger_js_1.logger.error('Delete coupon error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete coupon' });
    }
};
exports.deleteCoupon = deleteCoupon;
//# sourceMappingURL=couponController.js.map