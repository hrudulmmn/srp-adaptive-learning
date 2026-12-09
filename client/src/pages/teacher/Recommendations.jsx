import { useMemo, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import { PageSkeleton } from '../../components/Skeleton';
import { RecommendationBadge } from '../../components/StatusBadges';
import api from '../../services/api';
import useApi from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { formatDate, relativeDate } from '../../utils/labels';

const filters = [
  { value: 'pending', label: 'Waiting for you' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'all', label: 'Everything' },
];

function SupportingDetails({ data = {} }) {
  const rows = [];
  if (Array.isArray(data.independenceBySession)) {
    rows.push(
      `Recent independence: ${data.independenceBySession.map((n) => `${Math.round(n * 100)}%`).join(' · ')}`
    );
  }
  if (typeof data.schoolIndependence === 'number' && typeof data.homeIndependence === 'number') {
    rows.push(
      `School ${Math.round(data.schoolIndependence * 100)}% · Home ${Math.round(data.homeIndependence * 100)}%`
    );
  }
  if (data.lastPractisedAt) rows.push(`Last practised ${relativeDate(data.lastPractisedAt)}`);
  if (data.assignedAt && !data.lastPractisedAt) rows.push(`Assigned ${relativeDate(data.assignedAt)}`);
  if (data.stepTitle) rows.push(`Step: ${data.stepTitle}`);
  if (!rows.length) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {rows.map((row) => (
        <span key={row} className="rounded-full bg-canvas px-3 py-1 text-xs font-medium text-muted">
          {row}
        </span>
      ))}
    </div>
  );
}

export default function Recommendations() {
  const { data, loading, error, reload } = useApi('/recommendations');
  const { push } = useToast();
  const [filter, setFilter] = useState('pending');
  const [workingId, setWorkingId] = useState(null);

  const recommendations = data?.recommendations || [];
  const visible = useMemo(
    () =>
      recommendations.filter((item) => {
        if (filter === 'pending') return item.status === 'pending';
        if (filter === 'reviewed') return item.status !== 'pending';
        return true;
      }),
    [recommendations, filter]
  );

  const review = async (id, status) => {
    setWorkingId(id);
    try {
      await api.patch(`/recommendations/${id}`, { status });
      push(
        status === 'approved'
          ? 'Approved. The learning plan has been updated.'
          : 'Set aside. The current plan stays the same.'
      );
      reload();
    } catch (err) {
      push(err.friendlyMessage, 'error');
    } finally {
      setWorkingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Adaptive suggestions"
        title="Suggested next steps"
        description="Small, rule-based suggestions from recent practice. You decide what enters a learner’s plan."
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
                {recommendations.filter((item) => item.status === 'pending').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading && <PageSkeleton />}
      {error && <Card className="p-6 text-sm text-danger">{error}</Card>}

      {!loading && !error && visible.length === 0 && (
        <EmptyState
          icon={Sparkles}
          title={filter === 'pending' ? 'Nothing needs a decision' : 'No suggestions here'}
          description="Suggestions appear after a few sessions, when the pattern is strong enough to be useful."
        />
      )}

      <div className="space-y-4">
        {visible.map((recommendation) => {
          const studentName = recommendation.studentId?.userId?.name || 'Student';
          return (
            <Card key={recommendation._id} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <RecommendationBadge value={recommendation.recommendationType} />
                    <Badge tone={recommendation.status === 'pending' ? 'highlight' : 'neutral'}>
                      {recommendation.status}
                    </Badge>
                  </div>
                  <h2 className="mt-3 font-display text-lg font-bold">
                    {studentName} · {recommendation.activityId?.title}
                    {recommendation.stepOrder !== null ? ` · Step ${recommendation.stepOrder + 1}` : ''}
                  </h2>
                </div>
                <p className="text-xs text-muted">Suggested {formatDate(recommendation.createdAt)}</p>
              </div>

              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink">{recommendation.reason}</p>
              <SupportingDetails data={recommendation.supportingData} />

              {recommendation.status === 'pending' ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    loading={workingId === recommendation._id}
                    onClick={() => review(recommendation._id, 'approved')}
                  >
                    <Check size={14} aria-hidden="true" /> Approve suggestion
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={workingId === recommendation._id}
                    onClick={() => review(recommendation._id, 'rejected')}
                  >
                    <X size={14} aria-hidden="true" /> Keep current plan
                  </Button>
                </div>
              ) : (
                <p className="mt-4 text-xs text-muted">
                  {recommendation.status === 'approved' ? 'Approved' : 'Set aside'} by{' '}
                  {recommendation.reviewedBy?.name || 'you'} · {relativeDate(recommendation.reviewedAt)}
                </p>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
