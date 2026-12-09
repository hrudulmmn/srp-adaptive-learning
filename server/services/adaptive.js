const DIFFICULTY_RANK = { easy: 1, medium: 2, challenging: 3 };
const DAY = 24 * 60 * 60 * 1000;

const round = (n) => Math.round(n * 100) / 100;

export function independentShare(session) {
  const steps = session.stepResults || [];
  if (!steps.length) return 0;
  const independent = steps.filter(
    (s) => s.completed && !s.assistanceType && !(s.helpRequests > 0)
  ).length;
  return independent / steps.length;
}

const daysSince = (date) => (Date.now() - new Date(date).getTime()) / DAY;

function average(nums) {
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}

/**
 * Pure rule-based engine. Returns suggestions only; it never changes a plan.
 * Inputs are plain objects so the rules stay testable without a database.
 */
export function buildRecommendations({
  studentName = 'The student',
  activity,
  sessions = [],
  catalog = [],
  assignedActivityIds = [],
  assignment = null,
}) {
  if (!activity) return [];
  const recent = [...sessions]
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
    .slice(0, 3);
  const recommendations = [];
  const base = { stepOrder: null };

  const shares = recent.map(independentShare);
  const inconsistent =
    recent.length >= 3 && Math.max(...shares) - Math.min(...shares) >= 0.5;
  const fullyIndependent =
    recent.length >= 3 &&
    recent.every((s) => s.performance === 'independent' && independentShare(s) === 1);

  if (inconsistent) {
    recommendations.push({
      ...base,
      activityId: activity._id,
      recommendationType: 'observe',
      reason: `Recent sessions for "${activity.title}" varied a lot. A few more observations will give a clearer picture before changing the plan.`,
      supportingData: {
        independenceBySession: recent.map(round),
        sessionIds: recent.map((s) => s._id),
      },
    });
  } else if (fullyIndependent) {
    const currentRank = DIFFICULTY_RANK[activity.difficulty] || 1;
    const next = catalog
      .filter(
        (a) =>
          String(a._id) !== String(activity._id) &&
          a.category === activity.category &&
          (DIFFICULTY_RANK[a.difficulty] || 1) > currentRank &&
          !assignedActivityIds.map(String).includes(String(a._id))
      )
      .sort((a, b) => (DIFFICULTY_RANK[a.difficulty] || 1) - (DIFFICULTY_RANK[b.difficulty] || 1))[0];

    if (next) {
      recommendations.push({
        ...base,
        activityId: next._id,
        recommendationType: 'next_activity',
        reason: `${studentName} completed "${activity.title}" independently in the last ${recent.length} sessions. "${next.title}" is a slightly more challenging next step.`,
        supportingData: {
          fromActivityId: activity._id,
          independenceBySession: recent.map(round),
          sessionIds: recent.map((s) => s._id),
        },
      });
    }
  }

  if (!inconsistent && !fullyIndependent) {
    const stepCounts = new Map();
    recent.forEach((session) => {
      (session.stepResults || []).forEach((step) => {
        const neededHelp = !step.completed || step.assistanceType || step.helpRequests > 0;
        if (neededHelp) {
          const entry = stepCounts.get(step.stepOrder) || {
            stepOrder: step.stepOrder,
            title: step.title,
            count: 0,
            sessionIds: [],
          };
          entry.count += 1;
          entry.sessionIds.push(session._id);
          stepCounts.set(step.stepOrder, entry);
        }
      });
    });

    [...stepCounts.values()]
      .filter((entry) => entry.count >= 2)
      .sort((a, b) => b.count - a.count)
      .slice(0, 2)
      .forEach((entry) => {
        recommendations.push({
          ...base,
          activityId: activity._id,
          stepOrder: entry.stepOrder,
          recommendationType: 'practice_step',
          reason: `Step ${entry.stepOrder + 1}${entry.title ? ` (${entry.title})` : ''} needed help in ${entry.count} of the last ${recent.length} sessions. Practise this step again before moving on.`,
          supportingData: {
            helpingSessions: entry.sessionIds,
            stepTitle: entry.title,
          },
        });
      });
  }

  const lastSession = recent[0];
  const stale =
    !lastSession
      ? assignment && daysSince(assignment.assignedAt) >= 14
      : daysSince(lastSession.completedAt) >= 14;

  if (stale) {
    recommendations.push({
      ...base,
      activityId: activity._id,
      recommendationType: 'revision',
      reason: lastSession
        ? `"${activity.title}" has not been practised for ${Math.floor(daysSince(lastSession.completedAt))} days. A short revision session may help keep the routine fresh.`
        : `"${activity.title}" was assigned ${Math.floor(daysSince(assignment.assignedAt))} days ago and has not been practised yet. A first guided session may help.`,
      supportingData: {
        lastPractisedAt: lastSession?.completedAt || null,
        assignedAt: assignment?.assignedAt || null,
      },
    });
  }

  const school = sessions.filter((s) => s.environment === 'school').slice(0, 3);
  const home = sessions.filter((s) => s.environment === 'home').slice(0, 3);
  if (school.length && home.length) {
    const schoolShare = average(school.map(independentShare));
    const homeShare = average(home.map(independentShare));
    if (Math.abs(schoolShare - homeShare) >= 0.3) {
      recommendations.push({
        ...base,
        activityId: activity._id,
        recommendationType: 'home_school_gap',
        reason: `Independence with "${activity.title}" looks different at school (${Math.round(schoolShare * 100)}%) and at home (${Math.round(homeShare * 100)}%). Sharing what works in each setting may help.`,
        supportingData: {
          schoolIndependence: round(schoolShare),
          homeIndependence: round(homeShare),
          schoolSessions: school.map((s) => s._id),
          homeSessions: home.map((s) => s._id),
        },
      });
    }
  }

  return recommendations.slice(0, 4);
}
