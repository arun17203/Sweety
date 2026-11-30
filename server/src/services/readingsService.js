import prisma from '../config/prisma.js';
import { AppError } from '../utils/appError.js';
import { formatDateOnly, parseDateOnly } from '../utils/dateUtils.js';
import { ALLOWED_SLOTS } from '../utils/validation.js';

const MAX_READINGS_PER_DAY = 4;

const SLOT_ORDER = new Map(ALLOWED_SLOTS.map((slot, index) => [slot, index]));

function formatReading(reading) {
  return {
    id: reading.id,
    userId: reading.userId,
    date: formatDateOnly(reading.date),
    slot: reading.slot,
    value: reading.value,
    createdAt: reading.createdAt,
    updatedAt: reading.updatedAt,
  };
}

export function sortReadingsByDateAndSlot(readings) {
  return [...readings].sort((a, b) => {
    const dateA = typeof a.date === 'string' ? a.date : formatDateOnly(a.date);
    const dateB = typeof b.date === 'string' ? b.date : formatDateOnly(b.date);

    if (dateA !== dateB) {
      return dateB.localeCompare(dateA);
    }

    const orderA = SLOT_ORDER.get(a.slot) ?? 99;
    const orderB = SLOT_ORDER.get(b.slot) ?? 99;
    return orderA - orderB;
  });
}

export async function listReadingsForUser(userId, dateFilter) {
  const where = { userId };
  if (dateFilter) {
    where.date = parseDateOnly(dateFilter);
  }

  const readings = await prisma.reading.findMany({
    where,
    orderBy: [{ date: 'desc' }, { id: 'asc' }],
  });

  return sortReadingsByDateAndSlot(readings.map(formatReading));
}

export async function createReadingForUser(userId, { date, slot, value }) {
  const dateObj = parseDateOnly(date);

  const created = await prisma.$transaction(async (tx) => {
    // Lock the user row so simultaneous requests for the same user cannot bypass the daily limit.
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;

    const existingReadings = await tx.reading.findMany({
      where: { userId, date: dateObj },
      select: { id: true, slot: true },
    });

    if (existingReadings.length >= MAX_READINGS_PER_DAY) {
      throw new AppError('You can add only 4 readings per day.', 400);
    }

    const duplicateSlot = existingReadings.find((item) => item.slot === slot);
    if (duplicateSlot) {
      throw new AppError(`You already have an ${slot} reading for this date.`, 409);
    }

    return tx.reading.create({
      data: {
        userId,
        date: dateObj,
        slot,
        value,
      },
    });
  });

  return formatReading(created);
}

export async function updateReadingForUser(userId, readingId, { date, slot, value }) {
  const dateObj = parseDateOnly(date);

  const updated = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;

    const existing = await tx.reading.findUnique({
      where: { id: readingId },
    });

    if (!existing) {
      throw new AppError('Reading not found.', 404);
    }

    if (existing.userId !== userId) {
      throw new AppError('You do not have permission to edit this reading.', 403);
    }

    const sameDayReadings = await tx.reading.findMany({
      where: {
        userId,
        date: dateObj,
        id: { not: readingId },
      },
      select: { id: true, slot: true },
    });

    if (sameDayReadings.length >= MAX_READINGS_PER_DAY) {
      throw new AppError('You can add only 4 readings per day.', 400);
    }

    const duplicateSlot = sameDayReadings.find((item) => item.slot === slot);
    if (duplicateSlot) {
      throw new AppError(`You already have an ${slot} reading for this date.`, 409);
    }

    return tx.reading.update({
      where: { id: readingId },
      data: {
        date: dateObj,
        slot,
        value,
      },
    });
  });

  return formatReading(updated);
}

export async function deleteReadingForUser(userId, readingId) {
  const existing = await prisma.reading.findUnique({
    where: { id: readingId },
  });

  if (!existing) {
    throw new AppError('Reading not found.', 404);
  }

  if (existing.userId !== userId) {
    throw new AppError('You do not have permission to delete this reading.', 403);
  }

  await prisma.reading.delete({
    where: { id: readingId },
  });
}
