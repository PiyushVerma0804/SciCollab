import express from 'express';
import http from 'http';
import mongoose from 'mongoose';
import cors from 'cors';
import setupSocketServer from './src/socketServer.js';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from './src/routes/authRoutes.js';
import fileRoutes from './src/routes/fileRoutes.js';
import sessionRoutes from './src/routes/sessionRoutes.js';
import annotationRoutes from './src/routes/annotationRoutes.js';

// Import middleware
import { errorHandler, notFound } from './src/middleware/errorHandler.js';

// Import socket handlers
import { initializeSocketHandlers } from './src/sockets/sessionSocket.js';
import { initializeDrawHandlers } from './src/sockets/draw.js';

// Import logger
import logger from './src/utils/logger.js';

// Initialize express app
const app = express();

// Enable trust proxy in production (for cloud reverse proxies e.g. Render, Railway, AWS ALB, Vercel)
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Create HTTP server
const server = http.createServer(app);

// CORS helper: Parse allowed origins from FRONTEND_URL
const getAllowedOrigins = () => {
  const envOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map(url => url.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  const defaultOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174'
  ];

  return Array.from(new Set([...envOrigins, ...defaultOrigins]));
};

// Unified CORS origin validator for Express and Socket.IO
const corsOriginChecker = (origin, callback) => {
  // Allow requests with no origin (mobile apps, curl, server-to-server, health probes)
  if (!origin) return callback(null, true);

  const normalizedOrigin = origin.replace(/\/+$/, '');

  // In non-production, allow any localhost/127.0.0.1 origin
  if (process.env.NODE_ENV !== 'production') {
    if (
      normalizedOrigin.startsWith('http://localhost:') ||
      normalizedOrigin.startsWith('http://127.0.0.1:')
    ) {
      return callback(null, true);
    }
  }

  const allowed = getAllowedOrigins();
  if (allowed.includes(normalizedOrigin)) {
    return callback(null, true);
  }

  callback(new Error(`Origin ${origin} not allowed by CORS`));
};

// Setup WebSocket server with unified origin validation
const { io } = setupSocketServer(server, corsOriginChecker);

// Initialize socket handlers
initializeSocketHandlers(io);
initializeDrawHandlers(io);

// Make io accessible to routes
app.set('io', io);

// Security Headers
app.use(helmet());

// Express CORS configuration
const corsOptions = {
  origin: corsOriginChecker,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

// Handle preflight requests
app.options('*', cors(corsOptions));

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting (more lenient in development)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 1000,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Upload rate limiting (more restrictive)
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: process.env.NODE_ENV === 'production' ? 10 : 50,
  message: 'Too many file uploads, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/files/upload', uploadLimiter);

// Liveness check (lightweight, responds 200 if process is up)
app.get('/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({ 
    success: true, 
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    database: isDbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Readiness / API Health check (verifies database connectivity)
app.get(['/api/health', '/health/ready'], (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(isDbConnected ? 200 : 503).json({ 
    success: isDbConnected, 
    status: isDbConnected ? 'ok' : 'degraded',
    uptime: Math.floor(process.uptime()),
    database: isDbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/annotations', annotationRoutes);

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

// MongoDB connection
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/vizdb';
    logger.info('Connecting to MongoDB database...');
    
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000
    });
    logger.info('MongoDB connected successfully');
  } catch (error) {
    logger.error('MongoDB connection error:', error.message);
    if (process.env.NODE_ENV === 'production') {
      logger.error('Database connection failed. Please verify MONGO_URI, network egress, and IP whitelist.');
    }
  }
};

// Start the server (only if not running under test suite)
const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test') {
  connectDB();
  server.listen(PORT, '0.0.0.0', () => {
    logger.info(`Server running on port ${PORT}`);
    logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info(`Allowed Origins: ${getAllowedOrigins().join(', ')}`);
  });
}

// Graceful shutdown handling
const handleGracefulShutdown = (signal) => {
  logger.info(`${signal} signal received: closing HTTP and WebSocket server`);
  server.close(() => {
    logger.info('HTTP server closed');
    mongoose.connection.close(false).then(() => {
      logger.info('MongoDB connection closed');
      process.exit(0);
    }).catch((err) => {
      logger.error('Error closing MongoDB connection:', err);
      process.exit(1);
    });
  });
};

process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  setTimeout(() => process.exit(1), 1000);
});

export default app;
