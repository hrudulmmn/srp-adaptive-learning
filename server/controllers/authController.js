import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/http.js';

const signToken = (user) =>
  jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

async function present(user) {
  const data = user.toJSON();
  if (user.role === 'student') {
    const profile = await StudentProfile.findOne({ userId: user._id });
    data.profileId = profile?._id || null;
  }
  return data;
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name?.trim() || !email?.trim()) throw new ApiError(400, 'Name and email are required');
  if (!password || password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters');
  }
  if (role !== 'teacher') {
    throw new ApiError(400, 'Public registration is for teachers. Student accounts are created by their teacher.');
  }

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash: await bcrypt.hash(password, 10),
    role,
  });

  res.status(201).json({ token: signToken(user), user: await present(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (user && !user.active) {
    throw new ApiError(403, 'This account has been deactivated. Ask an administrator for help.');
  }
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!valid) throw new ApiError(401, 'Email or password is incorrect');

  res.json({ token: signToken(user), user: await present(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: await present(req.user) });
});
