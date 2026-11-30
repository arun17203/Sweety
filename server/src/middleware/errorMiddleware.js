import { AppError } from '../utils/appError.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body.',
    });
  }

  if (err?.code === 'P2002') {
    return res.status(409).json({
      success: false,
      message: 'A duplicate record already exists.',
    });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: 'Requested record was not found.',
    });
  }

  console.error('Unhandled server error:', err?.message || err);

  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred. Please try again later.',
  });
}
