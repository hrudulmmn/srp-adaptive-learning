import { useMemo, useState } from 'react';
import { Copy, KeyRound, Plus, UserCheck, UserX } from 'lucide-react';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { Input, Select } from '../../components/Field';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import { PageSkeleton } from '../../components/Skeleton';
import api from '../../services/api';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { relativeDate } from '../../utils/labels';

const emptyTeacher = { name: '', email: '' };
const emptyStudent = { name: '', email: '', age: '', learningPreferences: '', assignedTeacher: '' };

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { data, loading, error, reload } = useApi('/admin/users');
  const { data: studentData, reload: reloadStudents } = useApi('/students');
  const { push } = useToast();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [createMode, setCreateMode] = useState(null); // 'teacher' | 'student'
  const [form, setForm] = useState(emptyTeacher);
  const [resetFor, setResetFor] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);
  const [createdCreds, setCreatedCreds] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const users = data?.users || [];
  const teachers = users.filter((u) => u.role === 'teacher' && u.active);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((person) => {
      if (roleFilter !== 'all' && person.role !== roleFilter) return false;
      if (!q) return true;
      return `${person.name} ${person.email} ${person.role}`.toLowerCase().includes(q);
    });
  }, [users, search, roleFilter]);

  const closeCreate = () => {
    setCreateMode(null);
    setForm(emptyTeacher);
    setModalError('');
  };

  const openCreate = (mode) => {
    setModalError('');
    setForm(mode === 'student' ? emptyStudent : emptyTeacher);
    setCreateMode(mode);
  };

  const createAccount = async (event) => {
    event.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      if (createMode === 'teacher') {
        const { data: res } = await api.post('/admin/users', {
          name: form.name,
          email: form.email,
        });
        setCreatedCreds({
          name: res.user.name,
          email: res.user.email,
          password: res.temporaryPassword,
          role: 'Teacher',
        });
      } else {
        const { data: res } = await api.post('/students', {
          name: form.name,
          email: form.email,
          age: form.age || undefined,
          learningPreferences: form.learningPreferences || '',
          assignedTeacher: form.assignedTeacher,
        });
        setCreatedCreds({
          name: res.student.name,
          email: res.student.email,
          password: res.temporaryPassword,
          role: 'Student',
        });
        reloadStudents();
      }
      closeCreate();
      reload();
      push('Account created.');
    } catch (err) {
      setModalError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (person) => {
    try {
      await api.patch(`/admin/users/${person._id}`, { active: !person.active });
      push(person.active ? 'Account deactivated.' : 'Account reactivated.');
      setConfirmAction(null);
      reload();
    } catch (err) {
      push(err.friendlyMessage, 'error');
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      await api.patch(`/admin/users/${resetFor._id}/password`, { password: newPassword });
      push('Password reset. The user will set a new password on next sign-in.');
      setResetFor(null);
      setNewPassword('');
    } catch (err) {
      setModalError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      push('Copied.');
    } catch {
      push('Could not copy. Please copy it manually.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Users"
        description="Create staff and student accounts, deactivate access and reset passwords."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => openCreate('student')}>
              <Plus size={16} aria-hidden="true" />
              Add student
            </Button>
            <Button onClick={() => openCreate('teacher')}>
              <Plus size={16} aria-hidden="true" />
              Add teacher
            </Button>
          </div>
        }
      />

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
          <Input
            label="Search accounts"
            placeholder="Search by name, email or role"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select label="Role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
            <option value="all">All roles</option>
            <option value="admin">Admin</option>
            <option value="teacher">Teacher</option>
            <option value="student">Student</option>
          </Select>
        </div>
      </Card>

      {loading && <PageSkeleton />}
      {error && <Card className="p-6 text-sm text-danger">{error}</Card>}

      {!loading && !error && visible.length === 0 && (
        <EmptyState
          icon={UserCheck}
          title="No matching accounts"
          description="Try a different search or create a new account."
        />
      )}

      {visible.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Joined</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((person) => (
                <tr key={person._id}>
                  <td className="px-5 py-3">
                    <p className="font-semibold">{person.name}</p>
                    <p className="text-xs text-muted">{person.email}</p>
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={person.role === 'admin' ? 'primary' : person.role === 'teacher' ? 'secondary' : 'neutral'}>
                      {person.role}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={person.active ? 'success' : 'neutral'}>
                      {person.active ? 'Active' : 'Deactivated'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-xs text-muted">{relativeDate(person.createdAt)}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setModalError('');
                          setNewPassword('');
                          setResetFor(person);
                        }}
                      >
                        <KeyRound size={14} aria-hidden="true" /> Reset password
                      </Button>
                      {person._id !== currentUser._id && (
                        <Button
                          size="sm"
                          variant={person.active ? 'ghost' : 'primary'}
                          onClick={() => setConfirmAction(person)}
                        >
                          {person.active ? (
                            <><UserX size={14} aria-hidden="true" /> Deactivate</>
                          ) : (
                            <><UserCheck size={14} aria-hidden="true" /> Reactivate</>
                          )}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={createMode !== null}
        onClose={closeCreate}
        title={createMode === 'student' ? 'Add a student account' : 'Add a teacher account'}
        description={
          createMode === 'student'
            ? 'The system creates a temporary password. The student will be asked to change it on first sign-in.'
            : 'The system creates a temporary password. The teacher will be asked to change it on first sign-in.'
        }
        footer={
          <>
            <Button variant="secondary" onClick={closeCreate}>Cancel</Button>
            <Button form="create-account" type="submit" loading={saving}>Create account</Button>
          </>
        }
      >
        <form id="create-account" onSubmit={createAccount} className="space-y-4">
          <Input
            label="Full name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
          <Input
            label="Email address"
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            required
          />
          {createMode === 'student' && (
            <>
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
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Age"
                  type="number"
                  min={3}
                  max={99}
                  value={form.age}
                  onChange={(event) => setForm({ ...form, age: event.target.value })}
                />
              </div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Learning preferences</span>
                <textarea
                  rows={3}
                  value={form.learningPreferences}
                  onChange={(event) => setForm({ ...form, learningPreferences: event.target.value })}
                  className="field resize-y"
                  placeholder="e.g. Visual instructions first, then one short spoken sentence."
                />
              </label>
            </>
          )}
          {modalError && <p className="text-sm text-danger">{modalError}</p>}
        </form>
      </Modal>

      <Modal
        open={Boolean(resetFor)}
        onClose={() => setResetFor(null)}
        title={`Reset password for ${resetFor?.name || 'user'}`}
        description="Set a temporary password. The user will be asked to choose a new one on next sign-in."
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetFor(null)}>Cancel</Button>
            <Button form="reset-password" type="submit" loading={saving}>Save password</Button>
          </>
        }
      >
        <form id="reset-password" onSubmit={resetPassword} className="space-y-4">
          <Input
            label="New temporary password"
            type="password"
            hint="At least 8 characters, with a letter and a number."
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
            minLength={8}
          />
          {modalError && <p className="text-sm text-danger">{modalError}</p>}
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={confirmAction?.active ? 'Deactivate account?' : 'Reactivate account?'}
        description={
          confirmAction?.active
            ? `${confirmAction?.name} will no longer be able to sign in.`
            : `${confirmAction?.name} will be able to sign in again.`
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmAction(null)}>Cancel</Button>
            <Button
              variant={confirmAction?.active ? 'danger' : 'primary'}
              onClick={() => toggleActive(confirmAction)}
            >
              {confirmAction?.active ? 'Deactivate' : 'Reactivate'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          {confirmAction?.active
            ? 'You can reactivate this account later.'
            : 'The account will regain access based on its role.'}
        </p>
      </Modal>

      <Modal
        open={Boolean(createdCreds)}
        onClose={() => setCreatedCreds(null)}
        title={`${createdCreds?.role || 'Account'} account created`}
        description="Copy these credentials now. The temporary password will not be shown again."
        footer={<Button onClick={() => setCreatedCreds(null)}>Done</Button>}
      >
        {createdCreds && (
          <div className="space-y-3">
            <div className="rounded-xl border border-line bg-canvas p-4 text-sm">
              <p><span className="font-semibold">Name:</span> {createdCreds.name}</p>
              <p className="mt-1"><span className="font-semibold">Email:</span> {createdCreds.email}</p>
              <p className="mt-1"><span className="font-semibold">Temporary password:</span> {createdCreds.password}</p>
            </div>
            <Button
              variant="secondary"
              onClick={() =>
                copy(
                  `Stepwise login\nEmail: ${createdCreds.email}\nTemporary password: ${createdCreds.password}`
                )
              }
            >
              <Copy size={14} aria-hidden="true" /> Copy credentials
            </Button>
            <p className="text-xs text-muted">
              The user will be asked to set a new password on first sign-in.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
