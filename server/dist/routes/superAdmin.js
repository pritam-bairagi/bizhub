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
const express_1 = require("express");
const c = __importStar(require("../controllers/superAdminController.js"));
const index_js_1 = require("../middleware/index.js");
const router = (0, express_1.Router)();
router.use(index_js_1.authenticate, (0, index_js_1.authorize)('super_admin'));
// Stats & Monitoring
router.get('/stats', c.getGlobalStats);
router.get('/system-health', c.getSystemHealth);
router.get('/activity', c.getRecentActivity);
router.get('/revenue-analytics', c.getGlobalRevenueAnalytics);
// Business Management
router.get('/businesses', c.getAllBusinesses);
router.put('/businesses/:id', c.updateBusiness);
router.delete('/businesses/:id', c.deleteBusiness);
// User Management
router.get('/users', c.getAllUsers);
router.get('/users/:id', c.getUserById);
router.patch('/users/:id/status', c.updateUserStatus);
router.patch('/users/:id/role', c.updateUserRole);
router.patch('/users/:id/permissions', c.updateUserPermissions);
router.delete('/users/:id', c.deleteUser);
router.post('/users/:id/reset-password', c.resetUserPassword);
// Platform Settings (DB-backed)
router.get('/settings', c.getPlatformSettings);
router.put('/settings', c.updatePlatformSettings);
// Billing Request Workflows
router.get('/billing-requests', c.getBillingRequests);
router.post('/billing-requests/:id/action', c.handleBillingRequest);
exports.default = router;
//# sourceMappingURL=superAdmin.js.map