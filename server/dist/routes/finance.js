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
const ctrl = __importStar(require("../controllers/financeController.js"));
const index_js_1 = require("../middleware/index.js");
const router = (0, express_1.Router)();
router.use(index_js_1.authenticate);
// EMI / Installment routes
router.get('/emi', ctrl.getEMIRecords);
router.post('/emi', ctrl.createEMI);
router.post('/emi/:id/pay', ctrl.payEMI);
router.delete('/emi/:id', ctrl.deleteEMI);
// Dues routes
router.get('/dues', ctrl.getDues);
router.post('/dues', ctrl.createDue);
router.post('/dues/:id/pay', ctrl.payDue);
router.delete('/dues/:id', ctrl.deleteDue);
// Association routes
router.get('/association', ctrl.getAssociations);
router.post('/association', ctrl.createAssociation);
router.post('/association/:id/member', ctrl.addAssociationMember);
router.post('/association/:id/transaction', ctrl.addAssociationTransaction);
router.delete('/association/:id', ctrl.deleteAssociation);
exports.default = router;
//# sourceMappingURL=finance.js.map