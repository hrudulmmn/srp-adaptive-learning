import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { validatePassword } from '../utils/password.js';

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

export const register = asyncHandler(async (_req, _res) => {
  throw new ApiError(
    403,
    'Public registration is disabled. Ask an administrator for a teacher account.'
  );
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

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  if (!currentPassword || !newPassword || !confirmPassword) {
    throw new ApiError(400, 'Enter your current password, a new password and confirmation');
  }
  if (newPassword !== confirmPassword) {
    throw new ApiError(400, 'New password and confirmation do not match');
  }
  const strengthError = validatePassword(newPassword);
  if (strengthError) throw new ApiError(400, strengthError);

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user) throw new ApiError(404, 'Account not found');

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) throw new ApiError(401, 'Current password is incorrect');
  if (await bcrypt.compare(newPassword, user.passwordHash)) {
    throw new ApiError(400, 'Choose a new password that is different from the current one');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.mustChangePassword = false;
  await user.save();

  res.json({
    message: 'Password updated.',
    token: signToken(user),
    user: await present(user),
  });
});
