import Assignment from '../models/Assignment.js';
import LearningSession from '../models/LearningSession.js';
import { assertStudentAccess, getOwnStudentProfile } from '../utils/access.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { recordSession } from '../services/sessionService.js';

async function activityFromAssignment({ studentId, assignmentId }) {
  const assignment = await Assignment.findOne({ _id: assignmentId, studentId })
    .sort({ assignedAt: -1 })
    .populate('activityId');
  if (!assignment?.activityId) {
    throw new ApiError(404, 'This activity has not been assigned to you');
  }
  return assignment.activityId;
}

export const createSession = asyncHandler(async (req, res) => {
  if (!req.body.assignmentId) throw new ApiError(400, 'Assignment is required');
  const profile = await getOwnStudentProfile(req.user);
  const studentId = profile._id;
  const activity = await activityFromAssignment({ studentId, assignmentId: req.body.assignmentId });

  const session = await recordSession({
    studentId,
    activity,
    environment: 'school',
    stepResults: req.body.stepResults,
    performance: req.body.performance,
    duration: req.body.duration,
    attempts: req.body.attempts,
    observations: req.body.observations,
    recordedBy: req.user._id,
  });

  res.status(201).json({ session, activity });
});

export const listStudentSessions = asyncHandler(async (req, res) => {
  await assertStudentAccess(req.user, req.params.studentId);
  const sessions = await LearningSession.find({ studentId: req.params.studentId })
    .sort({ completedAt: -1 })
    .limit(100)
    .populate('activityId', 'title coverImage category difficulty');
  res.json({ sessions });
});

export const getSession = asyncHandler(async (req, res) => {
  const session = await LearningSession.findById(req.params.id).populate('activityId');
  if (!session) throw new ApiError(404, 'Session not found');
  await assertStudentAccess(req.user, session.studentId);
  res.json({ session });
});
