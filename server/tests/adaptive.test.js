import assert from 'node:assert/strict';
import test from 'node:test';
import { buildRecommendations, independentShare } from '../services/adaptive.js';
import { buildStudentAnalytics } from '../services/analytics.js';
import { derivePerformance } from '../services/sessionService.js';

const DAY = 24 * 60 * 60 * 1000;
const ago = (days) => new Date(Date.now() - days * DAY);

const activity = {
  _id: 'a1',
  title: 'Washing hands',
  category: 'daily-living',
  difficulty: 'easy',
  steps: [
    { order: 0, title: 'Sink' },
    { order: 1, title: 'Soap' },
  ],
};

const session = (overrides = {}) => ({
  _id: `s${Math.random()}`,
  activityId: 'a1',
  environment: 'school',
  completedAt: ago(1),
  performance: 'independent',
  stepResults: [
    { stepOrder: 0, title: 'Sink', completed: true, assistanceType: null, helpRequests: 0 },
    { stepOrder: 1, title: 'Soap', completed: true, assistanceType: null, helpRequests: 0 },
  ],
  ...overrides,
});

const assisted = (stepOrder) =>
  session({
    performance: 'some_assistance',
    stepResults: [
      {
        stepOrder: 0,
        title: 'Sink',
        completed: true,
        assistanceType: stepOrder === 0 ? 'verbal_prompt' : null,
        helpRequests: 0,
      },
      {
        stepOrder: 1,
        title: 'Soap',
        completed: true,
        assistanceType: stepOrder === 1 ? 'visual_prompt' : null,
        helpRequests: 0,
      },
    ],
  });

const harder = {
  _id: 'a2',
  title: 'Packing a school bag',
  category: 'daily-living',
  difficulty: 'medium',
  steps: [{ order: 0 }],
};

test('independent share counts help requests as needing support', () => {
  const withHelp = session({
    stepResults: [
      { stepOrder: 0, completed: true, assistanceType: null, helpRequests: 1 },
      { stepOrder: 1, completed: true, assistanceType: null, helpRequests: 0 },
    ],
  });
  assert.equal(independentShare(withHelp), 0.5);
});

test('three independent sessions suggest a harder activity in the same category', () => {
  const recs = buildRecommendations({
    activity,
    sessions: [session(), session(), session()],
    catalog: [activity, harder],
    assignedActivityIds: ['a1'],
  });
  assert.equal(recs.length, 1);
  assert.equal(recs[0].recommendationType, 'next_activity');
  assert.equal(String(recs[0].activityId), 'a2');
});

test('an already assigned harder activity is not suggested again', () => {
  const recs = buildRecommendations({
    activity,
    sessions: [session(), session(), session()],
    catalog: [activity, harder],
    assignedActivityIds: ['a1', 'a2'],
  });
  assert.equal(recs.find((r) => r.recommendationType === 'next_activity'), undefined);
});

test('the same step needing help twice becomes a practice suggestion', () => {
  const recs = buildRecommendations({
    activity,
    sessions: [assisted(1), assisted(1), assisted(0)],
    catalog: [activity, harder],
    assignedActivityIds: ['a1'],
  });
  const practice = recs.find((r) => r.recommendationType === 'practice_step');
  assert.ok(practice);
  assert.equal(practice.stepOrder, 1);
});

test('an activity not practised for two weeks suggests revision', () => {
  const recs = buildRecommendations({
    activity,
    sessions: [session({ completedAt: ago(20) })],
    catalog: [activity],
    assignedActivityIds: ['a1'],
  });
  assert.ok(recs.some((r) => r.recommendationType === 'revision'));
});

test('a school and home difference becomes a shared-practice hint', () => {
  const home = session({
    environment: 'home',
    performance: 'some_assistance',
    stepResults: [
      { stepOrder: 0, completed: true, assistanceType: 'verbal_prompt', helpRequests: 0 },
      { stepOrder: 1, completed: false, assistanceType: null, helpRequests: 0 },
    ],
  });
  const recs = buildRecommendations({
    activity,
    sessions: [home, session(), session()],
    catalog: [activity],
    assignedActivityIds: ['a1'],
  });
  assert.ok(recs.some((r) => r.recommendationType === 'home_school_gap'));
});

test('inconsistent performance recommends observation instead of a harder activity', () => {
  const weak = session({
    performance: 'some_assistance',
    stepResults: [
      { stepOrder: 0, completed: true, assistanceType: null, helpRequests: 0 },
      { stepOrder: 1, completed: false, assistanceType: null, helpRequests: 0 },
    ],
  });
  const recs = buildRecommendations({
    activity,
    sessions: [session(), session(), weak],
    catalog: [activity, harder],
    assignedActivityIds: ['a1'],
  });
  assert.ok(recs.some((r) => r.recommendationType === 'observe'));
  assert.equal(recs.find((r) => r.recommendationType === 'next_activity'), undefined);
});

test('performance is derived from the steps instead of guessing', () => {
  const independent = [
    { completed: true, assistanceType: null, helpRequests: 0 },
    { completed: true, assistanceType: null, helpRequests: 0 },
  ];
  assert.equal(derivePerformance(independent), 'independent');
  assert.equal(
    derivePerformance([independent[0], { ...independent[1], assistanceType: 'visual_prompt' }]),
    'some_assistance'
  );
  assert.equal(
    derivePerformance([independent[0], { ...independent[1], helpRequests: 1 }]),
    'some_assistance'
  );
  assert.equal(derivePerformance([independent[0], { ...independent[1], completed: false }]), 'not_completed');
  assert.equal(derivePerformance(independent, 'not_completed'), 'not_completed');
});

test('analytics compares school and home without ranking students', () => {
  const analytics = buildStudentAnalytics({
    sessions: [
      session(),
      session({ environment: 'home', performance: 'some_assistance', stepsCompleted: 2, stepsIndependent: 1 }),
    ],
    activities: [activity],
    assignments: [{ status: 'assigned' }],
  });
  assert.equal(analytics.summary.sessions, 2);
  assert.equal(analytics.summary.activeAssignments, 1);
  assert.equal(analytics.environments.find((e) => e.environment === 'home').sessions, 1);
  assert.equal(analytics.environments.find((e) => e.environment === 'school').independence, 100);
  assert.ok(!('rank' in analytics.summary));
});
