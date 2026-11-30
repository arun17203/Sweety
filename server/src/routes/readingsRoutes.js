import { Router } from 'express';
import {
  createReading,
  deleteReading,
  getReadings,
  updateReading,
} from '../controllers/readingsController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', getReadings);
router.post('/', createReading);
router.put('/:id', updateReading);
router.delete('/:id', deleteReading);

export default router;
