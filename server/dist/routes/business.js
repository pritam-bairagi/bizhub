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
const businessController = __importStar(require("../controllers/businessController.js"));
const index_js_1 = require("../middleware/index.js");
const router = (0, express_1.Router)();
router.use(index_js_1.authenticate);
router.post('/', (0, index_js_1.authorize)('owner', 'super_admin'), businessController.createBusiness);
router.get('/', businessController.getBusiness);
router.put('/', (0, index_js_1.authorize)('owner'), businessController.updateBusiness);
router.get('/settings', businessController.getSettings);
router.put('/settings', (0, index_js_1.authorize)('owner'), businessController.updateSettings);
router.post('/upgrade-plan', (0, index_js_1.authorize)('owner'), businessController.requestPlanUpgrade);
router.get('/billing-requests', (0, index_js_1.authorize)('owner'), businessController.getBusinessBillingRequests);
router.get('/branches', businessController.getBranches);
router.post('/branches', (0, index_js_1.authorize)('owner', 'manager'), businessController.createBranch);
router.put('/branches/:branchId', (0, index_js_1.authorize)('owner', 'manager'), businessController.updateBranch);
router.delete('/branches/:branchId', (0, index_js_1.authorize)('owner'), businessController.deleteBranch);
router.get('/warehouses', businessController.getWarehouses);
router.post('/warehouses', (0, index_js_1.authorize)('owner', 'manager'), businessController.createWarehouse);
router.get('/shares', businessController.getBusinessShares);
router.post('/shares', (0, index_js_1.authorize)('owner'), businessController.createBusinessShare);
router.put('/shares/:id', (0, index_js_1.authorize)('owner'), businessController.updateBusinessShare);
router.delete('/shares/:id', (0, index_js_1.authorize)('owner'), businessController.deleteBusinessShare);
const expenseController = __importStar(require("../controllers/expenseController.js"));
router.get('/expenses', expenseController.getExpenses);
router.post('/expenses', (0, index_js_1.authorize)('owner', 'manager'), expenseController.createExpense);
router.delete('/expenses/:id', (0, index_js_1.authorize)('owner', 'manager'), expenseController.deleteExpense);
exports.default = router;
//# sourceMappingURL=business.js.map