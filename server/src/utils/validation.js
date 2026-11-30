import { AppError } from './appError.js';
import { getTodayDateString, isValidDateString } from './dateUtils.js';

export const ALLOWED_SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegisterInput({ name, email, password }) {
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!trimmedName) {
    throw new AppError('Please enter your name.', 400);
  }
  if (!trimmedEmail) {
    throw new AppError('Please enter your email address.', 400);
  }
  if (!EMAIL_REGEX.test(trimmedEmail)) {
    throw new AppError('Please enter a valid email address.', 400);
  }
  if (!rawPassword || rawPassword.length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400);
  }

  return {
    name: trimmedName,
    email: trimmedEmail,
    password: rawPassword,
  };
}

export function validateLoginInput({ email, password }) {
  const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!trimmedEmail || !rawPassword) {
    throw new AppError('Please enter both email and password.', 400);
  }
  if (!EMAIL_REGEX.test(trimmedEmail)) {
    throw new AppError('Please enter a valid email address.', 400);
  }

  return {
    email: trimmedEmail,
    password: rawPassword,
  };
}

export function validateReadingInput({ date, slot, value }) {
  if (!date || !isValidDateString(date)) {
    throw new AppError('Please select a valid date.', 400);
  }

  const today = getTodayDateString();
  if (date > today) {
    throw new AppError('Date cannot be in the future.', 400);
  }

  if (!slot || !ALLOWED_SLOTS.includes(slot)) {
    throw new AppError('Please select a valid time slot.', 400);
  }

  const isMissingValue =
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '');

  if (isMissingValue) {
    throw new AppError('Please enter a glucose value.', 400);
  }

  let parsedValue;
  if (typeof value === 'number') {
    if (!Number.isInteger(value)) {
      throw new AppError('Value must be between 40 and 600 mg/dl.', 400);
    }
    parsedValue = value;
  } else if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^-?\d+$/.test(trimmed)) {
      throw new AppError('Value must be between 40 and 600 mg/dl.', 400);
    }
    parsedValue = Number(trimmed);
  } else {
    throw new AppError('Value must be between 40 and 600 mg/dl.', 400);
  }

  if (!Number.isInteger(parsedValue) || parsedValue < 40 || parsedValue > 600) {
    throw new AppError('Value must be between 40 and 600 mg/dl.', 400);
  }

  return {
    date,
    slot,
    value: parsedValue,
  };
}
