import { Router } from 'express';
import {
  createAssignment,
  getAssignment,
  listAssignments,
  listStudentAssignments,
} from '../controllers/assignmentController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.post('/', requireRole('teacher', 'admin'), createAssignment);
router.get('/', listAssignments);
router.get('/student/:studentId', listStudentAssignments);
router.get('/:id', getAssignment);

export default router;
