import { Link, useParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowLeft, BarChart3, Clock3, HandHeart, Layers } from 'lucide-react';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import ProgressBar from '../../components/ProgressBar';
import { PageSkeleton } from '../../components/Skeleton';
import { PerformanceBadge } from '../../components/StatusBadges';
import useApi from '../../hooks/useApi';
import { formatDate } from '../../utils/labels';

const axis = { fontSize: 12, fill: '#78847D' };
const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #E7E9E2',
  boxShadow: '0 16px 40px -26px rgba(40,51,47,0.35)',
  fontSize: 12,
};

export default function Analytics() {
  const { id } = useParams();
  const { data, loading, error } = useApi(`/analytics/student/${id}`);

  if (loading) return <PageSkeleton />;
  if (error) return <Card className="p-6 text-sm text-danger">{error}</Card>;

  const { analytics, student } = data;
  const { summary, trend, categories, environments, difficultSteps, weeks, recent } = analytics;

  return (
    <div className="space-y-6">
      <Link
        to={`/teacher/students/${id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden="true" /> {student.name}
      </Link>

      <PageHeader
        eyebrow="Progress & independence"
        title="Learning analytics"
        description={`${student.name} is measured against their own history — never ranked against other learners.`}
        actions={
          <Button to={`/teacher/students/${id}`} variant="secondary">
            Back to profile
          </Button>
        }
      />

      {summary.sessions === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No sessions to chart yet"
          description="Analytics appear after the first learning session. Assign an activity to get started."
          action={<Button to={`/teacher/students/${id}`}>Back to profile</Button>}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Sessions recorded', value: summary.sessions, icon: Layers },
              { label: 'Independent steps', value: `${summary.independenceRate}%`, icon: BarChart3 },
              { label: 'Help requests', value: summary.helpRequests, icon: HandHeart },
              {
                label: 'Average session',
                value: `${Math.round(summary.averageDuration / 60)} min`,
                icon: Clock3,
              },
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
            <Card className="p-6 lg:col-span-7">
              <h2 className="text-lg font-bold">Independence over time</h2>
              <p className="mt-1 text-sm text-muted">Each point is one recorded session.</p>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid stroke="#E7E9E2" vertical={false} />
                    <XAxis dataKey="date" tick={axis} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={axis} axisLine={false} tickLine={false} unit="%" />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Line
                      type="monotone"
                      dataKey="independence"
                      name="Independent steps"
                      stroke="#245B4A"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#245B4A' }}
                      activeDot={{ r: 5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="completion"
                      name="Steps completed"
                      stroke="#EBA978"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6 lg:col-span-5">
              <h2 className="text-lg font-bold">Home & school</h2>
              <p className="mt-1 text-sm text-muted">A shared plan works best when both settings align.</p>
              <div className="mt-5 space-y-5">
                {environments.map((environment) => (
                  <div key={environment.environment}>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold capitalize">{environment.environment}</p>
                      <p className="text-sm font-bold text-primary">{environment.independence}%</p>
                    </div>
                    <ProgressBar
                      value={environment.independence}
                      tone={environment.environment === 'home' ? 'accent' : 'primary'}
                      className="mt-2"
                      label={`${environment.sessions} session${environment.sessions === 1 ? '' : 's'}`}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-xl bg-canvas p-3.5 text-xs leading-relaxed text-muted">
                A difference between settings is information, not a judgement. It can point to what
                support travels well and what needs sharing.
              </div>
            </Card>

            <Card className="p-6 lg:col-span-6">
              <h2 className="text-lg font-bold">Independence by category</h2>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categories} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid stroke="#E7E9E2" vertical={false} />
                    <XAxis dataKey="category" tick={axis} axisLine={false} tickLine={false} interval={0} />
                    <YAxis domain={[0, 100]} tick={axis} axisLine={false} tickLine={false} unit="%" />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#F7F6F0' }} />
                    <Bar dataKey="independence" name="Independent steps" fill="#A8C5AE" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6 lg:col-span-6">
              <h2 className="text-lg font-bold">Practice frequency</h2>
              <p className="mt-1 text-sm text-muted">Sessions per week over the last six weeks.</p>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeks} margin={{ top: 8, right: 12, left: -22, bottom: 0 }}>
                    <CartesianGrid stroke="#E7E9E2" vertical={false} />
                    <XAxis dataKey="week" tick={axis} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={axis} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#F7F6F0' }} />
                    <Bar dataKey="sessions" name="Sessions" fill="#EBA978" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="p-6 lg:col-span-5">
              <h2 className="text-lg font-bold">Steps needing more practice</h2>
              <p className="mt-1 text-sm text-muted">Where prompts or extra attempts appeared.</p>
              {difficultSteps.length ? (
                <ol className="mt-4 space-y-3">
                  {difficultSteps.map((step) => (
                    <li key={`${step.activity}-${step.stepOrder}`} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/25 text-xs font-bold text-[#8B5429]">
                        {step.count}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{step.step}</p>
                        <p className="text-xs text-muted">
                          {step.activity} · step {step.stepOrder}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 text-sm text-muted">No step needed repeated support. Lovely and steady.</p>
              )}
            </Card>

            <Card className="p-6 lg:col-span-7">
              <h2 className="text-lg font-bold">Recent sessions</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                      <th className="pb-2 font-semibold">Date</th>
                      <th className="pb-2 font-semibold">Activity</th>
                      <th className="pb-2 font-semibold">Setting</th>
                      <th className="pb-2 font-semibold">Independence</th>
                      <th className="pb-2 font-semibold">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {recent.map((session) => (
                      <tr key={session._id}>
                        <td className="py-3 text-xs text-muted">{formatDate(session.date)}</td>
                        <td className="py-3 pr-3 font-medium">{session.activity}</td>
                        <td className="py-3 text-xs capitalize text-muted">{session.environment}</td>
                        <td className="py-3 text-xs font-semibold text-primary">{session.independence}%</td>
                        <td className="py-3"><PerformanceBadge value={session.performance} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
