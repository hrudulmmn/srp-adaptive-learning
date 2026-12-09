import { Router } from 'express';
import {
  createActivity,
  deleteActivity,
  duplicateActivity,
  getActivity,
  listActivities,
  updateActivity,
} from '../controllers/activityController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(protect, requireRole('teacher', 'admin'));
router.post('/', createActivity);
router.get('/', listActivities);
router.get('/:id', getActivity);
router.post('/:id/duplicate', duplicateActivity);
router.put('/:id', updateActivity);
router.delete('/:id', deleteActivity);

export default router;
