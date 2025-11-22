import express, { Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';
import * as dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 5002;

// Initialize Redis
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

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
  max: 100,
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later',
    code: 'RATE_LIMIT_EXCEEDED',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==================== ROUTES ====================

/**
 * POST /content - Create new content
 */
app.post('/content', async (req: Request, res: Response) => {
  try {
    const { authorId, content, type } = req.body;

    // Validation
    if (!authorId) {
      res.status(400).json({
        success: false,
        error: 'authorId is required',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    if (!content || typeof content !== 'string') {
      res.status(400).json({
        success: false,
        error: 'content is required and must be a string',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    if (content.length > 10000) {
      res.status(400).json({
        success: false,
        error: 'content must not exceed 10000 characters',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    const item = {
      id: uuidv4(),
      authorId,
      content: content.trim(),
      type: type || 'text',
      timestamp: new Date().toISOString(),
      likes: 0,
      comments: 0,
    };

    // Publish event
    await redis.publish('events', JSON.stringify({
      name: 'content.created',
      timestamp: new Date().toISOString(),
      data: item,
    }));

    // Store in Redis for quick access (optional)
    await redis.setex(`content:${item.id}`, 3600, JSON.stringify(item));

    res.status(201).json({
      success: true,
      data: item,
      message: 'Content created successfully',
    });
  } catch (error) {
    console.error('Error creating content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create content',
      code: 'INTERNAL_ERROR',
    });
  }
});

/**
 * GET /content/:id - Get content by ID
 */
app.get('/content/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Try to get from Redis cache
    const cached = await redis.get(`content:${id}`);

    if (cached) {
      res.json({
        success: true,
        data: JSON.parse(cached),
        cached: true,
      });
      return;
    }

    // If not in cache, return 404
    res.status(404).json({
      success: false,
      error: 'Content not found',
      code: 'NOT_FOUND',
    });
  } catch (error) {
    console.error('Error getting content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get content',
      code: 'INTERNAL_ERROR',
    });
  }
});

/**
 * GET /content/author/:authorId - Get content by author
 */
app.get('/content/author/:authorId', async (req: Request, res: Response) => {
  try {
    const { authorId } = req.params;

    // This is a placeholder - in production, you would query a database
    res.json({
      success: true,
      data: [],
      message: 'This endpoint requires database implementation',
    });
  } catch (error) {
    console.error('Error getting author content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get author content',
      code: 'INTERNAL_ERROR',
    });
  }
});

/**
 * DELETE /content/:id - Delete content
 */
app.delete('/content/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Delete from cache
    await redis.del(`content:${id}`);

    // Publish event
    await redis.publish('events', JSON.stringify({
      name: 'content.deleted',
      timestamp: new Date().toISOString(),
      data: { id },
    }));

    res.json({
      success: true,
      message: 'Content deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete content',
      code: 'INTERNAL_ERROR',
    });
  }
});

// ==================== HEALTH CHECK ====================

/**
 * GET /health - Health check endpoint
 */
app.get('/health', async (_req: Request, res: Response) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'content-service',
    version: '2.0.0',
    checks: {
      redis: 'unknown',
    },
  };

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
});

// ==================== ERROR HANDLING ====================

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    code: 'NOT_FOUND',
  });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: Function) => {
  console.error('Content service error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { details: err.message }),
  });
});

// ==================== SERVER STARTUP ====================

app.listen(port, () => {
  console.log(`✅ Content service listening on port ${port}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`⚡ Redis: connected`);
});

// Graceful shutdown
const gracefulShutdown = async () => {
  console.log('\n🛑 Shutting down gracefully...');
  
  try {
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
