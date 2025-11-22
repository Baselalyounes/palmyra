import express, { Request, Response } from 'express';
import { createProxyMiddleware, Options } from 'http-proxy-middleware';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import * as dotenv from 'dotenv';

dotenv.config();

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per windowMs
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

// Service URLs from environment or defaults for Docker
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://user-service:5001';
const CONTENT_SERVICE_URL = process.env.CONTENT_SERVICE_URL || 'http://content-service:5002';
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://ai-service:5003';

// Proxy configuration
const proxyOptions: Options = {
  changeOrigin: true,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error',
  onError: (err, req, res) => {
    console.error('Proxy error:', err);
    (res as Response).status(502).json({
      success: false,
      error: 'Bad Gateway - Service unavailable',
      code: 'SERVICE_UNAVAILABLE',
    });
  },
  onProxyReq: (proxyReq, req, res) => {
    // Forward original IP
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    proxyReq.setHeader('X-Forwarded-For', clientIp as string);
    
    // Forward authorization header
    if (req.headers.authorization) {
      proxyReq.setHeader('Authorization', req.headers.authorization);
    }
  },
};

// Proxy routes to microservices
app.use('/api/users', createProxyMiddleware({
  ...proxyOptions,
  target: USER_SERVICE_URL,
  pathRewrite: { '^/api/users': '' },
}));

app.use('/api/content', createProxyMiddleware({
  ...proxyOptions,
  target: CONTENT_SERVICE_URL,
  pathRewrite: { '^/api/content': '' },
}));

app.use('/api/ai', createProxyMiddleware({
  ...proxyOptions,
  target: AI_SERVICE_URL,
  pathRewrite: { '^/api/ai': '' },
}));

// Health check endpoint
app.get('/health', async (_req: Request, res: Response) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'gateway',
    version: '2.0.0',
    upstreamServices: {
      userService: USER_SERVICE_URL,
      contentService: CONTENT_SERVICE_URL,
      aiService: AI_SERVICE_URL,
    },
  };

  res.json(health);
});

// API info endpoint
app.get('/api', (_req: Request, res: Response) => {
  res.json({
    name: 'Palmera API Gateway',
    version: '2.0.0',
    endpoints: {
      users: '/api/users',
      content: '/api/content',
      ai: '/api/ai',
    },
    documentation: '/api/docs',
  });
});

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
  console.error('Gateway error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { details: err.message }),
  });
});

const port = process.env.PORT || 4000;

app.listen(port, () => {
  console.log(`✅ Gateway running on port ${port}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 User Service: ${USER_SERVICE_URL}`);
  console.log(`🔗 Content Service: ${CONTENT_SERVICE_URL}`);
  console.log(`🔗 AI Service: ${AI_SERVICE_URL}`);
});
