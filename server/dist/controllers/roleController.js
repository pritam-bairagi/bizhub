"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteRole = exports.updateRole = exports.createRole = exports.getRoles = void 0;
const Role_js_1 = require("../models/Role.js");
const errorHandler_js_1 = require("../middleware/errorHandler.js");
const User_js_1 = require("../models/User.js");
const getRoles = async (req, res) => {
    try {
        const businessId = req.user?.role === 'super_admin'
            ? (req.query.businessId || undefined)
            : req.user?.businessId?.toString();
        if (!businessId) {
            throw new errorHandler_js_1.AppError('Business ID is required', 400);
        }
        const roles = await Role_js_1.Role.find({ businessId }).sort({ createdAt: -1 });
        res.json({
            success: true,
            data: roles,
        });
    }
    catch (error) {
        if (error instanceof errorHandler_js_1.AppError)
            throw error;
        throw new errorHandler_js_1.AppError('Failed to fetch roles', 500);
    }
};
exports.getRoles = getRoles;
const createRole = async (req, res) => {
    try {
        const businessId = req.user?.businessId?.toString();
        if (!businessId) {
            throw new errorHandler_js_1.AppError('Business ID is required', 400);
        }
        const { name, description, permissions } = req.body;
        if (!name) {
            throw new errorHandler_js_1.AppError('Role name is required', 400);
        }
        const existingRole = await Role_js_1.Role.findOne({ businessId, name });
        if (existingRole) {
            throw new errorHandler_js_1.AppError('Role with this name already exists', 400);
        }
        const role = await Role_js_1.Role.create({
            businessId,
            name,
            description,
            permissions: permissions || [],
            isSystem: false,
        });
        res.status(201).json({
            success: true,
            data: role,
            message: 'Role created successfully',
        });
    }
    catch (error) {
        if (error instanceof errorHandler_js_1.AppError)
            throw error;
        throw new errorHandler_js_1.AppError('Failed to create role', 500);
    }
};
exports.createRole = createRole;
const updateRole = async (req, res) => {
    try {
        const businessId = req.user?.businessId?.toString();
        const { id } = req.params;
        const { name, description, permissions } = req.body;
        const role = await Role_js_1.Role.findOne({ _id: id, businessId });
        if (!role) {
            throw new errorHandler_js_1.AppError('Role not found', 404);
        }
        if (role.isSystem) {
            throw new errorHandler_js_1.AppError('System roles cannot be modified', 400);
        }
        role.name = name || role.name;
        role.description = description !== undefined ? description : role.description;
        if (permissions) {
            role.permissions = permissions;
        }
        await role.save();
        res.json({
            success: true,
            data: role,
            message: 'Role updated successfully',
        });
    }
    catch (error) {
        if (error instanceof errorHandler_js_1.AppError)
            throw error;
        throw new errorHandler_js_1.AppError('Failed to update role', 500);
    }
};
exports.updateRole = updateRole;
const deleteRole = async (req, res) => {
    try {
        const businessId = req.user?.businessId?.toString();
        const { id } = req.params;
        const role = await Role_js_1.Role.findOne({ _id: id, businessId });
        if (!role) {
            throw new errorHandler_js_1.AppError('Role not found', 404);
        }
        if (role.isSystem) {
            throw new errorHandler_js_1.AppError('System roles cannot be deleted', 400);
        }
        // Check if any user is assigned to this role before deleting
        const usersWithRole = await User_js_1.User.countDocuments({ customRoleId: id });
        if (usersWithRole > 0) {
            throw new errorHandler_js_1.AppError(`Cannot delete role as it is assigned to ${usersWithRole} user(s)`, 400);
        }
        await Role_js_1.Role.deleteOne({ _id: id });
        res.json({
            success: true,
            message: 'Role deleted successfully',
        });
    }
    catch (error) {
        if (error instanceof errorHandler_js_1.AppError)
            throw error;
        throw new errorHandler_js_1.AppError('Failed to delete role', 500);
    }
};
exports.deleteRole = deleteRole;
//# sourceMappingURL=roleController.js.map