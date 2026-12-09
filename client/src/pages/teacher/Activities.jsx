import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Copy, Eye, Layers, Pencil, Plus, Shapes, Trash2 } from 'lucide-react';
import ActivityArt from '../../components/ActivityArt';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { Input, Select } from '../../components/Field';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import { PageSkeleton } from '../../components/Skeleton';
import { CategoryBadge, DifficultyBadge } from '../../components/StatusBadges';
import api from '../../services/api';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Activities() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi('/activities');
  const { push } = useToast();
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [source, setSource] = useState('all');

  const activities = data?.activities || [];
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((activity) => {
      const mine = String(activity.createdBy) === String(user._id);
      if (source === 'mine' && !mine) return false;
      if (source === 'platform' && !activity.isPlatform) return false;
      if (!q) return true;
      return `${activity.title} ${activity.description} ${activity.category}`.toLowerCase().includes(q);
    });
  }, [activities, search, source, user._id]);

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

  const duplicate = async (activity) => {
    try {
      const { data: res } = await api.post(`/activities/${activity._id}/duplicate`);
      push('Activity copied to your library.');
      reload();
      return res.activity;
    } catch (err) {
      push(err.friendlyMessage, 'error');
      return null;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Activity library"
        title="Activities"
        description="Use platform activities or build your own. You can duplicate a platform activity to customize it."
        actions={
          <Button to="/teacher/activities/new">
            <Plus size={16} aria-hidden="true" />
            New activity
          </Button>
        }
      />

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
          <Input
            label="Search activities"
            placeholder="Search by title or description"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select label="Source" value={source} onChange={(event) => setSource(event.target.value)}>
            <option value="all">All activities</option>
            <option value="platform">Platform library</option>
            <option value="mine">My activities</option>
          </Select>
        </div>
      </Card>

      {loading && <PageSkeleton />}
      {error && <Card className="p-6 text-sm text-danger">{error}</Card>}

      {!loading && !error && activities.length === 0 && (
        <EmptyState
          icon={Shapes}
          title="No activities yet"
          description="Create a routine or wait for platform activities to appear here."
          action={<Button to="/teacher/activities/new">Create your first activity</Button>}
        />
      )}

      {!loading && !error && activities.length > 0 && visible.length === 0 && (
        <EmptyState icon={Shapes} title="No matching activities" description="Try a different search or filter." />
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((activity) => {
          const mine = String(activity.createdBy) === String(user._id);
          const canEdit = mine || user.role === 'admin';
          const link = `/teacher/activities/${activity._id}/edit`;
          return (
            <Card key={activity._id} className="group overflow-hidden">
              <Link to={link} className="block">
                <ActivityArt
                  art={activity.coverImage}
                  className="aspect-[16/10] border-b border-line transition-transform duration-300 group-hover:scale-[1.015]"
                />
              </Link>
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <CategoryBadge value={activity.category} />
                  <DifficultyBadge value={activity.difficulty} />
                  {activity.isPlatform && <Badge tone="primary">Platform</Badge>}
                  {mine && !activity.isPlatform && <Badge tone="neutral">My activity</Badge>}
                </div>
                <Link to={link} className="mt-3 block">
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
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <div className="flex flex-wrap gap-3">
                    <Link
                      to={link}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                    >
                      {canEdit ? <Pencil size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                      {canEdit ? 'Edit activity' : 'Preview'}
                    </Link>
                    {!canEdit && (
                      <button
                        type="button"
                        onClick={() => duplicate(activity)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                      >
                        <Copy size={14} aria-hidden="true" /> Duplicate
                      </button>
                    )}
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setPendingDelete(activity)}
                      className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"
                      aria-label={`Delete ${activity.title}`}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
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
