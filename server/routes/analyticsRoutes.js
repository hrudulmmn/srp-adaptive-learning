import { Router } from 'express';
import { getStudentAnalytics } from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.get('/student/:studentId', getStudentAnalytics);

export default router;
