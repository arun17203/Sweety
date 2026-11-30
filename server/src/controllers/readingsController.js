import {
  createReadingForUser,
  deleteReadingForUser,
  listReadingsForUser,
  updateReadingForUser,
} from '../services/readingsService.js';
import { AppError } from '../utils/appError.js';
import { isValidDateString } from '../utils/dateUtils.js';
import { validateReadingInput } from '../utils/validation.js';

function parseReadingId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Invalid reading ID.', 400);
  }
  return id;
}

export async function getReadings(req, res, next) {
  try {
    const { date } = req.query;
    if (date !== undefined && date !== '' && !isValidDateString(date)) {
      throw new AppError('Please provide a valid date in YYYY-MM-DD format.', 400);
    }

    const readings = await listReadingsForUser(req.user.id, date || undefined);
    res.status(200).json({
      success: true,
      data: { readings },
    });
  } catch (error) {
    next(error);
  }
}

export async function createReading(req, res, next) {
  try {
    const validated = validateReadingInput(req.body || {});
    const reading = await createReadingForUser(req.user.id, validated);
    res.status(201).json({
      success: true,
      message: 'Reading added successfully.',
      data: { reading },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateReading(req, res, next) {
  try {
    const readingId = parseReadingId(req.params.id);
    const validated = validateReadingInput(req.body || {});
    const reading = await updateReadingForUser(req.user.id, readingId, validated);
    res.status(200).json({
      success: true,
      message: 'Reading updated successfully.',
      data: { reading },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteReading(req, res, next) {
  try {
    const readingId = parseReadingId(req.params.id);
    await deleteReadingForUser(req.user.id, readingId);
    res.status(200).json({
      success: true,
      message: 'Reading deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}
