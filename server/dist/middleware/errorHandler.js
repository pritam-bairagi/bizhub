"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = exports.validate = exports.notFound = exports.errorHandler = void 0;
const express_validator_1 = require("express-validator");
const logger_js_1 = require("../utils/logger.js");
const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.isOperational ? err.message : 'Internal server error';
    // Handle malformed JSON
    if (err instanceof SyntaxError && 'body' in err) {
        statusCode = 400;
        message = 'Malformed JSON body';
    }
    logger_js_1.logger.error(`Error: ${message}`, {
        path: req.path,
        method: req.method,
        stack: err.stack,
    });
    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};
exports.errorHandler = errorHandler;
const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
    });
};
exports.notFound = notFound;
const validate = (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        const formattedErrors = {};
        errors.array().forEach((error) => {
            const field = error.path || 'field';
            formattedErrors[field] = error.msg;
        });
        res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: formattedErrors,
        });
        return;
    }
    next();
};
exports.validate = validate;
class AppError extends Error {
    statusCode;
    isOperational;
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
//# sourceMappingURL=errorHandler.js.map