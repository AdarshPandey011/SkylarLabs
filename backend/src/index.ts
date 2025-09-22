import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { PrismaClient } from '@prisma/client';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';

import authRoutes from './routes/auth';
import cameraRoutes from './routes/cameras';
import alertRoutes from './routes/alerts';
import { WebSocketManager } from './websocket';

const app = new Hono();
const prisma = new PrismaClient();

// Middleware
app.use('*', cors());
app.use('*', logger());

// Health check
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.route('/api/auth', authRoutes);
app.route('/api/cameras', cameraRoutes);
app.route('/api/alerts', alertRoutes);

// WebSocket server
const server = createServer();
const wss = new WebSocketServer({ server });
const wsManager = new WebSocketManager(wss);

// Make WebSocket manager available globally
(global as any).wsManager = wsManager;

// Start server
const port = process.env.PORT || 8000;

// Use Hono's built-in server
serve({
  fetch: app.fetch,
  port: Number(port),
}, (info) => {
  console.log(`🚀 Server running on port ${info.port}`);
  console.log(`📡 WebSocket server ready`);
});

// Start WebSocket server on a different port
const wsPort = 8001;
server.listen(wsPort, () => {
  console.log(`📡 WebSocket server running on port ${wsPort}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('🛑 Shutting down gracefully...');
  await prisma.$disconnect();
  server.close();
  process.exit(0);
});