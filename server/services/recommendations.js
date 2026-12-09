import Activity from '../models/Activity.js';
import Assignment from '../models/Assignment.js';
import LearningSession from '../models/LearningSession.js';
import Recommendation from '../models/Recommendation.js';
import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';
import { buildRecommendations } from './adaptive.js';

/**
 * Re-runs the rule engine for one student and stores only new pending suggestions.
 */
export async function refreshRecommendations(studentId) {
  const profile = await StudentProfile.findById(studentId);
  if (!profile) return [];
  const student = await User.findById(profile.userId);
  const [sessions, assignments, catalog] = await Promise.all([
    LearningSession.find({ studentId }).sort({ completedAt: -1 }).limit(60),
    Assignment.find({ studentId }).sort({ assignedAt: -1 }),
    Activity.find({ createdBy: profile.assignedTeacher }),
  ]);

  const activityIds = [
    ...new Set([
      ...sessions.map((s) => String(s.activityId)),
      ...assignments.map((a) => String(a.activityId)),
    ]),
  ];
  const activityDocs = await Activity.find({ _id: { $in: activityIds } });
  const activityMap = new Map(activityDocs.map((a) => [String(a._id), a]));
  const assignedActivityIds = assignments.map((a) => String(a.activityId));

  const created = [];
  for (const activityId of activityIds) {
    const activity = activityMap.get(activityId);
    if (!activity) continue;
    const activitySessions = sessions.filter((s) => String(s.activityId) === activityId);
    const assignment =
      assignments.find((a) => String(a.activityId) === activityId) || null;

    const suggestions = buildRecommendations({
      studentName: student?.name?.split(' ')[0] || 'The student',
      activity,
      sessions: activitySessions,
      catalog,
      assignedActivityIds,
      assignment,
    });

    for (const suggestion of suggestions) {
      const existing = await Recommendation.findOne({
        studentId,
        activityId: suggestion.activityId,
        recommendationType: suggestion.recommendationType,
        stepOrder: suggestion.stepOrder ?? null,
        status: 'pending',
      });
      if (existing) continue;
      created.push(await Recommendation.create({ studentId, ...suggestion }));
    }
  }
  return created;
}
