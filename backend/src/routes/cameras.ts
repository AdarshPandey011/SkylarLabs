import { Hono } from 'hono';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth';

const prisma = new PrismaClient();

const cameras = new Hono();

// Apply authentication middleware to all routes
cameras.use('*', authenticateToken);

const createCameraSchema = z.object({
  name: z.string().min(1).max(100),
  rtspUrl: z.string().url(),
  location: z.string().optional(),
});

const updateCameraSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  rtspUrl: z.string().url().optional(),
  location: z.string().optional(),
  isEnabled: z.boolean().optional(),
});

// Get all cameras for user
cameras.get('/', async (c) => {
  try {
    // Use the global prisma client
    const user = c.get('user');

    const cameras = await prisma.camera.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    return c.json(cameras);
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get single camera
cameras.get('/:id', async (c) => {
  try {
    // Use the global prisma client
    const user = c.get('user');
    const cameraId = c.req.param('id');

    const camera = await prisma.camera.findFirst({
      where: {
        id: cameraId,
        userId: user.id,
      },
    });

    if (!camera) {
      return c.json({ error: 'Camera not found' }, 404);
    }

    return c.json(camera);
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Create new camera
cameras.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const data = createCameraSchema.parse(body);
    // Use the global prisma client
    const user = c.get('user');

    const camera = await prisma.camera.create({
      data: {
        ...data,
        userId: user.id,
      },
    });

    return c.json(camera, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input', details: error.errors }, 400);
    }
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Update camera
cameras.put('/:id', async (c) => {
  try {
    const body = await c.req.json();
    const data = updateCameraSchema.parse(body);
    // Use the global prisma client
    const user = c.get('user');
    const cameraId = c.req.param('id');

    const camera = await prisma.camera.findFirst({
      where: {
        id: cameraId,
        userId: user.id,
      },
    });

    if (!camera) {
      return c.json({ error: 'Camera not found' }, 404);
    }

    const updatedCamera = await prisma.camera.update({
      where: { id: cameraId },
      data,
    });

    return c.json(updatedCamera);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input', details: error.errors }, 400);
    }
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Delete camera
cameras.delete('/:id', async (c) => {
  try {
    // Use the global prisma client
    const user = c.get('user');
    const cameraId = c.req.param('id');

    const camera = await prisma.camera.findFirst({
      where: {
        id: cameraId,
        userId: user.id,
      },
    });

    if (!camera) {
      return c.json({ error: 'Camera not found' }, 404);
    }

    await prisma.camera.delete({
      where: { id: cameraId },
    });

    return c.json({ message: 'Camera deleted successfully' });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Start camera stream
cameras.post('/:id/start', async (c) => {
  try {
    // Use the global prisma client
    const user = c.get('user');
    const cameraId = c.req.param('id');

    const camera = await prisma.camera.findFirst({
      where: {
        id: cameraId,
        userId: user.id,
      },
    });

    if (!camera) {
      return c.json({ error: 'Camera not found' }, 404);
    }

    if (!camera.isEnabled) {
      return c.json({ error: 'Camera is disabled' }, 400);
    }

    // Update camera status
    await prisma.camera.update({
      where: { id: cameraId },
      data: { isStreaming: true },
    });

    // Notify worker to start processing
    const workerUrl = process.env.WORKER_URL || 'http://worker:8080';
    try {
      const response = await fetch(`${workerUrl}/api/cameras/${cameraId}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rtspUrl: camera.rtspUrl,
          cameraId: camera.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Worker request failed');
      }
    } catch (error) {
      // Revert camera status if worker request fails
      await prisma.camera.update({
        where: { id: cameraId },
        data: { isStreaming: false },
      });
      return c.json({ error: 'Failed to start camera stream' }, 500);
    }

    return c.json({ message: 'Camera stream started' });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Stop camera stream
cameras.post('/:id/stop', async (c) => {
  try {
    // Use the global prisma client
    const user = c.get('user');
    const cameraId = c.req.param('id');

    const camera = await prisma.camera.findFirst({
      where: {
        id: cameraId,
        userId: user.id,
      },
    });

    if (!camera) {
      return c.json({ error: 'Camera not found' }, 404);
    }

    // Update camera status
    await prisma.camera.update({
      where: { id: cameraId },
      data: { isStreaming: false },
    });

    // Notify worker to stop processing
    const workerUrl = process.env.WORKER_URL || 'http://worker:8080';
    try {
      await fetch(`${workerUrl}/api/cameras/${cameraId}/stop`, {
        method: 'POST',
      });
    } catch (error) {
      console.error('Failed to notify worker:', error);
    }

    return c.json({ message: 'Camera stream stopped' });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export default cameras;
