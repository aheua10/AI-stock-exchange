import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const traderPassword = await bcrypt.hash('trader123', 10);
  const viewerPassword = await bcrypt.hash('viewer123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: adminPassword,
      role: 'admin',
      status: 'active',
    },
  });

  const trader = await prisma.user.upsert({
    where: { email: 'trader@example.com' },
    update: {},
    create: {
      email: 'trader@example.com',
      password: traderPassword,
      role: 'trader',
      status: 'active',
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@example.com' },
    update: {},
    create: {
      email: 'viewer@example.com',
      password: viewerPassword,
      role: 'viewer',
      status: 'active',
    },
  });

  // Create entitlements
  await prisma.entitlement.upsert({
    where: { id: 'admin-entitlement' },
    update: {},
    create: {
      id: 'admin-entitlement',
      userId: admin.id,
      plan: 'enterprise',
      active: true,
    },
  });

  await prisma.entitlement.upsert({
    where: { id: 'trader-entitlement' },
    update: {},
    create: {
      id: 'trader-entitlement',
      userId: trader.id,
      plan: 'pro',
      active: true,
    },
  });

  await prisma.entitlement.upsert({
    where: { id: 'viewer-entitlement' },
    update: {},
    create: {
      id: 'viewer-entitlement',
      userId: viewer.id,
      plan: 'free',
      active: true,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('Test users created:');
  console.log('- admin@example.com (password: admin123)');
  console.log('- trader@example.com (password: trader123)');
  console.log('- viewer@example.com (password: viewer123)');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
