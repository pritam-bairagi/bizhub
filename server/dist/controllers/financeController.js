"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAssociation = exports.addAssociationTransaction = exports.addAssociationMember = exports.createAssociation = exports.getAssociations = exports.deleteDue = exports.payDue = exports.createDue = exports.getDues = exports.deleteEMI = exports.payEMI = exports.createEMI = exports.getEMIRecords = void 0;
const Finance_js_1 = require("../models/Finance.js");
const logger_js_1 = require("../utils/logger.js");
// ==========================================
// EMI / INSTALLMENT CONTROLLERS
// ==========================================
const getEMIRecords = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const records = await Finance_js_1.EMIRecord.find({ businessId }).sort({ createdAt: -1 });
        res.json({ success: true, data: records });
    }
    catch (error) {
        logger_js_1.logger.error('Get EMIs error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch EMI records' });
    }
};
exports.getEMIRecords = getEMIRecords;
const createEMI = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const record = await Finance_js_1.EMIRecord.create({
            ...req.body,
            businessId,
            createdBy: req.user?._id
        });
        res.status(201).json({ success: true, data: record });
    }
    catch (error) {
        logger_js_1.logger.error('Create EMI error:', error);
        res.status(500).json({ success: false, message: 'Failed to create EMI record' });
    }
};
exports.createEMI = createEMI;
const payEMI = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        const { id } = req.params;
        const { amount, note } = req.body;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const emi = await Finance_js_1.EMIRecord.findOne({ _id: id, businessId });
        if (!emi)
            return res.status(404).json({ success: false, message: 'EMI not found' });
        emi.paidAmount += Number(amount);
        emi.payments.push({
            date: new Date(),
            amount: Number(amount),
            note: note || 'Installment Payment'
        });
        // Increment paid installments
        const currentPaidInstallments = emi.paidInstallments;
        emi.paidInstallments = Math.min(emi.totalInstallments, currentPaidInstallments + 1);
        // Calculate next due date
        const currentDueDate = emi.nextDueDate ? new Date(emi.nextDueDate) : new Date(emi.startDate);
        if (emi.frequency === 'weekly') {
            currentDueDate.setDate(currentDueDate.getDate() + 7);
        }
        else if (emi.frequency === 'quarterly') {
            currentDueDate.setMonth(currentDueDate.getMonth() + 3);
        }
        else {
            // monthly
            currentDueDate.setMonth(currentDueDate.getMonth() + 1);
        }
        emi.nextDueDate = currentDueDate;
        await emi.save();
        res.json({ success: true, data: emi });
    }
    catch (error) {
        logger_js_1.logger.error('Pay EMI error:', error);
        res.status(500).json({ success: false, message: 'Failed to record payment' });
    }
};
exports.payEMI = payEMI;
const deleteEMI = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        const { id } = req.params;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const result = await Finance_js_1.EMIRecord.findOneAndDelete({ _id: id, businessId });
        if (!result)
            return res.status(404).json({ success: false, message: 'EMI not found' });
        res.json({ success: true, message: 'Deleted successfully' });
    }
    catch (error) {
        logger_js_1.logger.error('Delete EMI error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete record' });
    }
};
exports.deleteEMI = deleteEMI;
// ==========================================
// DUES CONTROLLERS
// ==========================================
const getDues = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const records = await Finance_js_1.DueRecord.find({ businessId }).sort({ createdAt: -1 });
        res.json({ success: true, data: records });
    }
    catch (error) {
        logger_js_1.logger.error('Get Dues error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch dues' });
    }
};
exports.getDues = getDues;
const createDue = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const record = await Finance_js_1.DueRecord.create({
            ...req.body,
            businessId,
            createdBy: req.user?._id
        });
        res.status(201).json({ success: true, data: record });
    }
    catch (error) {
        logger_js_1.logger.error('Create Due error:', error);
        res.status(500).json({ success: false, message: 'Failed to create due record' });
    }
};
exports.createDue = createDue;
const payDue = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        const { id } = req.params;
        const { amount, note } = req.body;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const record = await Finance_js_1.DueRecord.findOne({ _id: id, businessId });
        if (!record)
            return res.status(404).json({ success: false, message: 'Due record not found' });
        record.paidAmount += Number(amount);
        record.payments.push({
            date: new Date(),
            amount: Number(amount),
            note: note || 'Due Payment'
        });
        await record.save();
        res.json({ success: true, data: record });
    }
    catch (error) {
        logger_js_1.logger.error('Pay Due error:', error);
        res.status(500).json({ success: false, message: 'Failed to record payment' });
    }
};
exports.payDue = payDue;
const deleteDue = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        const { id } = req.params;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const result = await Finance_js_1.DueRecord.findOneAndDelete({ _id: id, businessId });
        if (!result)
            return res.status(404).json({ success: false, message: 'Due record not found' });
        res.json({ success: true, message: 'Deleted successfully' });
    }
    catch (error) {
        logger_js_1.logger.error('Delete Due error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete record' });
    }
};
exports.deleteDue = deleteDue;
// ==========================================
// ASSOCIATION CONTROLLERS
// ==========================================
const getAssociations = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const associations = await Finance_js_1.Association.find({ businessId }).sort({ createdAt: -1 });
        res.json({ success: true, data: associations });
    }
    catch (error) {
        logger_js_1.logger.error('Get Associations error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch associations' });
    }
};
exports.getAssociations = getAssociations;
const createAssociation = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const assoc = await Finance_js_1.Association.create({
            ...req.body,
            businessId,
            createdBy: req.user?._id
        });
        res.status(201).json({ success: true, data: assoc });
    }
    catch (error) {
        logger_js_1.logger.error('Create Association error:', error);
        res.status(500).json({ success: false, message: 'Failed to create association' });
    }
};
exports.createAssociation = createAssociation;
const addAssociationMember = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        const { id } = req.params;
        const { name, phone, shareAmount } = req.body;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const assoc = await Finance_js_1.Association.findOne({ _id: id, businessId });
        if (!assoc)
            return res.status(404).json({ success: false, message: 'Association not found' });
        assoc.members.push({
            name,
            phone: phone || '',
            shareAmount: Number(shareAmount) || 0,
            paidAmount: 0,
            joinDate: new Date()
        });
        assoc.memberCount = assoc.members.length;
        await assoc.save();
        res.json({ success: true, data: assoc });
    }
    catch (error) {
        logger_js_1.logger.error('Add Assoc Member error:', error);
        res.status(500).json({ success: false, message: 'Failed to add member' });
    }
};
exports.addAssociationMember = addAssociationMember;
const addAssociationTransaction = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        const { id } = req.params;
        const { type, amount, description, member } = req.body;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const assoc = await Finance_js_1.Association.findOne({ _id: id, businessId });
        if (!assoc)
            return res.status(404).json({ success: false, message: 'Association not found' });
        assoc.transactions.push({
            date: new Date(),
            type,
            amount: Number(amount),
            description,
            member: member || undefined
        });
        if (type === 'credit') {
            assoc.totalFund += Number(amount);
            // If member is specified, also credit their paidAmount
            if (member) {
                const index = assoc.members.findIndex(m => m.name === member);
                if (index !== -1) {
                    assoc.members[index].paidAmount += Number(amount);
                }
            }
        }
        else {
            assoc.totalFund = Math.max(0, assoc.totalFund - Number(amount));
        }
        await assoc.save();
        res.json({ success: true, data: assoc });
    }
    catch (error) {
        logger_js_1.logger.error('Add Assoc Transaction error:', error);
        res.status(500).json({ success: false, message: 'Failed to record transaction' });
    }
};
exports.addAssociationTransaction = addAssociationTransaction;
const deleteAssociation = async (req, res) => {
    try {
        const businessId = req.user?.businessId;
        const { id } = req.params;
        if (!businessId)
            return res.status(400).json({ success: false, message: 'No business' });
        const result = await Finance_js_1.Association.findOneAndDelete({ _id: id, businessId });
        if (!result)
            return res.status(404).json({ success: false, message: 'Association not found' });
        res.json({ success: true, message: 'Deleted successfully' });
    }
    catch (error) {
        logger_js_1.logger.error('Delete Association error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete association' });
    }
};
exports.deleteAssociation = deleteAssociation;
//# sourceMappingURL=financeController.js.map