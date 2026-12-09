import Assignment from '../models/Assignment.js';
import LearningSession from '../models/LearningSession.js';
import StudentProfile from '../models/StudentProfile.js';
import { assertStudentAccess } from '../utils/access.js';
import { asyncHandler } from '../utils/http.js';
import { buildStudentAnalytics } from '../services/analytics.js';
import Activity from '../models/Activity.js';

export const getStudentAnalytics = asyncHandler(async (req, res) => {
  await assertStudentAccess(req.user, req.params.studentId);
  const [sessions, assignments, profile] = await Promise.all([
    LearningSession.find({ studentId: req.params.studentId }).sort({ completedAt: -1 }).limit(200),
    Assignment.find({ studentId: req.params.studentId }),
    StudentProfile.findById(req.params.studentId).populate('userId', 'name email'),
  ]);
  const activities = await Activity.find({
    _id: { $in: [...new Set(sessions.map((s) => s.activityId))] },
  });

  res.json({
    analytics: buildStudentAnalytics({ sessions, activities, assignments }),
    student: {
      _id: profile._id,
      name: profile.userId?.name || '',
      age: profile.age,
    },
  });
});
