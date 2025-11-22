import express, { Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import Redis from 'ioredis';
import * as dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 5003;

// Initialize Redis
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const sub = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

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

app.use(express.json({ limit: '10mb' }));

// ==================== EVENT PROCESSING ====================

/**
 * Subscribe to events and process AI tasks
 */
(async () => {
  try {
    await sub.subscribe('events');
    console.log('✅ Subscribed to events channel');

    sub.on('message', async (_channel, message) => {
      try {
        const evt = JSON.parse(message);
        
        // Process user.created event - generate fingerprint
        if (evt.name === 'user.created') {
          console.log('🧠 Processing user.created event:', evt.data.id);
          
          // Generate deterministic fingerprint based on user data
          const nickname = evt.data.nickname || 'anon';
          const email = evt.data.email || '';
          
          // Create a simple vector based on text characteristics
          const text = nickname + email;
          const vector = [
            (text.length % 100) / 100,
            (text.charCodeAt(0) % 100) / 100,
            (text.charCodeAt(Math.floor(text.length / 2)) % 100) / 100,
            (text.charCodeAt(text.length - 1) % 100) / 100,
            (text.split('').reduce((a, b) => a + b.charCodeAt(0), 0) % 100) / 100,
          ];

          // Generate colors based on vector
          const colors = [
            `#${Math.floor(vector[0] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[1] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[2] * 255).toString(16).padStart(2, '0')}`,
            `#${Math.floor(vector[1] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[2] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[3] * 255).toString(16).padStart(2, '0')}`,
            `#${Math.floor(vector[2] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[3] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[4] * 255).toString(16).padStart(2, '0')}`,
            `#${Math.floor(vector[3] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[4] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[0] * 255).toString(16).padStart(2, '0')}`,
            `#${Math.floor(vector[4] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[0] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[1] * 255).toString(16).padStart(2, '0')}`,
          ];

          const fingerprint = { vector, colors };

          // Publish fingerprint.generated event
          await redis.publish('events', JSON.stringify({
            name: 'fingerprint.generated',
            timestamp: new Date().toISOString(),
            data: {
              userId: evt.data.id,
              fingerprint,
            },
          }));

          console.log('✅ Fingerprint generated for user:', evt.data.id);
        }

        // Process content.created event - analyze content
        if (evt.name === 'content.created') {
          console.log('🧠 Processing content.created event:', evt.data.id);
          
          // Simple content analysis
          const content = evt.data.content || '';
          const analysis = {
            contentId: evt.data.id,
            wordCount: content.split(/\s+/).length,
            charCount: content.length,
            sentiment: content.includes('!') ? 'positive' : 'neutral',
            language: 'en', // Placeholder
            topics: [], // Placeholder
          };

          // Publish content.analyzed event
          await redis.publish('events', JSON.stringify({
            name: 'content.analyzed',
            timestamp: new Date().toISOString(),
            data: analysis,
          }));

          console.log('✅ Content analyzed:', evt.data.id);
        }

      } catch (err) {
        console.error('❌ AI service event error:', err);
      }
    });
  } catch (error) {
    console.error('❌ Failed to subscribe to events:', error);
  }
})();

// ==================== API ENDPOINTS ====================

/**
 * POST /analyze - Analyze text content
 */
app.post('/analyze', async (req: Request, res: Response) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string') {
      res.status(400).json({
        success: false,
        error: 'text is required and must be a string',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    // Simple analysis
    const analysis = {
      wordCount: text.split(/\s+/).length,
      charCount: text.length,
      sentiment: text.includes('!') ? 'positive' : 'neutral',
      language: 'en',
      topics: [],
    };

    res.json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    console.error('Error analyzing text:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze text',
      code: 'INTERNAL_ERROR',
    });
  }
});

/**
 * POST /fingerprint - Generate fingerprint
 */
app.post('/fingerprint', async (req: Request, res: Response) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string') {
      res.status(400).json({
        success: false,
        error: 'text is required and must be a string',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    // Generate vector
    const vector = [
      (text.length % 100) / 100,
      (text.charCodeAt(0) % 100) / 100,
      (text.charCodeAt(Math.floor(text.length / 2)) % 100) / 100,
      (text.charCodeAt(text.length - 1) % 100) / 100,
      (text.split('').reduce((a, b) => a + b.charCodeAt(0), 0) % 100) / 100,
    ];

    // Generate colors
    const colors = [
      `#${Math.floor(vector[0] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[1] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[2] * 255).toString(16).padStart(2, '0')}`,
      `#${Math.floor(vector[1] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[2] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[3] * 255).toString(16).padStart(2, '0')}`,
      `#${Math.floor(vector[2] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[3] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[4] * 255).toString(16).padStart(2, '0')}`,
      `#${Math.floor(vector[3] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[4] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[0] * 255).toString(16).padStart(2, '0')}`,
      `#${Math.floor(vector[4] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[0] * 255).toString(16).padStart(2, '0')}${Math.floor(vector[1] * 255).toString(16).padStart(2, '0')}`,
    ];

    res.json({
      success: true,
      data: { vector, colors },
    });
  } catch (error) {
    console.error('Error generating fingerprint:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate fingerprint',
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
    service: 'ai-service',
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
  console.error('AI service error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { details: err.message }),
  });
});

// ==================== SERVER STARTUP ====================

app.listen(port, () => {
  console.log(`✅ AI service listening on port ${port}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`⚡ Redis: connected`);
  console.log(`🧠 Event processing: active`);
});

// Graceful shutdown
const gracefulShutdown = async () => {
  console.log('\n🛑 Shutting down gracefully...');
  
  try {
    await sub.unsubscribe();
    await sub.quit();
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
