import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

function toUtcDate(daysAgo) {
  const now = new Date();
  const localMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
  return new Date(
    Date.UTC(localMidnight.getFullYear(), localMidnight.getMonth(), localMidnight.getDate())
  );
}

function toPreviousMonthDate(day) {
  const now = new Date();
  const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  const monthIndex = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
  return new Date(Date.UTC(year, monthIndex, day));
}

async function main() {
  const demoEmail = 'demo@sweety.app';
  const passwordHash = await bcrypt.hash('DemoPass123!', 10);

  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {
      name: 'Demo Patient',
      passwordHash,
    },
    create: {
      name: 'Demo Patient',
      email: demoEmail,
      passwordHash,
    },
  });

  const sampleReadings = [
    { date: toUtcDate(0), slot: 'Morning (fasting)', value: 98 },
    { date: toUtcDate(0), slot: 'After breakfast', value: 136 },
    { date: toUtcDate(1), slot: 'Morning (fasting)', value: 94 },
    { date: toUtcDate(1), slot: 'After breakfast', value: 142 },
    { date: toUtcDate(1), slot: 'After lunch', value: 155 },
    { date: toUtcDate(1), slot: 'After dinner', value: 129 },
    { date: toUtcDate(2), slot: 'Morning (fasting)', value: 102 },
    { date: toUtcDate(2), slot: 'After lunch', value: 148 },
    { date: toPreviousMonthDate(5), slot: 'Morning (fasting)', value: 96 },
    { date: toPreviousMonthDate(5), slot: 'After lunch', value: 144 },
    { date: toPreviousMonthDate(15), slot: 'After breakfast', value: 138 },
    { date: toPreviousMonthDate(20), slot: 'After dinner', value: 124 },
  ];

  for (const reading of sampleReadings) {
    await prisma.reading.upsert({
      where: {
        userId_date_slot: {
          userId: user.id,
          date: reading.date,
          slot: reading.slot,
        },
      },
      update: {
        value: reading.value,
      },
      create: {
        userId: user.id,
        date: reading.date,
        slot: reading.slot,
        value: reading.value,
      },
    });
  }

  console.log(`Seeded demo user (${demoEmail}) with ${sampleReadings.length} sample readings.`);
}

main()
  .catch((error) => {
    console.error('Failed to seed database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
