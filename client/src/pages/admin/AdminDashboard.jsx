import { Link } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  GraduationCap,
  MessageSquareText,
  Sparkles,
  Users,
} from 'lucide-react';
import Avatar from '../../components/Avatar';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import PageHeader from '../../components/PageHeader';
import { PageSkeleton } from '../../components/Skeleton';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { greeting, relativeDate } from '../../utils/labels';

const roleTone = { admin: 'primary', teacher: 'secondary', student: 'neutral' };

export default function AdminDashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useApi('/dashboard');

  if (loading) return <PageSkeleton />;
  if (error) return <Card className="p-6 text-sm text-danger">{error}</Card>;

  const { stats, users, learners } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administrator overview"
        title={`${greeting()}, ${user.name.split(' ')[0]}.`}
        description="A platform-wide view of staff, learners and learning activity."
        actions={
          <Button to="/admin/users">
            <Users size={16} aria-hidden="true" />
            Manage users
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Teachers', value: stats.teachers, icon: GraduationCap },
          { label: 'Learners', value: stats.students, icon: Users },
          { label: 'Activities', value: stats.activities, icon: BookOpen },
          { label: 'Sessions recorded', value: stats.sessions, icon: Activity },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="flex items-center gap-3 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-highlight/70 text-primary">
                <Icon size={18} aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-xl font-bold">{item.value}</p>
                <p className="text-xs text-muted">{item.label}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">People</h2>
              <p className="mt-1 text-sm text-muted">
                {stats.activeUsers} active account{stats.activeUsers === 1 ? '' : 's'}.
              </p>
            </div>
            <Link to="/admin/users" className="text-xs font-bold text-primary hover:underline">
              Manage
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {users.slice(0, 6).map((person, index) => (
              <div key={person._id} className="flex items-center gap-3 rounded-xl border border-line p-3">
                <Avatar name={person.name} index={index} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{person.name}</p>
                  <p className="truncate text-xs text-muted">{person.email}</p>
                </div>
                <Badge tone={roleTone[person.role]}>{person.role}</Badge>
                {!person.active && <Badge tone="neutral">Inactive</Badge>}
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Learner profiles</h2>
              <p className="mt-1 text-sm text-muted">Every learner and their assigned teacher.</p>
            </div>
            <Link to="/teacher/students" className="text-xs font-bold text-primary hover:underline">
              All learners
            </Link>
          </div>
          {learners.length ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                    <th className="pb-2 font-semibold">Learner</th>
                    <th className="pb-2 font-semibold">Teacher</th>
                    <th className="pb-2 font-semibold">Age</th>
                    <th className="pb-2 font-semibold">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {learners.map((learner) => (
                    <tr key={learner._id}>
                      <td className="py-3 pr-3">
                        <Link
                          to={`/teacher/students/${learner._id}`}
                          className="font-semibold text-primary hover:underline"
                        >
                          {learner.name}
                        </Link>
                        <p className="text-xs text-muted">{learner.email}</p>
                      </td>
                      <td className="py-3 pr-3 text-xs text-muted">{learner.teacher}</td>
                      <td className="py-3 pr-3 text-xs text-muted">{learner.age || '—'}</td>
                      <td className="py-3 text-xs text-muted">{relativeDate(learner.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted">No learner profiles yet.</p>
          )}
        </Card>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Card className="flex items-center gap-3 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-highlight/70 text-primary">
            <MessageSquareText size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-xl font-bold">{stats.homeReports}</p>
            <p className="text-xs text-muted">Home reports</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-highlight/70 text-primary">
            <Sparkles size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-xl font-bold">{stats.pendingRecommendations}</p>
            <p className="text-xs text-muted">Suggestions waiting for review</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
