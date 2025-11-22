import { WebSocketServer, WebSocket } from 'ws';
import Redis from 'ioredis';
import * as dotenv from 'dotenv';

dotenv.config();

const port = process.env.PORT || 5004;

// Initialize Redis
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const sub = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

redis.on('connect', () => {
  console.log('✅ Redis connected successfully');
});

redis.on('error', (err) => {
  console.error('❌ Redis connection error:', err);
});

// Create WebSocket server
const wss = new WebSocketServer({ 
  port: Number(port),
  perMessageDeflate: false,
  clientTracking: true,
});

// Store client metadata
interface ClientMetadata {
  id: string;
  connectedAt: Date;
  userId?: string;
  lastPing?: Date;
}

const clients = new Map<WebSocket, ClientMetadata>();

// ==================== WEBSOCKET HANDLERS ====================

wss.on('connection', (ws: WebSocket, req) => {
  const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  
  console.log(`🔌 New WebSocket connection: ${clientId} from ${clientIp}`);
  
  // Store client metadata
  clients.set(ws, {
    id: clientId,
    connectedAt: new Date(),
  });

  // Send welcome message
  ws.send(JSON.stringify({
    type: 'welcome',
    clientId,
    timestamp: new Date().toISOString(),
    message: 'Connected to Palmera WebSocket Service',
  }));

  // Handle incoming messages
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      const clientMeta = clients.get(ws);
      
      console.log(`📨 Message from ${clientMeta?.id}:`, message.type);

      // Handle different message types
      switch (message.type) {
        case 'ping':
          if (clientMeta) {
            clientMeta.lastPing = new Date();
          }
          ws.send(JSON.stringify({
            type: 'pong',
            timestamp: new Date().toISOString(),
          }));
          break;

        case 'auth':
          // Authenticate user with token
          if (clientMeta && message.token) {
            // TODO: Verify JWT token
            clientMeta.userId = message.userId;
            ws.send(JSON.stringify({
              type: 'auth_success',
              timestamp: new Date().toISOString(),
            }));
          }
          break;

        case 'subscribe':
          // Subscribe to specific channels
          ws.send(JSON.stringify({
            type: 'subscribed',
            channels: message.channels || [],
            timestamp: new Date().toISOString(),
          }));
          break;

        default:
          console.log(`⚠️  Unknown message type: ${message.type}`);
      }
    } catch (err) {
      console.error('❌ Error processing message:', err);
      ws.send(JSON.stringify({
        type: 'error',
        error: 'Invalid message format',
        timestamp: new Date().toISOString(),
      }));
    }
  });

  // Handle connection close
  ws.on('close', (code, reason) => {
    const clientMeta = clients.get(ws);
    console.log(`🔌 WebSocket disconnected: ${clientMeta?.id} (code: ${code}, reason: ${reason.toString()})`);
    clients.delete(ws);
  });

  // Handle errors
  ws.on('error', (error) => {
    const clientMeta = clients.get(ws);
    console.error(`❌ WebSocket error for ${clientMeta?.id}:`, error);
  });
});

// ==================== REDIS EVENT SUBSCRIPTION ====================

/**
 * Subscribe to Redis events and broadcast to WebSocket clients
 */
(async () => {
  try {
    await sub.subscribe('events');
    console.log('✅ Subscribed to Redis events channel');

    sub.on('message', (_channel, message) => {
      try {
        const evt = JSON.parse(message);
        
        // Broadcast event to all connected WebSocket clients
        const broadcastMessage = JSON.stringify({
          type: 'event',
          event: evt,
          timestamp: new Date().toISOString(),
        });

        let successCount = 0;
        let failCount = 0;

        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            try {
              client.send(broadcastMessage);
              successCount++;
            } catch (err) {
              console.error('❌ Error sending to client:', err);
              failCount++;
            }
          }
        });

        if (successCount > 0) {
          console.log(`📡 Broadcasted ${evt.name} to ${successCount} clients (${failCount} failed)`);
        }
      } catch (err) {
        console.error('❌ Error processing Redis event:', err);
      }
    });
  } catch (error) {
    console.error('❌ Failed to subscribe to Redis events:', error);
  }
})();

// ==================== HEARTBEAT ====================

/**
 * Ping all clients periodically to detect dead connections
 */
const heartbeatInterval = setInterval(() => {
  const now = new Date();
  let activeCount = 0;
  let deadCount = 0;

  wss.clients.forEach((ws) => {
    const clientMeta = clients.get(ws);
    
    if (ws.readyState === WebSocket.OPEN) {
      activeCount++;
      
      // Send heartbeat ping
      try {
        ws.send(JSON.stringify({
          type: 'heartbeat',
          timestamp: now.toISOString(),
        }));
      } catch (err) {
        console.error('❌ Error sending heartbeat:', err);
      }
    } else {
      deadCount++;
      if (clientMeta) {
        console.log(`💀 Removing dead connection: ${clientMeta.id}`);
        clients.delete(ws);
      }
    }
  });

  if (activeCount > 0 || deadCount > 0) {
    console.log(`💓 Heartbeat: ${activeCount} active, ${deadCount} dead connections`);
  }
}, 30000); // Every 30 seconds

// ==================== SERVER INFO ====================

console.log(`✅ WebSocket service listening on port ${port}`);
console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
console.log(`⚡ Redis: connected`);
console.log(`🔌 WebSocket: ready`);

// ==================== GRACEFUL SHUTDOWN ====================

const gracefulShutdown = async () => {
  console.log('\n🛑 Shutting down gracefully...');
  
  clearInterval(heartbeatInterval);

  // Close all WebSocket connections
  wss.clients.forEach((client) => {
    try {
      client.send(JSON.stringify({
        type: 'server_shutdown',
        message: 'Server is shutting down',
        timestamp: new Date().toISOString(),
      }));
      client.close(1000, 'Server shutdown');
    } catch (err) {
      console.error('❌ Error closing client:', err);
    }
  });

  // Close WebSocket server
  wss.close(() => {
    console.log('✅ WebSocket server closed');
  });

  // Close Redis connections
  try {
    await sub.unsubscribe();
    await sub.quit();
    await redis.quit();
    console.log('✅ Redis connections closed');
  } catch (error) {
    console.error('❌ Error closing Redis:', error);
  }

  console.log('✅ Cleanup completed');
  process.exit(0);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
