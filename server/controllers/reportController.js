import Assignment from '../models/Assignment.js';
import HomeReport from '../models/HomeReport.js';
import { PERFORMANCE_LEVELS } from '../models/LearningSession.js';
import StudentProfile from '../models/StudentProfile.js';
import { accessibleStudentIds, assertStudentAccess, getOwnStudentProfile } from '../utils/access.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { recordSession } from '../services/sessionService.js';

const reportPopulate = [
  { path: 'studentId', select: 'name' },
  { path: 'activityId', select: 'title coverImage category difficulty' },
  { path: 'submittedBy', select: 'name' },
  { path: 'replies.authorId', select: 'name role' },
  { path: 'feedbackBy', select: 'name role' },
];

function withConversation(reportDoc) {
  const report = reportDoc.toObject ? reportDoc.toObject() : reportDoc;
  const replies = Array.isArray(report.replies) ? [...report.replies] : [];
  // Show legacy single feedback as the first conversation entry when no replies exist.
  if (replies.length === 0 && report.teacherFeedback) {
    replies.push({
      _id: `legacy-${report._id}`,
      authorId: report.feedbackBy || null,
      authorRole: report.feedbackBy?.role || 'teacher',
      message: report.teacherFeedback,
      createdAt: report.feedbackAt || report.updatedAt || report.createdAt,
      legacy: true,
    });
  }
  return { ...report, replies };
}

async function loadReport(id) {
  const report = await HomeReport.findById(id).populate(reportPopulate);
  if (!report) throw new ApiError(404, 'Report not found');
  return report;
}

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
    stepResults: Array.isArray(stepResults) ? stepResults : [],
    attempts,
    duration,
    performance,
    recordedBy: req.user._id,
  });

  const report = await HomeReport.create({
    studentId,
    submittedBy: req.user._id,
    activityId: activity._id,
    learningSessionId: session._id,
    performance,
    stepResults: session.stepResults.map((step) => ({
      stepOrder: step.stepOrder,
      title: step.title,
      completed: step.completed,
      assistanceType: step.assistanceType,
      attempts: step.attempts,
      timeTaken: step.timeTaken,
      helpRequests: step.helpRequests,
    })),
    observations: observations?.trim() || '',
  });

  await report.populate('activityId', 'title coverImage category difficulty');
  res.status(201).json({ report: withConversation(report) });
});

export const listChildReports = asyncHandler(async (req, res) => {
  await assertStudentAccess(req.user, req.params.studentId);
  const reports = await HomeReport.find({ studentId: req.params.studentId })
    .populate(reportPopulate)
    .sort({ createdAt: -1 });
  res.json({ reports: reports.map(withConversation) });
});

export const listReports = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'student') {
    const profile = await getOwnStudentProfile(req.user);
    filter.studentId = profile._id;
  } else if (req.user.role === 'teacher') {
    const ids = await accessibleStudentIds(req.user);
    if (req.query.studentId) {
      await assertStudentAccess(req.user, req.query.studentId);
      filter.studentId = req.query.studentId;
    } else {
      filter.studentId = { $in: ids };
    }
  } else if (req.user.role === 'admin') {
    if (req.query.studentId) {
      await assertStudentAccess(req.user, req.query.studentId);
      filter.studentId = req.query.studentId;
    }
  }

  const reports = await HomeReport.find(filter)
    .populate(reportPopulate)
    .sort({ createdAt: -1 });
  res.json({ reports: reports.map(withConversation) });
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

  const message = (req.body.message ?? req.body.feedback ?? '').trim();
  if (!message) throw new ApiError(400, 'Write a short reply first');

  // Migrate legacy single feedback into replies once, so history is preserved and never duplicated.
  if (report.teacherFeedback && (!report.replies || report.replies.length === 0)) {
    report.replies.push({
      authorId: report.feedbackBy || req.user._id,
      authorRole: 'teacher',
      message: report.teacherFeedback,
      createdAt: report.feedbackAt || report.updatedAt || report.createdAt,
    });
    report.teacherFeedback = '';
    report.feedbackBy = null;
    report.feedbackAt = null;
  }

  report.replies.push({
    authorId: req.user._id,
    authorRole: req.user.role === 'admin' ? 'admin' : 'teacher',
    message,
    createdAt: new Date(),
  });
  await report.save();

  const populated = await loadReport(report._id);
  res.json({ report: withConversation(populated) });
});

