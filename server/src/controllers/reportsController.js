import {
  getDailyReport,
  getMonthlyReport,
  getMonthToDateReport,
} from '../services/reportsService.js';
import { AppError } from '../utils/appError.js';
import { getTodayDateString, isValidDateString } from '../utils/dateUtils.js';

function resolveReportDate(queryDate) {
  if (!queryDate) {
    return getTodayDateString();
  }
  if (!isValidDateString(queryDate)) {
    throw new AppError('Please provide a valid date in YYYY-MM-DD format.', 400);
  }
  return queryDate;
}

export async function dailyReport(req, res, next) {
  try {
    const dateStr = resolveReportDate(req.query.date);
    const report = await getDailyReport(req.user.id, dateStr);
    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

export async function monthToDateReport(req, res, next) {
  try {
    const dateStr = resolveReportDate(req.query.date);
    const report = await getMonthToDateReport(req.user.id, dateStr);
    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

export async function monthlyReport(req, res, next) {
  try {
    const dateStr = resolveReportDate(req.query.date);
    const report = await getMonthlyReport(req.user.id, dateStr);
    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
}
