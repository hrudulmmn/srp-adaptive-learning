import { Router } from 'express';
import {
  createSession,
  getSession,
  listStudentSessions,
} from '../controllers/sessionController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.post('/', requireRole('student'), createSession);
router.get('/student/:studentId', listStudentSessions);
router.get('/:id', getSession);

export default router;
