import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  ClipboardList,
  MessageSquareText,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import Avatar from '../../components/Avatar';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import ProgressBar from '../../components/ProgressBar';
import { PageSkeleton } from '../../components/Skeleton';
import { PerformanceBadge } from '../../components/StatusBadges';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { greeting, relativeDate } from '../../utils/labels';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useApi('/dashboard');

  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (loading) return <PageSkeleton />;
  if (error) {
    return (
      <Card className="p-6">
        <p className="text-sm text-danger">{error}</p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </Card>
    );
  }

  const { stats, progress, needsPracticeList, recentSessions, recentReports } = data;
  const firstName = user.name.split(' ')[0];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Teacher overview"
        title={`${greeting()}, ${firstName}.`}
        description="A calm view of who is practising, what is waiting for you and where a small next step will help."
        actions={
          <>
            <Button to="/teacher/students" variant="secondary">
              <Users size={16} aria-hidden="true" />
              Students
            </Button>
            <Button to="/teacher/activities/new">
              <Plus size={16} aria-hidden="true" />
              New activity
            </Button>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Card className="relative overflow-hidden border-primary bg-primary p-6 text-white sm:p-8">
            <div className="relative z-10 flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-highlight">
                  Your learning community
                </p>
                <p className="mt-3 font-display text-5xl font-extrabold leading-none">
                  {stats.totalStudents}
                  <span className="ml-2 font-display text-lg font-semibold text-white/70">
                    {stats.totalStudents === 1 ? 'learner' : 'learners'}
                  </span>
                </p>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/70">
                  Every practise session adds a little more independence. Progress is measured against
                  each learner’s own history.
                </p>
              </div>
              <div className="grid w-full grid-cols-3 gap-2 sm:w-auto">
                {[
                  { label: 'Active assignments', value: stats.activeAssignments },
                  { label: 'Completed sessions', value: stats.completedActivities },
                  { label: 'Need practice', value: stats.needsPractice },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-white/15 bg-white/[0.07] p-3">
                    <p className="font-display text-2xl font-bold">{item.value}</p>
                    <p className="mt-1 text-[11px] leading-tight text-white/60">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full border-[26px] border-white/[0.06]" />
            <div className="pointer-events-none absolute -right-6 -top-12 h-32 w-32 rounded-full bg-highlight/10" />
          </Card>

          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Learner progress</h2>
                <p className="mt-1 text-sm text-muted">Independence across all recorded steps.</p>
              </div>
              <Link
                to="/teacher/students"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                All students <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {progress.length ? (
              <div className="mt-5 space-y-5">
                {progress.map((student, index) => (
                  <div key={student._id} className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Link
                      to={`/teacher/students/${student._id}`}
                      className="flex min-w-0 flex-1 items-center gap-3"
                    >
                      <Avatar name={student.name} index={index} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{student.name}</p>
                        <p className="text-xs text-muted">
                          {student.sessions} session{student.sessions === 1 ? '' : 's'} ·{' '}
                          {student.activeAssignments} active
                        </p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-3 sm:w-64">
                      <ProgressBar
                        value={student.independence}
                        tone={student.needsPractice ? 'accent' : 'primary'}
                        className="flex-1"
                        label={`${student.independence}% independent`}
                      />
                      {student.needsPractice && <Badge tone="accent">Support</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                className="mt-5"
                icon={Users}
                title="No learners yet"
                description="Add your first student to start assigning activities."
                action={<Button to="/teacher/students">Add a student</Button>}
              />
            )}
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <Card className="border-[#E3D293] bg-highlight p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/60 text-[#7A6520]">
              <MessageSquareText size={19} aria-hidden="true" />
            </span>
            <p className="mt-4 font-display text-3xl font-extrabold text-[#4F4216]">{stats.pendingReports}</p>
            <h2 className="mt-1 text-base font-bold text-[#4F4216]">
              {stats.pendingReports === 1 ? 'Home report waiting' : 'Home reports waiting'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#6F5A18]">
              Home observations help you see whether a skill travels beyond school.
            </p>
            <Button to="/teacher/reports" variant="secondary" size="sm" className="mt-4">
              Review reports <ArrowRight size={15} aria-hidden="true" />
            </Button>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Sparkles size={19} aria-hidden="true" />
              </span>
              <Badge tone="primary">{stats.pendingRecommendations} pending</Badge>
            </div>
            <h2 className="mt-4 text-base font-bold">Suggested next steps</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Rule-based suggestions from recent practice. Nothing changes until you approve it.
            </p>
            <Button to="/teacher/recommendations" variant="secondary" size="sm" className="mt-4">
              Review suggestions
            </Button>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2">
              <CalendarClock size={18} className="text-primary" aria-hidden="true" />
              <h2 className="text-base font-bold">Extra practice</h2>
            </div>
            {needsPracticeList.length ? (
              <div className="mt-3 space-y-3">
                {needsPracticeList.map((student) => (
                  <Link
                    key={student._id}
                    to={`/teacher/students/${student._id}`}
                    className="block rounded-xl bg-canvas p-3 transition-colors hover:bg-secondary/20"
                  >
                    <p className="text-sm font-semibold">{student.name}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {student.recentIndependence}% independent in recent sessions
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Everyone is steady right now. Keep offering the same calm routine.
              </p>
            )}
          </Card>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Recent learning</h2>
            <span className="text-xs font-medium text-muted">Across home and school</span>
          </div>
          {recentSessions.length ? (
            <div className="mt-4 divide-y divide-line">
              {recentSessions.map((session) => (
                <div key={session._id} className="flex items-center gap-3 py-3.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-canvas text-xs font-bold text-primary">
                    {session.independence}%
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{session.activity}</p>
                    <p className="text-xs text-muted">
                      {session.student} · {session.environment === 'home' ? 'Home' : 'School'} ·{' '}
                      {relativeDate(session.completedAt)}
                    </p>
                  </div>
                  <PerformanceBadge value={session.performance} />
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted">No sessions recorded yet.</p>
          )}
        </Card>

        <Card className="p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Latest home reports</h2>
            <ClipboardList size={18} className="text-muted" aria-hidden="true" />
          </div>
          {recentReports.length ? (
            <div className="mt-4 space-y-3">
              {recentReports.map((report) => (
                <Link
                  key={report._id}
                  to="/teacher/reports"
                  className="block rounded-xl border border-line p-3.5 transition-colors hover:border-secondary"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{report.studentId?.userId?.name || 'Student'}</p>
                    <PerformanceBadge value={report.performance} />
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {report.activityId?.title} · {relativeDate(report.submittedAt)}
                  </p>
                  {!report.teacherFeedback && (
                    <p className="mt-2 text-xs font-semibold text-[#8B5429]">A short reply is waiting</p>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted">No home reports yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
