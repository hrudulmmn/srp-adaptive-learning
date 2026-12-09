import Activity from '../models/Activity.js';
import Assignment from '../models/Assignment.js';
import HomeReport from '../models/HomeReport.js';
import LearningSession from '../models/LearningSession.js';
import Recommendation from '../models/Recommendation.js';
import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';
import { accessibleStudentIds } from '../utils/access.js';
import { asyncHandler } from '../utils/http.js';
import { independentShare } from '../services/adaptive.js';

const round = (n) => Math.round(n * 100);

export const getDashboard = asyncHandler(async (req, res) => {
  const ids = await accessibleStudentIds(req.user);

  if (req.user.role === 'admin') {
    const [users, profiles, activityCount, sessionCount, reportCount, pendingRecommendations] =
      await Promise.all([
        User.find().select('name email role active createdAt').sort({ createdAt: 1 }),
        StudentProfile.find()
          .sort({ createdAt: 1 })
          .populate('userId', 'name email')
          .populate('assignedTeacher', 'name'),
        Activity.countDocuments(),
        LearningSession.countDocuments(),
        HomeReport.countDocuments(),
        Recommendation.countDocuments({ status: 'pending' }),
      ]);

    return res.json({
      role: 'admin',
      stats: {
        teachers: users.filter((user) => user.role === 'teacher').length,
        students: profiles.length,
        activeUsers: users.filter((user) => user.active).length,
        activities: activityCount,
        sessions: sessionCount,
        homeReports: reportCount,
        pendingRecommendations,
      },
      users,
      learners: profiles.map((profile) => ({
        _id: profile._id,
        name: profile.userId?.name || '',
        email: profile.userId?.email || '',
        age: profile.age,
        teacher: profile.assignedTeacher?.name || 'Unassigned',
        createdAt: profile.createdAt,
      })),
    });
  }

  const [profiles, assignments, sessions, reports, recommendations] = await Promise.all([
    StudentProfile.find({ _id: { $in: ids } }).populate('userId', 'name email'),
    Assignment.find({ studentId: { $in: ids } }).populate('activityId', 'title'),
    LearningSession.find({ studentId: { $in: ids } })
      .sort({ completedAt: -1 })
      .limit(300)
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name' } })
      .populate('activityId', 'title coverImage category'),
    HomeReport.find({ studentId: { $in: ids } })
      .sort({ submittedAt: -1 })
      .limit(20)
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name' } })
      .populate('activityId', 'title'),
    Recommendation.countDocuments({ studentId: { $in: ids }, status: 'pending' }),
  ]);

  const sessionsByStudent = new Map();
  sessions.forEach((session) => {
    const key = String(session.studentId?._id || session.studentId);
    const list = sessionsByStudent.get(key) || [];
    list.push(session);
    sessionsByStudent.set(key, list);
  });

  const progress = profiles.map((profile) => {
    const list = sessionsByStudent.get(String(profile._id)) || [];
    const completedSteps = list.reduce((sum, s) => sum + (s.stepsCompleted || 0), 0);
    const independentSteps = list.reduce((sum, s) => sum + (s.stepsIndependent || 0), 0);
    const recent = list.slice(0, 3);
    const recentShare = recent.length
      ? recent.reduce((sum, s) => sum + independentShare(s), 0) / recent.length
      : 0;
    return {
      _id: profile._id,
      name: profile.userId?.name || '',
      sessions: list.length,
      independence: completedSteps ? round(independentSteps / completedSteps) : 0,
      recentIndependence: round(recentShare),
      activeAssignments: assignments.filter(
        (a) => String(a.studentId) === String(profile._id) && a.status === 'assigned'
      ).length,
      needsPractice: recent.length > 0 && recentShare < 0.6,
    };
  });

  const needsPractice = progress.filter((p) => p.needsPractice);
  const completedActivities = sessions.filter((s) => s.performance !== 'not_completed').length;

  res.json({
    role: 'teacher',
    stats: {
      totalStudents: profiles.length,
      activeAssignments: assignments.filter((a) => a.status === 'assigned').length,
      completedActivities,
      needsPractice: needsPractice.length,
      pendingReports: reports.filter((r) => !r.teacherFeedback).length,
      pendingRecommendations: recommendations,
    },
    progress,
    needsPracticeList: needsPractice,
    recentSessions: sessions.slice(0, 6).map((s) => ({
      _id: s._id,
      student: s.studentId?.userId?.name || 'Student',
      activity: s.activityId?.title || 'Activity',
      activityImage: s.activityId?.coverImage,
      category: s.activityId?.category,
      environment: s.environment,
      performance: s.performance,
      independence: round(independentShare(s)),
      completedAt: s.completedAt,
    })),
    recentReports: reports.slice(0, 4),
  });
});
