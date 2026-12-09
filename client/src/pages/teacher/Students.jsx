import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, Users } from 'lucide-react';
import Avatar from '../../components/Avatar';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { Input, Select, Textarea } from '../../components/Field';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import { PageSkeleton } from '../../components/Skeleton';
import api from '../../services/api';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { relativeDate } from '../../utils/labels';

const emptyForm = {
  name: '',
  email: '',
  password: '',
  age: '',
  learningPreferences: '',
  assignedTeacher: '',
};

export default function Students() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const { data, loading, error, reload } = useApi('/students');
  const { data: teacherData } = useApi(isAdmin ? '/admin/users?role=teacher' : null);
  const teachers = teacherData?.users || [];
  const { push } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const students = data?.students || [];

  const addStudent = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      await api.post('/students', form);
      push(`${form.name.split(' ')[0]}’s learning space is ready.`);
      setOpen(false);
      setForm(emptyForm);
      reload();
    } catch (err) {
      setFormError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Your learners"
        title="Students"
        description="Each student has their own learning space, home practice and a history you can review."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} aria-hidden="true" />
            Add student
          </Button>
        }
      />

      {loading && <PageSkeleton />}
      {error && <Card className="p-6 text-sm text-danger">{error}</Card>}

      {!loading && !error && students.length === 0 && (
        <EmptyState
          icon={Users}
          title="No students yet"
          description="Create a student account, then assign your first activity."
          action={<Button onClick={() => setOpen(true)}>Add your first student</Button>}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {students.map((student, index) => (
          <Card key={student._id} className="group p-5 transition-colors hover:border-secondary">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar name={student.name} index={index} size="lg" />
                <div>
                  <h2 className="font-display text-lg font-bold">{student.name}</h2>
                  <p className="text-xs text-muted">
                    {student.age ? `${student.age} years old · ` : ''}Joined {relativeDate(student.createdAt)}
                  </p>
                </div>
              </div>
              <Link
                to={`/teacher/students/${student._id}`}
                className="rounded-full p-2 text-muted transition-colors hover:bg-canvas hover:text-primary"
                aria-label={`Open ${student.name}'s profile`}
              >
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>

            <p className="mt-4 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-muted">
              {student.learningPreferences || 'No learning preferences noted yet.'}
            </p>

            <div className="mt-4 flex items-center justify-end border-t border-line pt-3">
              <Link
                to={`/teacher/students/${student._id}`}
                className="text-xs font-bold text-primary hover:underline"
              >
                Open profile
              </Link>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add a student"
        description="This creates a student login. You can choose their starter password and share it with the family."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button form="add-student" type="submit" loading={saving}>
              Create student
            </Button>
          </>
        }
      >
        <form id="add-student" onSubmit={addStudent} className="space-y-4">
          <Input
            label="Full name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
          <Input
            label="Student email"
            type="email"
            hint="Used to sign in to the learning space."
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            required
          />
          {isAdmin && (
            <Select
              label="Assigned teacher"
              value={form.assignedTeacher}
              onChange={(event) => setForm({ ...form, assignedTeacher: event.target.value })}
              required
            >
              <option value="">Choose a teacher</option>
              {teachers.map((teacher) => (
                <option key={teacher._id} value={teacher._id}>{teacher.name}</option>
              ))}
            </Select>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Starter password"
              type="password"
              hint="At least 8 characters."
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
              minLength={8}
            />
            <Input
              label="Age (optional)"
              type="number"
              min={3}
              max={99}
              value={form.age}
              onChange={(event) => setForm({ ...form, age: event.target.value })}
            />
          </div>
          <Textarea
            label="Learning preferences (optional)"
            hint="Sensory, communication or pacing notes that help others support this learner."
            value={form.learningPreferences}
            onChange={(event) => setForm({ ...form, learningPreferences: event.target.value })}
          />
          {formError && <p className="text-sm text-danger">{formError}</p>}
        </form>
      </Modal>
    </div>
  );
}
