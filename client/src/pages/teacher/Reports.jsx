import { useMemo, useState } from 'react';
import { MessageSquareText, Send } from 'lucide-react';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import { PageSkeleton } from '../../components/Skeleton';
import { PerformanceBadge } from '../../components/StatusBadges';
import api from '../../services/api';
import useApi from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { assistanceLabel, relativeDate } from '../../utils/labels';

const filters = [
  { value: 'all', label: 'All reports' },
  { value: 'pending', label: 'Awaiting reply' },
  { value: 'replied', label: 'Replied' },
];

export default function Reports() {
  const { data, loading, error, reload } = useApi('/reports');
  const { push } = useToast();
  const [filter, setFilter] = useState('all');
  const [drafts, setDrafts] = useState({});
  const [sendingId, setSendingId] = useState(null);

  const reports = data?.reports || [];
  const visible = useMemo(
    () =>
      reports.filter((report) => {
        if (filter === 'pending') return !report.teacherFeedback;
        if (filter === 'replied') return Boolean(report.teacherFeedback);
        return true;
      }),
    [reports, filter]
  );

  const sendFeedback = async (reportId) => {
    const feedback = (drafts[reportId] || '').trim();
    if (!feedback) {
      push('Write a short reply first.', 'error');
      return;
    }
    setSendingId(reportId);
    try {
      await api.patch(`/reports/${reportId}/feedback`, { feedback });
      push('Reply shared with the learner.');
      setDrafts((current) => ({ ...current, [reportId]: '' }));
      reload();
    } catch (err) {
      push(err.friendlyMessage, 'error');
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Home & school"
        title="Home reports"
        description="See how practice goes at home. A short, specific reply helps the same approach carry across settings."
      />

      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              filter === item.value
                ? 'border-primary bg-primary text-white'
                : 'border-line bg-surface text-muted hover:border-secondary hover:text-ink'
            }`}
          >
            {item.label}
            {item.value === 'pending' && (
              <span className="ml-2 rounded-full bg-highlight px-1.5 py-0.5 text-[10px] font-bold text-[#7A6520]">
                {reports.filter((report) => !report.teacherFeedback).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading && <PageSkeleton />}
      {error && <Card className="p-6 text-sm text-danger">{error}</Card>}

      {!loading && !error && visible.length === 0 && (
        <EmptyState
          icon={MessageSquareText}
          title={filter === 'pending' ? 'No reports waiting' : 'No reports here yet'}
          description="When a learner records practice at home, the report will appear here."
        />
      )}

      <div className="space-y-4">
        {visible.map((report) => {
          const studentName = report.studentId?.userId?.name || 'Student';
          const completed = report.stepResults.filter((step) => step.completed).length;
          return (
            <Card key={report._id} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold">{studentName}</h2>
                    <Badge tone="secondary">Home report</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {report.activityId?.title} · submitted by {report.submittedBy?.name || 'Student'} ·{' '}
                    {relativeDate(report.submittedAt)}
                  </p>
                </div>
                <PerformanceBadge value={report.performance} />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto]">
                <div className="rounded-xl bg-canvas p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">Observation</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink">
                    {report.observations || 'No written observation was added.'}
                  </p>
                </div>
                <div className="rounded-xl border border-line p-4 sm:w-44">
                  <p className="font-display text-2xl font-bold">
                    {completed}
                    <span className="text-base font-semibold text-muted">/{report.stepResults.length}</span>
                  </p>
                  <p className="mt-1 text-xs text-muted">steps completed at home</p>
                </div>
              </div>

              <details className="mt-4 rounded-xl border border-line">
                <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-primary">
                  View step-by-step detail
                </summary>
                <ul className="divide-y divide-line border-t border-line">
                  {report.stepResults.map((step) => (
                    <li key={step.stepOrder} className="flex flex-wrap items-center gap-2 px-4 py-2.5 text-sm">
                      <span className="w-6 text-xs font-bold text-muted">{step.stepOrder + 1}</span>
                      <span className="min-w-0 flex-1">{step.title || `Step ${step.stepOrder + 1}`}</span>
                      {step.completed ? <Badge tone="success">Done</Badge> : <Badge tone="neutral">Not today</Badge>}
                      {step.assistanceType && <Badge tone="accent">{assistanceLabel(step.assistanceType)}</Badge>}
                    </li>
                  ))}
                </ul>
              </details>

              {report.teacherFeedback ? (
                <div className="mt-4 rounded-xl border border-secondary/60 bg-secondary/10 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">Your reply</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink">{report.teacherFeedback}</p>
                  <p className="mt-1.5 text-xs text-muted">{relativeDate(report.feedbackAt)}</p>
                </div>
              ) : (
                <div className="mt-4">
                  <label htmlFor={`feedback-${report._id}`} className="text-sm font-semibold">
                    Reply to the learner
                  </label>
                  <textarea
                    id={`feedback-${report._id}`}
                    rows={2}
                    value={drafts[report._id] || ''}
                    onChange={(event) =>
                      setDrafts((current) => ({ ...current, [report._id]: event.target.value }))
                    }
                    placeholder="e.g. Thank you for sharing this. At school we are using the picture card first — let’s try the same order at home."
                    className="field mt-1.5 resize-y"
                  />
                  <Button
                    size="sm"
                    className="mt-2"
                    loading={sendingId === report._id}
                    onClick={() => sendFeedback(report._id)}
                  >
                    <Send size={14} aria-hidden="true" /> Send reply
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
