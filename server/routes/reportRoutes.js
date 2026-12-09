import { Router } from 'express';
import {
  addFeedback,
  createReport,
  listChildReports,
  listReports,
} from '../controllers/reportController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.post('/', requireRole('student'), createReport);
router.get('/', listReports);
router.get('/child/:studentId', listChildReports);
router.patch('/:id/feedback', requireRole('teacher', 'admin'), addFeedback);

export default router;
