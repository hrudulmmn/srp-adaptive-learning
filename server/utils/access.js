import StudentProfile from '../models/StudentProfile.js';
import { ApiError } from './http.js';

export async function getOwnStudentProfile(user) {
  const profile = await StudentProfile.findOne({ userId: user._id });
  if (!profile) throw new ApiError(404, 'Student profile not found');
  return profile;
}

export async function assertStudentAccess(user, studentId) {
  const profile = await StudentProfile.findById(studentId);
  if (!profile) throw new ApiError(404, 'Student not found');

  const allowed =
    user.role === 'admin' ||
    (user.role === 'teacher' && String(profile.assignedTeacher) === String(user._id)) ||
    (user.role === 'student' && String(profile.userId) === String(user._id));

  if (!allowed) throw new ApiError(403, 'You do not have access to this student');
  return profile;
}

export async function accessibleStudentIds(user) {
  if (user.role === 'admin') {
    return StudentProfile.find().distinct('_id');
  }
  if (user.role === 'teacher') {
    return StudentProfile.find({ assignedTeacher: user._id }).distinct('_id');
  }
  return StudentProfile.find({ userId: user._id }).distinct('_id');
}

export function serializeStudent(profile) {
  return {
    _id: profile._id,
    userId: profile.userId?._id || profile.userId,
    name: profile.userId?.name || '',
    email: profile.userId?.email || '',
    age: profile.age,
    learningPreferences: profile.learningPreferences,
    assignedTeacher: profile.assignedTeacher?._id || profile.assignedTeacher,
    createdAt: profile.createdAt,
  };
}
