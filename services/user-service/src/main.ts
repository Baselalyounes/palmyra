import 'reflect-metadata';
import express, { Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';
import { initializeDatabase, closeDatabase, AppDataSource } from './config/database';
import { envConfig, validateEnv } from './config/env';
import { UserService } from './services/UserService';
import { authenticateToken } from './middleware/auth.middleware';
import { errorHandler, notFoundHandler, asyncHandler } from './middleware/error.middleware';
import { validateRegistration, validateLogin, validateProfileUpdate } from './middleware/validation.middleware';

// Validate environment variables
validateEnv();

const app = express();
const port = envConfig.PORT;

// Initialize Redis
const redis = new Redis(envConfig.REDIS_URL);

redis.on('connect', () => {
  console.log('✅ Redis connected successfully');
});

redis.on('error', (err) => {
  console.error('❌ Redis connection error:', err);
});

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later',
    code: 'RATE_LIMIT_EXCEEDED',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login attempts per windowMs
  message: {
    success: false,
    error: 'Too many login attempts, please try again later',
    code: 'AUTH_RATE_LIMIT_EXCEEDED',
  },
  skipSuccessfulRequests: true,
});

app.use(limiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Initialize UserService
const userService = new UserService();

// ==================== PUBLIC ROUTES ====================

/**
 * POST /users/register - Register a new user
 */
app.post('/users/register', validateRegistration, asyncHandler(async (req: Request, res: Response) => {
  const { email, password, nickname, language } = req.body;

  const user = await userService.createUser({
    email,
    password,
    nickname,
    language: language || 'en',
  });

  // Publish user.created event
  await redis.publish('events', JSON.stringify({
    name: 'user.created',
    timestamp: new Date().toISOString(),
    data: user,
  }));

  res.status(201).json({
    success: true,
    data: user,
    message: 'User registered successfully',
  });
}));

/**
 * POST /users/login - Login user
 */
app.post('/users/login', authLimiter, validateLogin, asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const result = await userService.login({ email, password });

  // Publish user.login event
  await redis.publish('events', JSON.stringify({
    name: 'user.login',
    timestamp: new Date().toISOString(),
    data: {
      userId: result.user.id,
      email: result.user.email,
    },
  }));

  res.json({
    success: true,
    data: {
      user: result.user,
      token: result.token,
    },
    message: 'Login successful',
  });
}));

// ==================== PROTECTED ROUTES ====================

/**
 * GET /users/me - Get current user profile
 */
app.get('/users/me', authenticateToken, asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'Authentication required',
      code: 'AUTH_REQUIRED',
    });
    return;
  }

  const user = await userService.getUserById(req.user.userId);

  if (!user) {
    res.status(404).json({
      success: false,
      error: 'User not found',
      code: 'USER_NOT_FOUND',
    });
    return;
  }

  res.json({
    success: true,
    data: user,
  });
}));

/**
 * PUT /users/me - Update current user profile
 */
app.put('/users/me', authenticateToken, validateProfileUpdate, asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'Authentication required',
      code: 'AUTH_REQUIRED',
    });
    return;
  }

  const { nickname, language } = req.body;

  const updatedUser = await userService.updateProfile(req.user.userId, {
    nickname,
    language,
  });

  res.json({
    success: true,
    data: updatedUser,
    message: 'Profile updated successfully',
  });
}));

/**
 * GET /users/:id - Get user by ID (for backward compatibility)
 */
app.get('/users/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const user = await userService.getUserById(id);

  if (!user) {
    res.status(404).json({
      success: false,
      error: 'User not found',
      code: 'USER_NOT_FOUND',
    });
    return;
  }

  res.json({
    success: true,
    data: user,
  });
}));

/**
 * POST /users (legacy endpoint - for backward compatibility)
 */
app.post('/users', asyncHandler(async (req: Request, res: Response) => {
  const { nickname, language, email, password } = req.body;

  // If no email/password provided, create anonymous user
  if (!email || !password) {
    const anonymousUser = {
      id: uuidv4(),
      nickname: nickname || 'Anonymous',
      language: language || 'en',
      createdAt: new Date().toISOString(),
    };

    await redis.publish('events', JSON.stringify({
      name: 'user.created',
      timestamp: new Date().toISOString(),
      data: anonymousUser,
    }));

    res.status(201).json(anonymousUser);
    return;
  }

  // Create authenticated user
  const user = await userService.createUser({
    email,
    password,
    nickname: nickname || 'User',
    language: language || 'en',
  });

  await redis.publish('events', JSON.stringify({
    name: 'user.created',
    timestamp: new Date().toISOString(),
    data: user,
  }));

  res.status(201).json(user);
}));

// ==================== HEALTH & STATUS ====================

/**
 * GET /health - Health check endpoint
 */
app.get('/health', asyncHandler(async (_req: Request, res: Response) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'user-service',
    version: '2.0.0',
    checks: {
      database: 'unknown',
      redis: 'unknown',
    },
  };

  // Check database connection
  try {
    if (AppDataSource.isInitialized) {
      await AppDataSource.query('SELECT 1');
      health.checks.database = 'ok';
    } else {
      health.checks.database = 'not_initialized';
    }
  } catch (error) {
    health.checks.database = 'error';
    health.status = 'degraded';
  }

  // Check Redis connection
  try {
    await redis.ping();
    health.checks.redis = 'ok';
  } catch (error) {
    health.checks.redis = 'error';
    health.status = 'degraded';
  }

  const statusCode = health.status === 'ok' ? 200 : 503;
  res.status(statusCode).json(health);
}));

// ==================== ERROR HANDLING ====================

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// ==================== SERVER STARTUP ====================

const startServer = async () => {
  try {
    // Initialize database
    await initializeDatabase();

    // Start server
    app.listen(port, () => {
      console.log(`✅ User service listening on port ${port}`);
      console.log(`📊 Environment: ${envConfig.NODE_ENV}`);
      console.log(`🔐 JWT Authentication: enabled`);
      console.log(`💾 Database: PostgreSQL`);
      console.log(`⚡ Redis: connected`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
const gracefulShutdown = async () => {
  console.log('\n🛑 Shutting down gracefully...');
  
  try {
    await closeDatabase();
    await redis.quit();
    console.log('✅ Cleanup completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start the server
startServer();
