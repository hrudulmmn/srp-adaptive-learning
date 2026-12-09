import Assignment from '../models/Assignment.js';
import HomeReport from '../models/HomeReport.js';
import { PERFORMANCE_LEVELS } from '../models/LearningSession.js';
import StudentProfile from '../models/StudentProfile.js';
import { accessibleStudentIds, assertStudentAccess, getOwnStudentProfile } from '../utils/access.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { recordSession } from '../services/sessionService.js';

export const createReport = asyncHandler(async (req, res) => {
  const { activityId, stepResults, performance, attempts, duration, observations } = req.body;
  if (!activityId) throw new ApiError(400, 'Choose an activity');
  if (!PERFORMANCE_LEVELS.includes(performance)) {
    throw new ApiError(400, 'Choose how the activity went');
  }

  const profile = await getOwnStudentProfile(req.user);
  const studentId = profile._id;
  const assignment = await Assignment.findOne({ studentId, activityId }).populate('activityId');
  if (!assignment?.activityId) {
    throw new ApiError(400, 'This activity has not been assigned to you');
  }
  const activity = assignment.activityId;

  const session = await recordSession({
    studentId,
    activity,
    environment: 'home',
    stepResults,
    performance,
    attempts,
    duration,
    observations,
    recordedBy: req.user._id,
  });

  const report = await HomeReport.create({
    studentId,
    submittedBy: req.user._id,
    activityId: activity._id,
    learningSessionId: session._id,
    performance: session.performance,
    stepResults: session.stepResults.map((step) => ({
      stepOrder: step.stepOrder,
      title: step.title,
      completed: step.completed,
      assistanceType: step.assistanceType,
      attempts: step.attempts,
      timeTaken: step.timeTaken,
      helpRequests: step.helpRequests,
    })),
    observations: session.observations,
    submittedAt: session.completedAt,
  });

  const populated = await HomeReport.findById(report._id)
    .populate('activityId', 'title coverImage category difficulty')
    .populate('submittedBy', 'name');

  res.status(201).json({ report: populated, session });
});

export const listChildReports = asyncHandler(async (req, res) => {
  await assertStudentAccess(req.user, req.params.studentId);
  const reports = await HomeReport.find({ studentId: req.params.studentId })
    .sort({ submittedAt: -1 })
    .populate('activityId', 'title coverImage category difficulty')
    .populate('submittedBy', 'name');
  res.json({ reports });
});

export const listReports = asyncHandler(async (req, res) => {
  const ids = await accessibleStudentIds(req.user);
  if (!ids.length) return res.json({ reports: [] });
  const filter = { studentId: { $in: ids } };
  if (req.query.studentId) filter.studentId = req.query.studentId;

  const reports = await HomeReport.find(filter)
    .sort({ submittedAt: -1 })
    .limit(100)
    .populate({ path: 'studentId', populate: { path: 'userId', select: 'name' } })
    .populate('activityId', 'title coverImage category difficulty')
    .populate('submittedBy', 'name');
  res.json({ reports });
});

export const addFeedback = asyncHandler(async (req, res) => {
  const report = await HomeReport.findById(req.params.id);
  if (!report) throw new ApiError(404, 'Report not found');
  const profile = await StudentProfile.findById(report.studentId);
  const allowed =
    profile &&
    (req.user.role === 'admin' || String(profile.assignedTeacher) === String(req.user._id));
  if (!allowed) {
    throw new ApiError(403, 'Only the assigned teacher can reply to this report');
  }

  const feedback = (req.body.feedback || '').trim();
  if (!feedback) throw new ApiError(400, 'Write a short reply first');
  report.teacherFeedback = feedback;
  report.feedbackBy = req.user._id;
  report.feedbackAt = new Date();
  await report.save();

  res.json({
    report: await HomeReport.findById(report._id)
      .populate('activityId', 'title coverImage category difficulty')
      .populate('submittedBy', 'name'),
  });
});
