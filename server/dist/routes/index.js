"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_js_1 = __importDefault(require("./auth.js"));
const business_js_1 = __importDefault(require("./business.js"));
const products_js_1 = __importDefault(require("./products.js"));
const orders_js_1 = __importDefault(require("./orders.js"));
const crm_js_1 = __importDefault(require("./crm.js"));
const hrm_js_1 = __importDefault(require("./hrm.js"));
const roles_js_1 = __importDefault(require("./roles.js"));
const accounting_js_1 = __importDefault(require("./accounting.js"));
const shop_js_1 = __importDefault(require("./shop.js"));
const analytics_js_1 = __importDefault(require("./analytics.js"));
const superAdmin_js_1 = __importDefault(require("./superAdmin.js"));
const notifications_js_1 = __importDefault(require("./notifications.js"));
const purchases_js_1 = __importDefault(require("./purchases.js"));
const suppliers_js_1 = __importDefault(require("./suppliers.js"));
const coupons_js_1 = __importDefault(require("./coupons.js"));
const chat_js_1 = __importDefault(require("./chat.js"));
const finance_js_1 = __importDefault(require("./finance.js"));
const upload_js_1 = __importDefault(require("./upload.js"));
const PlatformSettings_js_1 = require("../models/PlatformSettings.js");
const router = (0, express_1.Router)();
// Public: get essential platform settings (VAT, service charge, etc.) for POS frontend
router.get('/public/settings', async (_req, res) => {
    try {
        let settings = await PlatformSettings_js_1.PlatformSettings.findOne().select('taxEnabled defaultTaxRate serviceCharge deliveryCharge marqueeMessage defaultCurrency');
        if (!settings)
            settings = await PlatformSettings_js_1.PlatformSettings.create({});
        res.json({ success: true, data: settings });
    }
    catch {
        res.status(500).json({ success: false, message: 'Failed to get public settings' });
    }
});
// API Routes
router.use('/auth', auth_js_1.default);
router.use('/business', business_js_1.default);
router.use('/products', products_js_1.default);
router.use('/orders', orders_js_1.default);
router.use('/crm', crm_js_1.default);
router.use('/hrm', hrm_js_1.default);
router.use('/roles', roles_js_1.default);
router.use('/accounting', accounting_js_1.default);
router.use('/shop', shop_js_1.default);
router.use('/analytics', analytics_js_1.default);
router.use('/admin', superAdmin_js_1.default);
router.use('/notifications', notifications_js_1.default);
router.use('/purchases', purchases_js_1.default);
router.use('/suppliers', suppliers_js_1.default);
router.use('/coupons', coupons_js_1.default);
router.use('/chat', chat_js_1.default);
router.use('/finance', finance_js_1.default);
router.use('/upload', upload_js_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map