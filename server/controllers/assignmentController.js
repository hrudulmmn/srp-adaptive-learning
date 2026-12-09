import Activity from '../models/Activity.js';
import Assignment from '../models/Assignment.js';
import User from '../models/User.js';
import { accessibleStudentIds, assertStudentAccess } from '../utils/access.js';
import { ApiError, asyncHandler } from '../utils/http.js';

const populate = (query) =>
  query
    .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } })
    .populate('activityId')
    .populate('assignedBy', 'name');

export const createAssignment = asyncHandler(async (req, res) => {
  const { studentId, activityId } = req.body;
  if (!studentId || !activityId) throw new ApiError(400, 'Choose a student and an activity');

  const profile = await assertStudentAccess(req.user, studentId);
  if (req.user.role !== 'admin' && String(profile.assignedTeacher) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only assign activities to your own students');
  }
  const activity = await Activity.findById(activityId);
  if (!activity) throw new ApiError(404, 'Activity not found');
  const creator = String(activity.createdBy);
  const adminOwned =
    req.user.role === 'teacher' ? await User.exists({ _id: creator, role: 'admin' }) : false;
  const canUse =
    req.user.role === 'admin' ||
    activity.isPlatform ||
    creator === String(req.user._id) ||
    Boolean(adminOwned);
  if (!canUse) {
    throw new ApiError(403, 'You can only assign platform activities or your own activities');
  }

  const active = await Assignment.findOne({ studentId, activityId, status: 'assigned' });
  if (active) throw new ApiError(409, 'This activity is already assigned to the student');

  const assignment = await Assignment.create({
    studentId,
    activityId,
    assignedBy: req.user._id,
  });
  res.status(201).json({ assignment: await populate(Assignment.findById(assignment._id)) });
});

export const listAssignments = asyncHandler(async (req, res) => {
  const ids = await accessibleStudentIds(req.user);
  if (!ids.length) return res.json({ assignments: [] });

  const filter = { studentId: { $in: ids } };
  if (req.query.studentId) {
    if (!ids.map(String).includes(String(req.query.studentId))) {
      throw new ApiError(403, 'You do not have access to this student');
    }
    filter.studentId = req.query.studentId;
  }
  if (req.query.status) filter.status = req.query.status;

  const assignments = await populate(Assignment.find(filter).sort({ assignedAt: -1 }));
  res.json({ assignments });
});

export const listStudentAssignments = asyncHandler(async (req, res) => {
  await assertStudentAccess(req.user, req.params.studentId);
  const assignments = await populate(
    Assignment.find({ studentId: req.params.studentId }).sort({ assignedAt: -1 })
  );
  res.json({ assignments });
});

export const getAssignment = asyncHandler(async (req, res) => {
  const assignment = await populate(Assignment.findById(req.params.id));
  if (!assignment) throw new ApiError(404, 'Assignment not found');
  await assertStudentAccess(req.user, assignment.studentId?._id || assignment.studentId);
  res.json({ assignment });
});
