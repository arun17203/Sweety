import { ALLOWED_SLOTS, getTodayDateString } from './constants.js';

export function validateReadingForm({ date, slot, value }) {
  if (!date) {
    return 'Please select a valid date.';
  }

  if (date > getTodayDateString()) {
    return 'Date cannot be in the future.';
  }

  if (!ALLOWED_SLOTS.includes(slot)) {
    return 'Please select a valid time slot.';
  }

  const rawValue = value === undefined || value === null ? '' : String(value).trim();
  if (!rawValue) {
    return 'Please enter a glucose value.';
  }

  if (!/^-?\d+$/.test(rawValue)) {
    return 'Value must be between 40 and 600 mg/dl.';
  }

  const num = Number(rawValue);
  if (!Number.isInteger(num) || num < 40 || num > 600) {
    return 'Value must be between 40 and 600 mg/dl.';
  }

  return '';
}
