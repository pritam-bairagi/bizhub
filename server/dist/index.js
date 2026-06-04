"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
const express_1 = __importDefault(require("express"));
require("express-async-errors");
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const compression_1 = __importDefault(require("compression"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const mongoose_1 = __importDefault(require("mongoose"));
const index_js_1 = __importDefault(require("./config/index.js"));
const database_js_1 = __importDefault(require("./config/database.js"));
const index_js_2 = __importDefault(require("./routes/index.js"));
const index_js_3 = require("./middleware/index.js");
const logger_js_1 = require("./utils/logger.js");
const app = (0, express_1.default)();
app.set('trust proxy', 1); // Enable if behind reverse proxy (Heroku, Nginx, etc)
const httpServer = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: index_js_1.default.frontendUrl,
        methods: ['GET', 'POST'],
    },
});
exports.io = io;
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
// Accept the configured FRONTEND_URL plus any Vercel preview deployment URLs
const allowedOrigins = [
    index_js_1.default.frontendUrl,
    /\.vercel\.app$/,
];
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin)
            return callback(null, true); // allow non-browser requests
        const allowed = allowedOrigins.some((o) => typeof o === 'string' ? o === origin : o.test(origin));
        callback(allowed ? null : new Error('Not allowed by CORS'), allowed);
    },
    credentials: true,
}));
app.use((0, compression_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express_1.default.static('public/uploads'));
if (index_js_1.default.nodeEnv !== 'test') {
    app.use((0, morgan_1.default)('dev'));
}
app.use('/api', index_js_3.generalLimiter);
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'BizHub API is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
    });
});
if (process.env.VERCEL) {
    // Lazy database connection middleware for Vercel serverless environment
    app.use(async (req, res, next) => {
        if (mongoose_1.default.connection.readyState >= 1) {
            return next();
        }
        try {
            await (0, database_js_1.default)();
            next();
        }
        catch (err) {
            logger_js_1.logger.error('Vercel DB connection middleware failed:', err);
            next(err);
        }
    });
}
app.use('/api/v1', index_js_2.default);
app.use(index_js_3.notFound);
app.use(index_js_3.errorHandler);
io.on('connection', (socket) => {
    logger_js_1.logger.info(`Socket connected: ${socket.id}`);
    socket.on('join-business', (businessId) => {
        socket.join(`business-${businessId}`);
        socket.join(`business:${businessId}`); // alias used by chat
        logger_js_1.logger.info(`Socket ${socket.id} joined business ${businessId}`);
    });
    socket.on('join-branch', (branchId) => {
        socket.join(`branch-${branchId}`);
        logger_js_1.logger.info(`Socket ${socket.id} joined branch ${branchId}`);
    });
    // Chat: send message via socket directly
    socket.on('chat:send', async (data) => {
        try {
            const { ChatMessage } = await import('./models/ChatMessage.js');
            const msg = await ChatMessage.create({
                businessId: data.businessId,
                senderId: data.senderId,
                receiverId: data.receiverId || undefined,
                isGlobal: data.isGlobal || false,
                message: data.message,
                type: data.isGlobal ? 'notice' : 'text',
            });
            await msg.populate('senderId', 'email profile role');
            // Broadcast to business room
            io.to(`business:${data.businessId}`).emit('chat:message', msg);
        }
        catch (err) {
            logger_js_1.logger.error('Socket chat:send error:', err);
        }
    });
    // Chat: typing indicator
    socket.on('chat:typing', (data) => {
        socket.to(`business:${data.businessId}`).emit('chat:typing', data);
    });
    socket.on('disconnect', () => {
        logger_js_1.logger.info(`Socket disconnected: ${socket.id}`);
    });
});
// Make io available to controllers via req.app.get('io')
app.set('io', io);
if (!process.env.VERCEL) {
    const startServer = async () => {
        try {
            await (0, database_js_1.default)();
            httpServer.listen(index_js_1.default.port, () => {
                logger_js_1.logger.info(`Server running on port ${index_js_1.default.port} in ${index_js_1.default.nodeEnv} mode`);
                logger_js_1.logger.info(`API: http://localhost:${index_js_1.default.port}/api/v1`);
            });
        }
        catch (error) {
            logger_js_1.logger.error('Failed to start server:', error);
            process.exit(1);
        }
    };
    startServer();
}
// Global Resilience Safety Net: Prevent crashes and server disconnects under high traffic or DB timeouts
process.on('uncaughtException', (error) => {
    logger_js_1.logger.error('CRITICAL: Uncaught Exception caught (Prevented Crash):', error);
});
process.on('unhandledRejection', (reason, promise) => {
    logger_js_1.logger.error('CRITICAL: Unhandled Rejection at promise:', promise, 'reason:', reason);
});
exports.default = app;
//# sourceMappingURL=index.js.map