import { Router } from 'express';
import {
  createStudent,
  getStudent,
  listStudents,
  updateStudent,
} from '../controllers/studentController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.get('/', listStudents);
router.post('/', requireRole('teacher', 'admin'), createStudent);
router.get('/:id', getStudent);
router.put('/:id', requireRole('teacher', 'admin'), updateStudent);

export default router;
