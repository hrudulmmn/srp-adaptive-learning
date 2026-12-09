import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  MessageSquareText,
  Pencil,
  Plus,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { Input, Select, Textarea } from '../../components/Field';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import ProgressBar from '../../components/ProgressBar';
import { PageSkeleton } from '../../components/Skeleton';
import {
  CategoryBadge,
  DifficultyBadge,
  PerformanceBadge,
  RecommendationBadge,
} from '../../components/StatusBadges';
import api from '../../services/api';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { assistanceLabel, relativeDate } from '../../utils/labels';

const independenceOf = (sessions) => {
  const completed = sessions.reduce((sum, s) => sum + (s.stepsCompleted || 0), 0);
  const independent = sessions.reduce((sum, s) => sum + (s.stepsIndependent || 0), 0);
  return completed ? Math.round((independent / completed) * 100) : 0;
};

export default function StudentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const { push } = useToast();

  const { data: studentData, loading, error, reload: reloadStudent } = useApi(`/students/${id}`);
  const { data: teacherData } = useApi(isAdmin ? '/admin/users?role=teacher' : null);
  const teachers = teacherData?.users || [];
  const { data: assignmentData, reload: reloadAssignments } = useApi(`/assignments/student/${id}`);
  const { data: sessionData, reload: reloadSessions } = useApi(`/sessions/student/${id}`);
  const { data: recData, reload: reloadRecs } = useApi(`/recommendations/student/${id}`);
  const { data: reportData, reload: reloadReports } = useApi(`/reports/child/${id}`);
  const { data: activityData } = useApi('/activities');

  const [editOpen, setEditOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    age: '',
    learningPreferences: '',
    assignedTeacher: '',
  });
  const [activityId, setActivityId] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const student = studentData?.student;
  const assignments = assignmentData?.assignments || [];
  const sessions = sessionData?.sessions || [];
  const recommendations = recData?.recommendations || [];
  const reports = reportData?.reports || [];
  const activities = activityData?.activities || [];

  const independence = useMemo(() => independenceOf(sessions), [sessions]);
  const activeCount = assignments.filter((a) => a.status === 'assigned').length;
  const pendingRecs = recommendations.filter((r) => r.status === 'pending');
  const selectedActivity = activities.find((a) => a._id === activityId);

  if (loading) return <PageSkeleton />;
  if (error) return <Card className="p-6 text-sm text-danger">{error}</Card>;

  const openEdit = () => {
    setEditForm({
      name: student.name,
      email: student.email,
      age: student.age || '',
      learningPreferences: student.learningPreferences || '',
      assignedTeacher: student.assignedTeacher || '',
    });
    setModalError('');
    setEditOpen(true);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      await api.put(`/students/${id}`, editForm);
      await reloadStudent();
      setEditOpen(false);
      push('Profile updated.');
    } catch (err) {
      setModalError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  const assign = async (event) => {
    event.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      await api.post('/assignments', { studentId: id, activityId });
      await Promise.all([reloadAssignments(), reloadStudent()]);
      setAssignOpen(false);
      setActivityId('');
      push('Activity assigned.');
    } catch (err) {
      setModalError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  const review = async (recommendationId, status) => {
    try {
      await api.patch(`/recommendations/${recommendationId}`, { status });
      await Promise.all([reloadRecs(), reloadAssignments(), reloadStudent()]);
      push(status === 'approved' ? 'Suggestion approved.' : 'Suggestion set aside.');
    } catch (err) {
      push(err.friendlyMessage, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/teacher/students"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden="true" /> All students
      </Link>

      <PageHeader
        eyebrow="Student profile"
        title={student.name}
        description={
          student.age
            ? `${student.age} years old · Learning preferences and progress in one place.`
            : 'Learning preferences and progress in one place.'
        }
        actions={
          <>
            <Button to={`/teacher/students/${id}/analytics`} variant="secondary">
              <BarChart3 size={16} aria-hidden="true" />
              Analytics
            </Button>
            <Button variant="secondary" onClick={openEdit}>
              <Pencil size={16} aria-hidden="true" />
              Edit
            </Button>
            <Button onClick={() => setAssignOpen(true)}>
              <Plus size={16} aria-hidden="true" />
              Assign activity
            </Button>
          </>
        }
      />

      <Card className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Recorded sessions', value: sessions.length, icon: CalendarDays },
          { label: 'Independent steps', value: `${independence}%`, icon: Check },
          { label: 'Active assignments', value: activeCount, icon: BookOpen },
          { label: 'Home reports', value: reports.length, icon: MessageSquareText },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-center gap-3 rounded-xl bg-canvas p-3.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-primary">
                <Icon size={17} aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-lg font-bold leading-tight">{item.value}</p>
                <p className="text-xs text-muted">{item.label}</p>
              </div>
            </div>
          );
        })}
      </Card>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Assigned activities</h2>
                <p className="mt-1 text-sm text-muted">Reusable activities, assigned just to this learner.</p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => setAssignOpen(true)}>
                <Plus size={15} aria-hidden="true" /> Assign
              </Button>
            </div>
            {assignments.length ? (
              <div className="mt-4 space-y-2.5">
                {assignments.map((assignment) => {
                  const activity = assignment.activityId;
                  return (
                    <div
                      key={assignment._id}
                      className="flex flex-col gap-2 rounded-xl border border-line p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold">{activity?.title || 'Activity'}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {activity?.category && <CategoryBadge value={activity.category} />}
                          {activity?.difficulty && <DifficultyBadge value={activity.difficulty} />}
                          <span className="text-xs text-muted">
                            · {assignment.status === 'completed' ? 'Completed' : 'Active'}{' '}
                            {relativeDate(assignment.status === 'completed' ? assignment.completedAt : assignment.assignedAt)}
                          </span>
                        </div>
                      </div>
                      <Badge tone={assignment.status === 'completed' ? 'success' : 'primary'}>
                        {assignment.status === 'completed' ? 'Completed' : 'In progress'}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                className="mt-4"
                icon={BookOpen}
                title="No activities assigned"
                description="Choose one of your activities and assign it to start this learner’s practice."
                action={<Button size="sm" onClick={() => setAssignOpen(true)}>Assign an activity</Button>}
              />
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-primary" aria-hidden="true" />
              <h2 className="text-lg font-bold">Suggested next steps</h2>
            </div>
            <p className="mt-1 text-sm text-muted">
              Based on recent practice. Suggestions never change the plan until you approve them.
            </p>
            {recommendations.length ? (
              <div className="mt-4 space-y-3">
                {recommendations.slice(0, 6).map((recommendation) => (
                  <div key={recommendation._id} className="rounded-xl border border-line p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <RecommendationBadge value={recommendation.recommendationType} />
                      <span className="text-xs font-semibold text-muted">
                        {recommendation.activityId?.title}
                        {recommendation.stepOrder !== null
                          ? ` · Step ${recommendation.stepOrder + 1}`
                          : ''}
                      </span>
                      {recommendation.status !== 'pending' && (
                        <Badge tone={recommendation.status === 'approved' ? 'success' : 'neutral'}>
                          {recommendation.status}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink">{recommendation.reason}</p>
                    {recommendation.status === 'pending' && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => review(recommendation._id, 'approved')}
                        >
                          <Check size={14} aria-hidden="true" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => review(recommendation._id, 'rejected')}
                        >
                          <X size={14} aria-hidden="true" /> Set aside
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">No suggestions right now. Keep practising.</p>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Recent sessions</h2>
              <span className="text-xs text-muted">{sessions.length} recorded</span>
            </div>
            {sessions.length ? (
              <div className="mt-4 divide-y divide-line">
                {sessions.slice(0, 6).map((session) => (
                  <div key={session._id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{session.activityId?.title}</p>
                      <p className="text-xs text-muted">
                        {session.environment === 'home' ? 'Home' : 'School'} ·{' '}
                        {relativeDate(session.completedAt)} · {session.stepsCompleted}/
                        {session.stepResults?.length || 0} steps
                      </p>
                    </div>
                    <ProgressBar
                      value={
                        session.stepResults?.length
                          ? (session.stepsIndependent / session.stepResults.length) * 100
                          : 0
                      }
                      className="w-28"
                    />
                    <PerformanceBadge value={session.performance} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">No sessions yet.</p>
            )}
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <UserRound size={17} className="text-primary" aria-hidden="true" />
              <h2 className="text-base font-bold">Learning notes</h2>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">
              {student.learningPreferences || 'No preferences noted yet. Edit the profile to add them.'}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Latest home reports</h2>
              <Link to="/teacher/reports" className="text-xs font-bold text-primary hover:underline">
                All reports
              </Link>
            </div>
            {reports.length ? (
              <div className="mt-3 space-y-3">
                {reports.slice(0, 3).map((report) => (
                  <Link
                    key={report._id}
                    to="/teacher/reports"
                    className="block rounded-xl border border-line p-3 transition-colors hover:border-secondary"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{report.activityId?.title}</p>
                      <PerformanceBadge value={report.performance} />
                    </div>
                    <p className="mt-1 text-xs text-muted">{relativeDate(report.submittedAt)}</p>
                    {report.observations && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                        {report.observations}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">No home reports yet.</p>
            )}
          </Card>
        </div>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit student profile"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button form="edit-student" type="submit" loading={saving}>Save changes</Button>
          </>
        }
      >
        <form id="edit-student" onSubmit={saveProfile} className="space-y-4">
          <Input
            label="Full name"
            value={editForm.name}
            onChange={(event) => setEditForm({ ...editForm, name: event.target.value })}
          />
          <Input
            label="Email"
            type="email"
            value={editForm.email}
            onChange={(event) => setEditForm({ ...editForm, email: event.target.value })}
          />
          <Input
            label="Age"
            type="number"
            min={3}
            max={99}
            value={editForm.age}
            onChange={(event) => setEditForm({ ...editForm, age: event.target.value })}
          />
          {isAdmin && (
            <Select
              label="Assigned teacher"
              value={editForm.assignedTeacher}
              onChange={(event) => setEditForm({ ...editForm, assignedTeacher: event.target.value })}
            >
              {teachers.map((teacher) => (
                <option key={teacher._id} value={teacher._id}>{teacher.name}</option>
              ))}
            </Select>
          )}
          <Textarea
            label="Learning preferences"
            value={editForm.learningPreferences}
            onChange={(event) => setEditForm({ ...editForm, learningPreferences: event.target.value })}
          />
          {modalError && <p className="text-sm text-danger">{modalError}</p>}
        </form>
      </Modal>

      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Assign an activity"
        description="Choose from your activity library. The learner will see it in their space right away."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignOpen(false)}>Cancel</Button>
            <Button form="assign-activity" type="submit" loading={saving} disabled={!activityId}>
              Assign activity
            </Button>
          </>
        }
      >
        <form id="assign-activity" onSubmit={assign} className="space-y-4">
          <Select
            label="Activity"
            value={activityId}
            onChange={(event) => setActivityId(event.target.value)}
            required
          >
            <option value="">Choose an activity</option>
            {activities.map((activity) => (
              <option key={activity._id} value={activity._id}>
                {activity.title} · {activity.steps.length} steps
              </option>
            ))}
          </Select>
          {selectedActivity && (
            <div className="rounded-xl bg-canvas p-4">
              <div className="flex flex-wrap gap-1.5">
                <CategoryBadge value={selectedActivity.category} />
                <DifficultyBadge value={selectedActivity.difficulty} />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{selectedActivity.description}</p>
              <p className="mt-2 text-xs text-muted">
                {selectedActivity.steps.length} steps · about {selectedActivity.estimatedMinutes} minutes
              </p>
            </div>
          )}
          {modalError && <p className="text-sm text-danger">{modalError}</p>}
        </form>
      </Modal>
    </div>
  );
}
