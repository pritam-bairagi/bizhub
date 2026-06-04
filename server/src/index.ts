import express from 'express';
import 'express-async-errors';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';

import config from './config/index.js';
import connectDB from './config/database.js';
import routes from './routes/index.js';
import { errorHandler, notFound, generalLimiter } from './middleware/index.js';
import { logger } from './utils/logger.js';

const app = express();
app.set('trust proxy', 1); // Enable if behind reverse proxy (Heroku, Nginx, etc)
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: config.frontendUrl,
    methods: ['GET', 'POST'],
  },
});

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// Accept the configured FRONTEND_URL plus any Vercel preview deployment URLs
const allowedOrigins = [
  config.frontendUrl,
  /\.vercel\.app$/,
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // allow non-browser requests
    const allowed = allowedOrigins.some((o) =>
      typeof o === 'string' ? o === origin : o.test(origin)
    );
    callback(allowed ? null : new Error('Not allowed by CORS'), allowed);
  },
  credentials: true,
}));

app.use(compression());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static('public/uploads'));

if (config.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

app.use('/api', generalLimiter);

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
    if (mongoose.connection.readyState >= 1) {
      return next();
    }
    try {
      await connectDB();
      next();
    } catch (err) {
      logger.error('Vercel DB connection middleware failed:', err);
      next(err);
    }
  });
}

app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

io.on('connection', (socket) => {
  logger.info(`Socket connected: ${socket.id}`);

  socket.on('join-business', (businessId: string) => {
    socket.join(`business-${businessId}`);
    socket.join(`business:${businessId}`); // alias used by chat
    logger.info(`Socket ${socket.id} joined business ${businessId}`);
  });

  socket.on('join-branch', (branchId: string) => {
    socket.join(`branch-${branchId}`);
    logger.info(`Socket ${socket.id} joined branch ${branchId}`);
  });

  // Chat: send message via socket directly
  socket.on('chat:send', async (data: { businessId: string; senderId: string; receiverId?: string; message: string; isGlobal?: boolean }) => {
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
    } catch (err) {
      logger.error('Socket chat:send error:', err);
    }
  });

  // Chat: typing indicator
  socket.on('chat:typing', (data: { businessId: string; senderId: string; receiverId: string; isTyping: boolean }) => {
    socket.to(`business:${data.businessId}`).emit('chat:typing', data);
  });

  socket.on('disconnect', () => {
    logger.info(`Socket disconnected: ${socket.id}`);
  });
});

// Make io available to controllers via req.app.get('io')
app.set('io', io);

export { io };

if (!process.env.VERCEL) {
  const startServer = async (): Promise<void> => {
    try {
      await connectDB();

      httpServer.listen(config.port, () => {
        logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
        logger.info(`API: http://localhost:${config.port}/api/v1`);
      });
    } catch (error) {
      logger.error('Failed to start server:', error);
      process.exit(1);
    }
  };

  startServer();
}

// Global Resilience Safety Net: Prevent crashes and server disconnects under high traffic or DB timeouts
process.on('uncaughtException', (error) => {
  logger.error('CRITICAL: Uncaught Exception caught (Prevented Crash):', error);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('CRITICAL: Unhandled Rejection at promise:', promise, 'reason:', reason);
});

export default app;