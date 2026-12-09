import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ClipboardPlus } from 'lucide-react';
import ActivityArt from '../../components/ActivityArt';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { Input, Select, Textarea } from '../../components/Field';
import PageHeader from '../../components/PageHeader';
import { PageSkeleton } from '../../components/Skeleton';
import api from '../../services/api';
import useApi from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { ASSISTANCE_LABELS, PERFORMANCE_META, performanceLabel } from '../../utils/labels';

const steps = [
  { id: 1, label: 'Choose' },
  { id: 2, label: 'Outcome' },
  { id: 3, label: 'Steps' },
  { id: 4, label: 'Finish' },
];

const performances = ['independent', 'some_assistance', 'continuous_assistance', 'not_completed'];

export default function HomeReport() {
  const [searchParams] = useSearchParams();
  const presetActivity = searchParams.get('activity');
  const { push } = useToast();

  const { data: assignmentData, loading: assignmentsLoading, reload: reloadAssignments } = useApi('/assignments');

  const assignments = useMemo(
    () => (assignmentData?.assignments || []).filter((assignment) => assignment.activityId),
    [assignmentData]
  );

  const [assignmentId, setAssignmentId] = useState('');
  const [performance, setPerformance] = useState('');
  const [stepStates, setStepStates] = useState({});
  const [minutes, setMinutes] = useState('10');
  const [attempts, setAttempts] = useState('1');
  const [observations, setObservations] = useState('');
  const [stage, setStage] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (assignmentId || !assignments.length) return;
    const preset = presetActivity
      ? assignments.find((assignment) => String(assignment.activityId?._id) === presetActivity)
      : null;
    if (preset) setAssignmentId(preset._id);
  }, [assignments, presetActivity, assignmentId]);

  const selected = assignments.find((assignment) => assignment._id === assignmentId);
  const activity = selected?.activityId;

  useEffect(() => {
    if (!activity) return;
    const next = {};
    activity.steps.forEach((step) => {
      next[step.order] = { completed: false, assistanceType: '' };
    });
    setStepStates(next);
  }, [assignmentId, activity]);

  const doneCount = activity
    ? activity.steps.filter((step) => stepStates[step.order]?.completed).length
    : 0;

  const updateStep = (order, patch) => {
    setStepStates((current) => ({
      ...current,
      [order]: { ...current[order], ...patch },
    }));
  };

  const submit = async () => {
    if (!selected || !activity) {
      setError('Choose an activity first.');
      setStage(1);
      return;
    }
    if (!performance) {
      setError('Choose how the activity went.');
      setStage(2);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/reports', {
        activityId: activity._id,
        performance,
        stepResults: activity.steps.map((step) => ({
          stepOrder: step.order,
          completed: Boolean(stepStates[step.order]?.completed),
          assistanceType: stepStates[step.order]?.completed
            ? stepStates[step.order]?.assistanceType || null
            : null,
          attempts: 1,
          timeTaken: 0,
          helpRequests: 0,
        })),
        attempts: Number(attempts) || 1,
        duration: (Number(minutes) || 0) * 60,
        observations,
      });
      setSubmitted(true);
      reloadAssignments();
      push('Home practice shared with your teacher.');
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (assignmentsLoading) return <PageSkeleton />;

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="overflow-hidden text-center">
          <ActivityArt art="star" className="aspect-[16/9] border-b border-line" />
          <div className="p-7 sm:p-10">
            <p className="eyebrow">Practice shared</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold">Thank you for noticing.</h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
              Your home practice is now with your teacher. Teacher replies will appear on your home
              page.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button to="/student">Back to my space</Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setSubmitted(false);
                  setAssignmentId('');
                  setPerformance('');
                  setStage(1);
                  setObservations('');
                  setMinutes('10');
                  setAttempts('1');
                }}
              >
                Record another activity
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
 }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Home practice"
        title="Record an activity"
        description="Four short steps. Share what you noticed — there is no right or wrong answer."
        actions={
          <Button to="/student" variant="secondary">
            <ArrowLeft size={16} aria-hidden="true" /> My space
          </Button>
        }
      />

      <ol className="flex flex-wrap items-center gap-2" aria-label="Report progress">
        {steps.map((item) => {
          const active = stage === item.id;
          const done = stage > item.id;
          return (
            <li key={item.id} className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  active
                    ? 'bg-primary text-white'
                    : done
                      ? 'bg-secondary text-primary-deep'
                      : 'bg-surface text-muted ring-1 ring-line'
                }`}
                aria-current={active ? 'step' : undefined}
              >
                {done ? <Check size={14} aria-hidden="true" /> : item.id}
              </span>
              <span className={`text-sm font-semibold ${active ? 'text-ink' : 'text-muted'}`}>
                {item.label}
              </span>
              {item.id < steps.length && <span className="mx-1 h-px w-5 bg-line sm:w-8" />}
            </li>
          );
        })}
      </ol>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {stage === 1 && (
            <Card className="p-6">
              <h2 className="text-lg font-bold">What did you practise?</h2>
              <p className="mt-1 text-sm text-muted">Choose one of your activities.</p>

              {assignments.length ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {assignments.map((assignment) => {
                    const item = assignment.activityId;
                    const active = assignmentId === assignment._id;
                    return (
                      <button
                        key={assignment._id}
                        type="button"
                        onClick={() => setAssignmentId(assignment._id)}
                        className={`overflow-hidden rounded-2xl border-2 text-left transition-colors ${
                          active ? 'border-primary ring-2 ring-primary/15' : 'border-line hover:border-secondary'
                        }`}
                        aria-pressed={active}
                      >
                        <ActivityArt art={item.coverImage} className="aspect-[16/8]" />
                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold">{item.title}</p>
                            {active && <CheckCircle2 size={18} className="text-primary" aria-hidden="true" />}
                          </div>
                          <p className="mt-1 text-xs text-muted">
                            {item.steps?.length || 0} steps · {assignment.status === 'completed' ? 'Practised before' : 'Active'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  className="mt-4"
                  icon={ClipboardPlus}
                  title="No activities assigned yet"
                  description="Your teacher will assign an activity before home practice can be recorded."
                />
              )}
            </Card>
          )}

          {stage === 2 && (
            <Card className="p-6">
              <h2 className="text-lg font-bold">How did it go today?</h2>
              <p className="mt-1 text-sm text-muted">Choose the description that fits best.</p>
              <div className="mt-4 space-y-3">
                {performances.map((value) => {
                  const meta = PERFORMANCE_META[value];
                  const active = performance === value;
                  return (
                    <label
                      key={value}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
                        active ? 'border-primary bg-primary/5 ring-2 ring-primary/10' : 'border-line hover:border-secondary'
                      }`}
                    >
                      <input
                        type="radio"
                        name="performance"
                        value={value}
                        checked={active}
                        onChange={() => setPerformance(value)}
                        className="sr-only"
                      />
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          active ? 'border-primary' : 'border-line'
                        }`}
                      >
                        {active && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold">{meta.label}</span>
                        <span className="mt-0.5 block text-xs text-muted">
                          {value === 'independent' && 'Completed on your own.'}
                          {value === 'some_assistance' && 'Completed with a few prompts or reminders.'}
                          {value === 'continuous_assistance' && 'Completed with support throughout.'}
                          {value === 'not_completed' && 'You paused or stopped before finishing today.'}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </Card>
          )}

          {stage === 3 && activity && (
            <Card className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Which steps did you complete?</h2>
                  <p className="mt-1 text-sm text-muted">
                    Tick each step that happened today, then note any support you used.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setStepStates(
                        Object.fromEntries(
                          activity.steps.map((step) => [
                            step.order,
                            { completed: true, assistanceType: stepStates[step.order]?.assistanceType || '' },
                          ])
                        )
                      )
                    }
                  >
                    All done
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setStepStates(
                        Object.fromEntries(
                          activity.steps.map((step) => [step.order, { completed: false, assistanceType: '' }])
                        )
                      )
                    }
                  >
                    Clear
                  </Button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {activity.steps.map((step) => {
                  const state = stepStates[step.order] || { completed: false, assistanceType: '' };
                  return (
                    <div key={step.order} className="rounded-2xl border border-line p-4">
                      <div className="flex items-start gap-3">
                        <input
                          id={`step-${step.order}`}
                          type="checkbox"
                          checked={state.completed}
                          onChange={(event) =>
                            updateStep(step.order, {
                              completed: event.target.checked,
                              assistanceType: event.target.checked ? state.assistanceType : '',
                            })
                          }
                          className="mt-1 h-5 w-5 rounded border-line accent-primary"
                        />
                        <div className="min-w-0 flex-1">
                          <label htmlFor={`step-${step.order}`} className="cursor-pointer text-sm font-semibold">
                            {step.title}
                          </label>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted">{step.instruction}</p>
                          {state.completed && (
                            <div className="mt-2.5 max-w-xs">
                              <Select
                                label="Support used"
                                value={state.assistanceType}
                                onChange={(event) =>
                                  updateStep(step.order, { assistanceType: event.target.value })
                                }
                              >
                                <option value="">No support needed</option>
                                {Object.entries(ASSISTANCE_LABELS).map(([value, label]) => (
                                  <option key={value} value={value}>{label}</option>
                                ))}
                              </Select>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {stage === 4 && activity && (
            <Card className="p-6">
              <h2 className="text-lg font-bold">One last reflection</h2>
              <p className="mt-1 text-sm text-muted">Optional details that help your teacher understand the session.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Input
                  label="Approximate time (minutes)"
                  type="number"
                  min={0}
                  max={300}
                  value={minutes}
                  onChange={(event) => setMinutes(event.target.value)}
                />
                <Input
                  label="Number of attempts"
                  type="number"
                  min={1}
                  max={20}
                  value={attempts}
                  onChange={(event) => setAttempts(event.target.value)}
                />
              </div>
              <Textarea
                label="What did you notice? (optional)"
                wrapperClassName="mt-4"
                rows={4}
                placeholder="e.g. I needed a verbal reminder at the soap step. I took a short break, then finished."
                value={observations}
                onChange={(event) => setObservations(event.target.value)}
              />
              {doneCount === 0 && performance !== 'not_completed' && (
                <p className="mt-3 rounded-xl border border-highlight bg-highlight/60 px-4 py-3 text-xs leading-relaxed text-[#6F5A18]">
                  No steps are ticked. If the activity did not happen today, choose “Not completed today”
                  on the previous step. You can still submit with no steps ticked.
                </p>
              )}
            </Card>
          )}

          {error && (
            <p className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            <Button
              variant="secondary"
              onClick={() => setStage((current) => Math.max(1, current - 1))}
              disabled={stage === 1}
            >
              <ArrowLeft size={16} aria-hidden="true" /> Back
            </Button>
            {stage < 4 ? (
              <Button
                onClick={() => {
                  setError('');
                  if (stage === 1 && !selected) {
                    setError('Choose an activity to continue.');
                    return;
                  }
                  if (stage === 2 && !performance) {
                    setError('Choose how the activity went to continue.');
                    return;
                  }
                  setStage((current) => current + 1);
                }}
              >
                Continue <ArrowRight size={16} aria-hidden="true" />
              </Button>
            ) : (
              <Button size="lg" onClick={submit} loading={submitting} disabled={!selected}>
                <CheckCircle2 size={18} aria-hidden="true" /> Send report
              </Button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4">
          <Card className="sticky top-6 p-5">
            <p className="eyebrow">Report summary</p>
            {activity ? (
              <>
                <ActivityArt art={activity.coverImage} className="mt-3 aspect-[16/9] rounded-xl border border-line" />
                <h2 className="mt-3 font-display text-lg font-bold">{activity.title}</h2>
                <p className="mt-1 text-xs text-muted">{activity.steps.length} steps</p>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted">Choose an activity to see it here.</p>
            )}

            <div className="mt-4 space-y-2.5 border-t border-line pt-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Outcome</span>
                {performance ? (
                  <Badge tone={PERFORMANCE_META[performance].tone}>{performanceLabel(performance)}</Badge>
                ) : (
                  <span className="text-xs text-muted">Not chosen</span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Steps done</span>
                <span className="font-semibold">
                  {doneCount}/{activity?.steps.length || 0}
                </span>
              </div>
            </div>

            <p className="mt-4 rounded-xl bg-canvas p-3 text-xs leading-relaxed text-muted">
              This report creates a home learning session for the teacher to review. It does not change
              the activity or the learning plan.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
