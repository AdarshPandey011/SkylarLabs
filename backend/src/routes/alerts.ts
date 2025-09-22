import { Hono } from 'hono';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth';

const prisma = new PrismaClient();

const alerts = new Hono();

// Apply authentication middleware to all routes except POST (used by worker)
alerts.use('*', (c, next) => {
  if (c.req.method === 'POST' && c.req.url.includes('/api/alerts')) {
    // Skip auth for worker POST requests
    return next();
  }
  return authenticateToken(c, next);
});

const createAlertSchema = z.object({
  cameraId: z.string(),
  confidence: z.number().min(0).max(1),
  boundingBox: z.object({
    x: z.number(),
    y: z.number(),
    width: z.number(),
    height: z.number(),
  }),
  frameUrl: z.string().url().optional(),
});

// Get alerts for user
alerts.get('/', async (c) => {
  try {
    // Use the global prisma client
    const user = c.get('user');
    
    const page = parseInt(c.req.query('page') || '1');
    const limit = parseInt(c.req.query('limit') || '20');
    const cameraId = c.req.query('cameraId');
    
    const skip = (page - 1) * limit;

    const where: any = { userId: user.id };
    if (cameraId) {
      where.cameraId = cameraId;
    }

    const [alerts, total] = await Promise.all([
      prisma.alert.findMany({
        where,
        include: {
          camera: {
            select: {
              id: true,
              name: true,
              location: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.alert.count({ where }),
    ]);

    return c.json({
      alerts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get alerts for specific camera
alerts.get('/camera/:cameraId', async (c) => {
  try {
    // Use the global prisma client
    const user = c.get('user');
    const cameraId = c.req.param('cameraId');
    
    const limit = parseInt(c.req.query('limit') || '10');

    // Verify camera belongs to user
    const camera = await prisma.camera.findFirst({
      where: {
        id: cameraId,
        userId: user.id,
      },
    });

    if (!camera) {
      return c.json({ error: 'Camera not found' }, 404);
    }

    const alerts = await prisma.alert.findMany({
      where: {
        cameraId,
        userId: user.id,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return c.json(alerts);
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Create new alert (used by worker)
alerts.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const data = createAlertSchema.parse(body);
    // Use the global prisma client

    // Verify camera exists
    const camera = await prisma.camera.findUnique({
      where: { id: data.cameraId },
    });

    if (!camera) {
      return c.json({ error: 'Camera not found' }, 404);
    }

    const alert = await prisma.alert.create({
      data: {
        ...data,
        userId: camera.userId,
      },
      include: {
        camera: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
      },
    });

    // Broadcast alert to WebSocket clients
    const wsManager = (c.env as any).wsManager;
    if (wsManager) {
      wsManager.broadcastAlert(alert);
    }

    return c.json(alert, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input', details: error.errors }, 400);
    }
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get alert statistics
alerts.get('/stats', async (c) => {
  try {
    // Use the global prisma client
    const user = c.get('user');
    
    const cameraId = c.req.query('cameraId');
    const hours = parseInt(c.req.query('hours') || '24');
    
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);

    const where: any = {
      userId: user.id,
      createdAt: { gte: since },
    };
    
    if (cameraId) {
      where.cameraId = cameraId;
    }

    const [totalAlerts, alertsByCamera] = await Promise.all([
      prisma.alert.count({ where }),
      prisma.alert.groupBy({
        by: ['cameraId'],
        where,
        _count: { cameraId: true },
      }),
    ]);

    return c.json({
      totalAlerts,
      alertsByCamera,
      timeRange: { hours, since },
    });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export default alerts;
