import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Layers, Pencil, Plus, Shapes, Trash2 } from 'lucide-react';
import ActivityArt from '../../components/ActivityArt';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import { PageSkeleton } from '../../components/Skeleton';
import { CategoryBadge, DifficultyBadge } from '../../components/StatusBadges';
import api from '../../services/api';
import useApi from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';

export default function Activities() {
  const { data, loading, error, reload } = useApi('/activities');
  const { push } = useToast();
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const activities = data?.activities || [];

  const remove = async () => {
    setDeleting(true);
    try {
      await api.delete(`/activities/${pendingDelete._id}`);
      push('Activity deleted.');
      setPendingDelete(null);
      reload();
    } catch (err) {
      push(err.friendlyMessage, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Activity library"
        title="Activities"
        description="Build reusable routines once, then assign them to any learner who is ready."
        actions={
          <Button to="/teacher/activities/new">
            <Plus size={16} aria-hidden="true" />
            New activity
          </Button>
        }
      />

      {loading && <PageSkeleton />}
      {error && <Card className="p-6 text-sm text-danger">{error}</Card>}

      {!loading && !error && activities.length === 0 && (
        <EmptyState
          icon={Shapes}
          title="Your library is empty"
          description="Start with a familiar daily routine. Short, clear steps work best."
          action={<Button to="/teacher/activities/new">Create your first activity</Button>}
        />
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {activities.map((activity) => (
          <Card key={activity._id} className="group overflow-hidden">
            <Link to={`/teacher/activities/${activity._id}/edit`} className="block">
              <ActivityArt
                art={activity.coverImage}
                className="aspect-[16/10] border-b border-line transition-transform duration-300 group-hover:scale-[1.015]"
              />
            </Link>
            <div className="p-5">
              <div className="flex flex-wrap items-center gap-1.5">
                <CategoryBadge value={activity.category} />
                <DifficultyBadge value={activity.difficulty} />
              </div>
              <Link to={`/teacher/activities/${activity._id}/edit`} className="mt-3 block">
                <h2 className="font-display text-lg font-bold leading-snug hover:text-primary">
                  {activity.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
                  {activity.description}
                </p>
              </Link>
              <div className="mt-4 flex items-center gap-4 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Layers size={14} aria-hidden="true" /> {activity.steps.length} steps
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} aria-hidden="true" /> {activity.estimatedMinutes} min
                </span>
                <span>·</span>
                <span>{activity.assignmentCount} assigned</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <Link
                  to={`/teacher/activities/${activity._id}/edit`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  <Pencil size={14} aria-hidden="true" /> Edit activity
                </Link>
                <button
                  type="button"
                  onClick={() => setPendingDelete(activity)}
                  className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"
                  aria-label={`Delete ${activity.title}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete this activity?"
        description="This removes it from your library. Activities with assignments cannot be deleted so learner history stays intact."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPendingDelete(null)}>Cancel</Button>
            <Button variant="danger" loading={deleting} onClick={remove}>
              Delete activity
            </Button>
          </>
        }
      >
        <p className="rounded-xl bg-canvas p-4 text-sm font-semibold">{pendingDelete?.title}</p>
      </Modal>
    </div>
  );
}
