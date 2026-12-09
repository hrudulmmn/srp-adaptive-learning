import { Router } from 'express';
import {
  createTeacher,
  listUsers,
  resetPassword,
  updateUser,
} from '../controllers/adminController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(protect, requireRole('admin'));
router.get('/users', listUsers);
router.post('/users', createTeacher);
router.patch('/users/:id', updateUser);
router.patch('/users/:id/password', resetPassword);

export default router;
