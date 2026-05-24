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
const productController = __importStar(require("../controllers/productController.js"));
const index_js_1 = require("../middleware/index.js");
const router = (0, express_1.Router)();
router.use(index_js_1.authenticate);
router.post('/', (0, index_js_1.authorize)('owner', 'manager', 'accountant'), productController.createProduct);
router.get('/', productController.getProducts);
router.get('/categories', productController.getCategories);
router.get('/categories/all', productController.getAllCategories);
router.get('/categories/tree', productController.getCategoryTree);
router.post('/categories', (0, index_js_1.authorize)('owner', 'manager'), productController.createCategory);
router.get('/inventory-stats', productController.getInventoryStats);
router.get('/:productId', productController.getProduct);
router.put('/:productId', (0, index_js_1.authorize)('owner', 'manager', 'accountant'), productController.updateProduct);
router.delete('/:productId', (0, index_js_1.authorize)('owner', 'manager'), productController.deleteProduct);
router.get('/:productId/stock', productController.getProductStock);
router.post('/:productId/adjust-stock', (0, index_js_1.authorize)('owner', 'manager', 'accountant', 'cashier'), productController.adjustStock);
exports.default = router;
//# sourceMappingURL=products.js.map