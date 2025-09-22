import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

describe('Authentication', () => {
  beforeAll(async () => {
    // Clean up test data
    await prisma.alert.deleteMany();
    await prisma.camera.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create a user with hashed password', async () => {
    const hashedPassword = await bcrypt.hash('testpassword', 10);
    
    const user = await prisma.user.create({
      data: {
        username: 'testuser',
        password: hashedPassword,
      },
    });

    expect(user.username).toBe('testuser');
    expect(user.password).not.toBe('testpassword');
    expect(await bcrypt.compare('testpassword', user.password)).toBe(true);
  });

  it('should not allow duplicate usernames', async () => {
    const hashedPassword = await bcrypt.hash('testpassword', 10);
    
    await prisma.user.create({
      data: {
        username: 'duplicateuser',
        password: hashedPassword,
      },
    });

    await expect(
      prisma.user.create({
        data: {
          username: 'duplicateuser',
          password: hashedPassword,
        },
      })
    ).rejects.toThrow();
  });
});
