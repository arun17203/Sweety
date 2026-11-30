import { AppError } from './appError.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Returns today's local calendar date formatted as YYYY-MM-DD.
 */
export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validates that a string is a real YYYY-MM-DD calendar date.
 */
export function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) {
    return false;
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

/**
 * Converts a validated YYYY-MM-DD string into a UTC midnight Date for PostgreSQL DATE columns.
 */
export function parseDateOnly(dateStr) {
  if (!isValidDateString(dateStr)) {
    throw new AppError('Please provide a valid date in YYYY-MM-DD format.', 400);
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Formats a Prisma DATE value (UTC midnight Date) back into YYYY-MM-DD without timezone drift.
 */
export function formatDateOnly(dateValue) {
  return dateValue.toISOString().slice(0, 10);
}

/**
 * Returns start and end Date objects and YYYY-MM-DD strings from the 1st of the month through dateStr.
 */
export function getMonthToDateRange(dateStr) {
  const endDate = parseDateOnly(dateStr);
  const [year, month] = dateStr.split('-');
  const startDateStr = `${year}-${month}-01`;
  const startDate = parseDateOnly(startDateStr);

  return {
    startDateStr,
    endDateStr: dateStr,
    startDate,
    endDate,
  };
}

/**
 * Returns start and end Date objects and YYYY-MM-DD strings for the entire previous calendar month.
 * Handles January -> previous December and leap years accurately.
 */
export function getPreviousMonthRange(dateStr) {
  if (!isValidDateString(dateStr)) {
    throw new AppError('Please provide a valid date in YYYY-MM-DD format.', 400);
  }

  const [year, month] = dateStr.split('-').map(Number);
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const lastDayOfPrevMonth = new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate();

  const paddedMonth = String(prevMonth).padStart(2, '0');
  const paddedLastDay = String(lastDayOfPrevMonth).padStart(2, '0');

  const startDateStr = `${prevYear}-${paddedMonth}-01`;
  const endDateStr = `${prevYear}-${paddedMonth}-${paddedLastDay}`;

  return {
    startDateStr,
    endDateStr,
    startDate: parseDateOnly(startDateStr),
    endDate: parseDateOnly(endDateStr),
  };
}
