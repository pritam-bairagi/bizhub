"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dns_1 = __importDefault(require("dns"));
const index_js_1 = __importDefault(require("./index.js"));
const logger_js_1 = require("../utils/logger.js");
// Force Node.js to use Google's public DNS instead of the local router DNS.
// Local ISP/router DNS often refuses SRV record lookups required by mongodb+srv://
dns_1.default.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
const connectDB = async () => {
    try {
        const { uri, options } = index_js_1.default.mongodb;
        await mongoose_1.default.connect(uri, options);
        logger_js_1.logger.info(`MongoDB connected: ${mongoose_1.default.connection.host}`);
        mongoose_1.default.connection.on('error', (err) => {
            logger_js_1.logger.error('MongoDB connection error:', err);
        });
        mongoose_1.default.connection.on('disconnected', () => {
            logger_js_1.logger.warn('MongoDB disconnected');
        });
        process.on('SIGINT', async () => {
            await mongoose_1.default.connection.close();
            logger_js_1.logger.info('MongoDB connection closed due to app termination');
            process.exit(0);
        });
    }
    catch (error) {
        logger_js_1.logger.error('MongoDB connection failed:', error);
        // Throw instead of process.exit so Vercel serverless can handle the error gracefully
        throw error;
    }
};
exports.default = connectDB;
//# sourceMappingURL=database.js.map