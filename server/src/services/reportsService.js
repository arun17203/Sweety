import prisma from '../config/prisma.js';
import {
  formatDateOnly,
  getMonthToDateRange,
  getPreviousMonthRange,
  parseDateOnly,
} from '../utils/dateUtils.js';
import { ALLOWED_SLOTS } from '../utils/validation.js';

const SLOT_ORDER = new Map(ALLOWED_SLOTS.map((slot, index) => [slot, index]));

function computeSummary(readings) {
  const count = readings.length;
  if (count === 0) {
    return {
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    };
  }

  let highest = readings[0].value;
  let lowest = readings[0].value;
  let sum = 0;

  for (const reading of readings) {
    if (reading.value > highest) highest = reading.value;
    if (reading.value < lowest) lowest = reading.value;
    sum += reading.value;
  }

  const average = Math.round((sum / count) * 10) / 10;

  return {
    highest,
    lowest,
    average,
    count,
  };
}

export async function getDailyReport(userId, dateStr) {
  const targetDate = parseDateOnly(dateStr);

  const readings = await prisma.reading.findMany({
    where: {
      userId,
      date: targetDate,
    },
  });

  const sortedReadings = [...readings]
    .sort((a, b) => (SLOT_ORDER.get(a.slot) ?? 99) - (SLOT_ORDER.get(b.slot) ?? 99))
    .map((reading) => ({
      id: reading.id,
      date: formatDateOnly(reading.date),
      slot: reading.slot,
      value: reading.value,
    }));

  const summary = computeSummary(sortedReadings);

  return {
    date: dateStr,
    ...summary,
    readings: sortedReadings,
  };
}

export async function getMonthToDateReport(userId, dateStr) {
  const { startDateStr, endDateStr, startDate, endDate } = getMonthToDateRange(dateStr);

  const readings = await prisma.reading.findMany({
    where: {
      userId,
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    select: {
      value: true,
    },
  });

  const summary = computeSummary(readings);

  return {
    startDate: startDateStr,
    endDate: endDateStr,
    ...summary,
  };
}

export async function getMonthlyReport(userId, dateStr) {
  const { startDateStr, endDateStr, startDate, endDate } = getPreviousMonthRange(dateStr);

  const readings = await prisma.reading.findMany({
    where: {
      userId,
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    select: {
      value: true,
    },
  });

  const summary = computeSummary(readings);

  return {
    startDate: startDateStr,
    endDate: endDateStr,
    ...summary,
  };
}
