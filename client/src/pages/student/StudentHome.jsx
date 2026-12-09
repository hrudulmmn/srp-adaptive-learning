import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardPlus,
  Clock,
  HelpCircle,
  Layers,
  Sparkles,
} from 'lucide-react';
import ActivityArt from '../../components/ActivityArt';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { PageSkeleton } from '../../components/Skeleton';
import { CategoryBadge, DifficultyBadge, PerformanceBadge } from '../../components/StatusBadges';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { greeting, relativeDate } from '../../utils/labels';

function ActivityCard({ assignment, completed = false, index = 0 }) {
  const activity = assignment.activityId;
  if (!activity) return null;
  return (
    <Card className="overflow-hidden">
      <ActivityArt
        art={activity.coverImage || activity.steps?.[0]?.image}
        className={`${completed ? 'aspect-[16/9]' : 'aspect-[16/10]'} border-b border-line`}
      />
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-1.5">
          <CategoryBadge value={activity.category} />
          <DifficultyBadge value={activity.difficulty} />
        </div>
        <h3 className={`mt-3 font-display font-extrabold ${completed ? 'text-lg' : 'text-2xl'}`}>
          {activity.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{activity.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Layers size={14} aria-hidden="true" /> {activity.steps.length} steps
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock size={14} aria-hidden="true" /> {activity.estimatedMinutes} min
          </span>
          {completed && (
            <span className="inline-flex items-center gap-1.5 text-success">
              <CheckCircle2 size={14} aria-hidden="true" /> Done {relativeDate(assignment.completedAt)}
            </span>
          )}
        </div>
        <Button
          to={`/student/learn/${assignment._id}`}
          size="lg"
          variant={completed ? 'secondary' : 'primary'}
          className="mt-5 w-full"
        >
          {completed ? 'Practise again' : 'Start activity'}
          <ArrowRight size={18} aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}

export default function StudentHome() {
  const { user } = useAuth();
  const { data, loading, error } = useApi('/assignments');
  const { data: reportData } = useApi(user.profileId ? `/reports/child/${user.profileId}` : null);
  const reports = reportData?.reports || [];
  const assignments = (data?.assignments || []).filter((assignment) => assignment.activityId);
  const active = assignments.filter((assignment) => assignment.status === 'assigned');
  const completed = assignments.filter((assignment) => assignment.status === 'completed');
  const firstName = user.name.split(' ')[0];

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl">
        <PageSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Card className="relative overflow-hidden border-secondary/50 bg-[#EFF4EA] p-6 sm:p-8">
        <div className="relative z-10 max-w-xl">
          <p className="eyebrow">{greeting()}, {firstName}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            One step at a time.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#4C5B53]">
            Choose an activity when you are ready. You can take your time, hear the instruction again
            and ask for help at any point.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm text-[#4C5B53]">
            <span className="inline-flex items-center gap-2 rounded-full bg-surface/70 px-3 py-1.5">
              <CheckCircle2 size={15} className="text-success" aria-hidden="true" /> Your own pace
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-surface/70 px-3 py-1.5">
              <HelpCircle size={15} className="text-primary" aria-hidden="true" /> Help anytime
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-surface/70 px-3 py-1.5">
              <Sparkles size={15} className="text-[#8B5429]" aria-hidden="true" /> No timer
            </span>
          </div>
        </div>
        <ActivityArt
          art="leaf"
          className="pointer-events-none absolute -bottom-6 -right-4 hidden h-56 w-56 rounded-full opacity-80 sm:block"
        />
      </Card>

      {error && <Card className="p-6 text-sm text-danger">{error}</Card>}

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold">Home practice</h2>
            <p className="mt-1 text-sm text-muted">
              Practise at home, then tell your teacher how it went.
            </p>
          </div>
          <Button to="/student/report" variant="secondary">
            <ClipboardPlus size={16} aria-hidden="true" />
            Record home practice
          </Button>
        </div>
        {reports.length ? (
          <div className="mt-4 divide-y divide-line">
            {reports.slice(0, 3).map((report) => {
              const replies = report.replies || (report.teacherFeedback ? [{ message: report.teacherFeedback, authorRole: 'teacher', createdAt: report.feedbackAt }] : []);
              return (
                <div key={report._id} className="py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="min-w-0 flex-1 truncate text-sm font-semibold">
                      {report.activityId?.title}
                    </p>
                    <PerformanceBadge value={report.performance} />
                    <span className="text-xs text-muted">{relativeDate(report.createdAt || report.submittedAt)}</span>
                  </div>
                  {replies.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {replies.map((reply, index) => (
                        <p key={reply._id || index} className="rounded-lg bg-secondary/15 p-2.5 text-xs leading-relaxed text-ink">
                          <span className="font-bold text-primary">
                            {(reply.authorId?.name || (reply.authorRole === 'admin' ? 'Admin' : 'Teacher'))}:
                          </span>{' '}
                          {reply.message}
                          <span className="ml-2 text-muted">{relativeDate(reply.createdAt)}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">No home practice recorded yet.</p>
        )}
      </Card>

      <section aria-labelledby="ready-activities">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="ready-activities" className="font-display text-2xl font-extrabold">
              Ready for you
            </h2>
            <p className="mt-1 text-sm text-muted">Pick one activity to begin.</p>
          </div>
          <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-muted">
            {active.length} {active.length === 1 ? 'activity' : 'activities'}
          </span>
        </div>

        {active.length ? (
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {active.map((assignment, index) => (
              <ActivityCard key={assignment._id} assignment={assignment} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-4"
            icon={Sparkles}
            title="Everything is complete"
            description="You have finished all your activities for now. Your teacher will add something new soon."
            action={completed.length ? <Button to="#completed-activities" variant="secondary">See completed activities</Button> : null}
          />
        )}
      </section>

      {completed.length > 0 && (
        <section aria-labelledby="completed-activities" id="completed-activities">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 id="completed-activities" className="font-display text-2xl font-extrabold">
                Completed activities
              </h2>
              <p className="mt-1 text-sm text-muted">You can practise any of these again.</p>
            </div>
          </div>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {completed.map((assignment) => (
              <ActivityCard key={assignment._id} assignment={assignment} completed />
            ))}
          </div>
        </section>
      )}

      <p className="text-center text-sm text-muted">
        Need help? Use the <strong>Need help</strong> button inside an activity. A grown-up will know.
      </p>
    </div>
  );
}
