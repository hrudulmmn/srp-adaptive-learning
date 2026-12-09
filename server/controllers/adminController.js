import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  const users = await User.find(filter)
    .select('name email role active createdAt')
    .sort({ role: 1, createdAt: 1 });
  res.json({ users });
});

export const createTeacher = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !email?.trim()) throw new ApiError(400, 'Name and email are required');
  if (!password || password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters');
  }

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash: await bcrypt.hash(password, 10),
    role: 'teacher',
  });

  res.status(201).json({ user });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  if (typeof req.body.active === 'boolean') {
    if (String(user._id) === String(req.user._id) && !req.body.active) {
      throw new ApiError(400, 'You cannot deactivate your own account');
    }
    user.active = req.body.active;
  }
  if (req.body.name?.trim()) user.name = req.body.name.trim();
  if (req.body.email?.trim()) user.email = req.body.email.toLowerCase().trim();
  await user.save();

  res.json({ user });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters');
  }
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  user.passwordHash = await bcrypt.hash(password, 10);
  await user.save();
  res.json({ message: 'Password updated' });
});
