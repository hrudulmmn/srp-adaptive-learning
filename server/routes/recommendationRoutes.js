import { Router } from 'express';
import {
  listRecommendations,
  listStudentRecommendations,
  reviewRecommendation,
} from '../controllers/recommendationController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.get('/', listRecommendations);
router.get('/student/:studentId', listStudentRecommendations);
router.patch('/:id', requireRole('teacher', 'admin'), reviewRecommendation);

export default router;
