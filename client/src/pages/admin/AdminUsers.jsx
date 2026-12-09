import { useState } from 'react';
import { KeyRound, Plus, UserCheck, UserX } from 'lucide-react';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { Input } from '../../components/Field';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import { PageSkeleton } from '../../components/Skeleton';
import api from '../../services/api';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { relativeDate } from '../../utils/labels';

const emptyForm = { name: '', email: '', password: '' };

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { data, loading, error, reload } = useApi('/admin/users');
  const { push } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [resetFor, setResetFor] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const users = data?.users || [];

  const createTeacher = async (event) => {
    event.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      await api.post('/admin/users', form);
      push('Teacher account created.');
      setCreateOpen(false);
      setForm(emptyForm);
      reload();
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
      push('Password updated.');
      setResetFor(null);
      setNewPassword('');
    } catch (err) {
      setModalError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Users"
        description="Create staff accounts, deactivate access and reset passwords. Add students from the Students page."
        actions={
          <Button onClick={() => { setModalError(''); setCreateOpen(true); }}>
            <Plus size={16} aria-hidden="true" />
            Add teacher
          </Button>
        }
      />

      {loading && <PageSkeleton />}
      {error && <Card className="p-6 text-sm text-danger">{error}</Card>}

      {!loading && !error && users.length === 0 && (
        <EmptyState
          icon={UserCheck}
          title="No users yet"
          description="Create a teacher account to get started."
        />
      )}

      {users.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[680px] text-left text-sm">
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
              {users.map((person) => (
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
                        onClick={() => { setModalError(''); setNewPassword(''); setResetFor(person); }}
                      >
                        <KeyRound size={14} aria-hidden="true" /> Reset password
                      </Button>
                      {person._id !== currentUser._id && (
                        <Button
                          size="sm"
                          variant={person.active ? 'ghost' : 'primary'}
                          onClick={() => toggleActive(person)}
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
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add a teacher"
        description="They can sign in straight away with this email and password."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button form="create-teacher" type="submit" loading={saving}>Create account</Button>
          </>
        }
      >
        <form id="create-teacher" onSubmit={createTeacher} className="space-y-4">
          <Input
            label="Full name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            required
          />
          <Input
            label="Starter password"
            type="password"
            hint="At least 8 characters."
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
            minLength={8}
          />
          {modalError && <p className="text-sm text-danger">{modalError}</p>}
        </form>
      </Modal>

      <Modal
        open={Boolean(resetFor)}
        onClose={() => setResetFor(null)}
        title={`Reset password for ${resetFor?.name || 'user'}`}
        description="Share the new password with them privately."
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetFor(null)}>Cancel</Button>
            <Button form="reset-password" type="submit" loading={saving}>Save password</Button>
          </>
        }
      >
        <form id="reset-password" onSubmit={resetPassword} className="space-y-4">
          <Input
            label="New password"
            type="password"
            hint="At least 8 characters."
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
            minLength={8}
          />
          {modalError && <p className="text-sm text-danger">{modalError}</p>}
        </form>
      </Modal>
    </div>
  );
}
