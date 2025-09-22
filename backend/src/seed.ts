import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create default admin user
  const hashedPassword = await bcrypt.hash('password', 10);
  
  const adminUser = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
    },
  });

  console.log('✅ Created admin user:', adminUser.username);

  // Create sample cameras
  const sampleCameras = [
    {
      name: 'Front Door Camera',
      rtspUrl: 'rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov',
      location: 'Main Entrance',
      userId: adminUser.id,
    },
    {
      name: 'Parking Lot Camera',
      rtspUrl: 'rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov',
      location: 'Parking Area',
      userId: adminUser.id,
    },
    {
      name: 'Office Camera',
      rtspUrl: 'rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov',
      location: 'Office Building',
      userId: adminUser.id,
    },
  ];

  for (const cameraData of sampleCameras) {
    const camera = await prisma.camera.upsert({
      where: { 
        name_userId: {
          name: cameraData.name,
          userId: cameraData.userId,
        }
      },
      update: {},
      create: cameraData,
    });
    console.log('✅ Created camera:', camera.name);
  }

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
