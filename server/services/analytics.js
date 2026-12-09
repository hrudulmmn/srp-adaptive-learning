const round = (n) => Math.round(n * 100);

const shareOf = (session) => {
  const steps = session.stepResults || [];
  if (!steps.length) return 0;
  const independent = steps.filter(
    (s) => s.completed && !s.assistanceType && !(s.helpRequests > 0)
  ).length;
  return independent / steps.length;
};

const dayLabel = (date) =>
  new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function weekStart(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function buildStudentAnalytics({ sessions = [], activities = [], assignments = [] }) {
  const activityMap = new Map(activities.map((a) => [String(a._id), a]));
  const activityFor = (session) =>
    activityMap.get(String(session.activityId)) || { title: 'Activity', category: 'other' };

  const ordered = [...sessions].sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));
  const totalCompletedSteps = sessions.reduce((sum, s) => sum + (s.stepsCompleted || 0), 0);
  const totalIndependentSteps = sessions.reduce((sum, s) => sum + (s.stepsIndependent || 0), 0);

  const trend = ordered.slice(-14).map((session) => ({
    date: dayLabel(session.completedAt),
    independence: round(shareOf(session)),
    completion: session.stepResults?.length
      ? round((session.stepsCompleted || 0) / session.stepResults.length)
      : 0,
    activity: activityFor(session).title,
  }));

  const categoryMap = new Map();
  sessions.forEach((session) => {
    const activity = activityFor(session);
    const entry = categoryMap.get(activity.category) || { sessions: 0, shares: [] };
    entry.sessions += 1;
    entry.shares.push(shareOf(session));
    categoryMap.set(activity.category, entry);
  });
  const categories = [...categoryMap.entries()].map(([category, entry]) => ({
    category: category.replace('-', ' '),
    sessions: entry.sessions,
    independence: round(entry.shares.reduce((a, b) => a + b, 0) / entry.shares.length),
  }));

  const environments = ['school', 'home'].map((environment) => {
    const list = sessions.filter((s) => s.environment === environment);
    return {
      environment,
      sessions: list.length,
      independence: list.length
        ? round(list.reduce((sum, s) => sum + shareOf(s), 0) / list.length)
        : 0,
    };
  });

  const difficultMap = new Map();
  sessions.forEach((session) => {
    const activity = activityFor(session);
    (session.stepResults || []).forEach((step) => {
      const neededHelp = !step.completed || step.assistanceType || step.helpRequests > 0;
      if (!neededHelp) return;
      const key = `${activity.title}|${step.stepOrder}`;
      const entry = difficultMap.get(key) || {
        activity: activity.title,
        step: step.title || `Step ${step.stepOrder + 1}`,
        stepOrder: step.stepOrder + 1,
        count: 0,
      };
      entry.count += 1;
      difficultMap.set(key, entry);
    });
  });
  const difficultSteps = [...difficultMap.values()].sort((a, b) => b.count - a.count).slice(0, 6);

  const weeks = [];
  for (let i = 5; i >= 0; i -= 1) {
    const start = weekStart(Date.now() - i * 7 * 86400000);
    const end = new Date(start.getTime() + 7 * 86400000);
    weeks.push({
      week: dayLabel(start),
      sessions: sessions.filter((s) => {
        const t = new Date(s.completedAt);
        return t >= start && t < end;
      }).length,
    });
  }

  return {
    summary: {
      sessions: sessions.length,
      independenceRate: totalCompletedSteps ? round(totalIndependentSteps / totalCompletedSteps) : 0,
      helpRequests: sessions.reduce(
        (sum, s) => sum + (s.stepResults || []).reduce((n, step) => n + (step.helpRequests || 0), 0),
        0
      ),
      averageDuration: sessions.length
        ? Math.round(sessions.reduce((sum, s) => sum + (s.duration || 0), 0) / sessions.length)
        : 0,
      activeAssignments: assignments.filter((a) => a.status === 'assigned').length,
      completedAssignments: assignments.filter((a) => a.status === 'completed').length,
    },
    trend,
    categories,
    environments,
    difficultSteps,
    weeks,
    recent: [...sessions]
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
      .slice(0, 8)
      .map((s) => ({
        _id: s._id,
        date: s.completedAt,
        activity: activityFor(s).title,
        environment: s.environment,
        performance: s.performance,
        independence: round(shareOf(s)),
        duration: s.duration,
      })),
  };
}
