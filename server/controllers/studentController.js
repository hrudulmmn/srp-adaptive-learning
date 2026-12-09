import bcrypt from 'bcryptjs';
import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';
import { assertStudentAccess, getOwnStudentProfile, serializeStudent } from '../utils/access.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { generateTemporaryPassword } from '../utils/password.js';

const populate = (query) =>
  query.populate('userId', 'name email').populate('assignedTeacher', 'name email');

async function loadStudent(id) {
  return populate(StudentProfile.findById(id));
}

async function resolveTeacher(req) {
  if (req.user.role === 'admin') {
    if (!req.body.assignedTeacher) {
      throw new ApiError(400, 'Choose the teacher who will support this student');
    }
    const teacher = await User.findOne({ _id: req.body.assignedTeacher, role: 'teacher', active: true });
    if (!teacher) throw new ApiError(400, 'Choose an active teacher');
    return teacher._id;
  }
  return req.user._id;
}

export const listStudents = asyncHandler(async (req, res) => {
  let filter;
  if (req.user.role === 'admin') filter = {};
  else if (req.user.role === 'teacher') filter = { assignedTeacher: req.user._id };
  else filter = { userId: req.user._id };

  const profiles = await populate(StudentProfile.find(filter).sort({ createdAt: 1 }));
  res.json({ students: profiles.map(serializeStudent) });
});

export const createStudent = asyncHandler(async (req, res) => {
  const { name, email, age, learningPreferences } = req.body;
  if (!name?.trim() || !email?.trim()) throw new ApiError(400, 'Name and email are required');
  const assignedTeacher = await resolveTeacher(req);

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const temporaryPassword = generateTemporaryPassword();
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash: await bcrypt.hash(temporaryPassword, 10),
    role: 'student',
    mustChangePassword: true,
  });

  try {
    await StudentProfile.create({
      userId: user._id,
      assignedTeacher,
      age: age || undefined,
      learningPreferences: learningPreferences || '',
    });
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }

  const profile = await loadStudent((await StudentProfile.findOne({ userId: user._id }))._id);
  res.status(201).json({
    student: serializeStudent(profile),
    temporaryPassword,
    message: 'Student account created. Share the temporary password securely; it will be shown only once.',
  });
});

export const getStudent = asyncHandler(async (req, res) => {
  if (req.user.role === 'student') {
    const own = await getOwnStudentProfile(req.user);
    if (String(own._id) !== String(req.params.id)) throw new ApiError(403, 'You can only view your own profile');
  }
  await assertStudentAccess(req.user, req.params.id);
  const profile = await loadStudent(req.params.id);
  res.json({ student: serializeStudent(profile) });
});

export const updateStudent = asyncHandler(async (req, res) => {
  const profile = await assertStudentAccess(req.user, req.params.id);
  if (!['teacher', 'admin'].includes(req.user.role)) {
    throw new ApiError(403, 'Only a teacher can edit this profile');
  }

  const { name, email, age, learningPreferences, assignedTeacher } = req.body;
  const user = await User.findById(profile.userId);
  if (!user) throw new ApiError(404, 'Student account not found');

  if (name?.trim()) user.name = name.trim();
  if (email?.trim()) user.email = email.toLowerCase().trim();
  await user.save();

  if (age !== undefined) profile.age = age === '' || age === null ? undefined : age;
  if (learningPreferences !== undefined) profile.learningPreferences = learningPreferences;
  if (req.user.role === 'admin' && assignedTeacher) {
    const teacher = await User.findOne({ _id: assignedTeacher, role: 'teacher', active: true });
    if (!teacher) throw new ApiError(400, 'Choose an active teacher');
    profile.assignedTeacher = teacher._id;
  }
  await profile.save();

  const updated = await loadStudent(profile._id);
  res.json({ student: serializeStudent(updated) });
});
