import Assignment from '../models/Assignment.js';
import LearningSession, { ASSISTANCE_TYPES, PERFORMANCE_LEVELS } from '../models/LearningSession.js';
import { ApiError } from '../utils/http.js';
import { refreshRecommendations } from './recommendations.js';

const clampNumber = (value, min, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= min ? n : fallback;
};

function normalizeStepResults(activity, incoming = []) {
  const byOrder = new Map(incoming.map((s) => [Number(s.stepOrder), s]));
  return [...activity.steps]
    .sort((a, b) => a.order - b.order)
    .map((step) => {
      const raw = byOrder.get(step.order) || {};
      const completed = Boolean(raw.completed);
      const assistanceType =
        completed && ASSISTANCE_TYPES.includes(raw.assistanceType) ? raw.assistanceType : null;
      return {
        stepId: step._id,
        stepOrder: step.order,
        title: step.title,
        completed,
        assistanceType,
        attempts: clampNumber(raw.attempts, 1, 1),
        timeTaken: clampNumber(raw.timeTaken, 0, 0),
        helpRequests: clampNumber(raw.helpRequests, 0, 0),
      };
    });
}

export function derivePerformance(stepResults, reported) {
  if (reported && PERFORMANCE_LEVELS.includes(reported)) return reported;
  const total = stepResults.length;
  const completed = stepResults.filter((s) => s.completed).length;
  if (!total || completed < total) return 'not_completed';
  const independent = stepResults.filter(
    (s) => s.completed && !s.assistanceType && !(s.helpRequests > 0)
  ).length;
  if (independent === 0) return 'continuous_assistance';
  if (independent < total) return 'some_assistance';
  return 'independent';
}

/**
 * Shared write path for school sessions and self-reported home practice.
 */
export async function recordSession({
  studentId,
  activity,
  environment,
  stepResults: incoming,
  performance: reportedPerformance,
  duration,
  attempts,
  observations,
  recordedBy,
}) {
  if (!activity) throw new ApiError(400, 'Activity is required');
  const stepResults = normalizeStepResults(activity, incoming);
  if (!stepResults.length) throw new ApiError(400, 'At least one step result is required');

  const performance = derivePerformance(stepResults, reportedPerformance);
  const stepsCompleted = stepResults.filter((s) => s.completed).length;
  const stepsIndependent = stepResults.filter(
    (s) => s.completed && !s.assistanceType && !(s.helpRequests > 0)
  ).length;
  const totalAttempts = clampNumber(
    attempts,
    1,
    stepResults.reduce((sum, s) => sum + s.attempts, 0)
  );

  const session = await LearningSession.create({
    studentId,
    activityId: activity._id,
    environment,
    stepResults,
    performance,
    stepsCompleted,
    stepsIndependent,
    attempts: totalAttempts,
    duration: clampNumber(duration, 0, 0),
    observations: (observations || '').slice(0, 1000),
    recordedBy,
    completedAt: new Date(),
  });

  const assignment = await Assignment.findOne({
    studentId,
    activityId: activity._id,
    status: 'assigned',
  });
  if (assignment && stepsCompleted === activity.steps.length) {
    assignment.status = 'completed';
    assignment.completedAt = new Date();
    await assignment.save();
  }

  await refreshRecommendations(studentId).catch((error) =>
    console.error('Recommendation refresh failed:', error.message)
  );

  return session;
}
