import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { Input } from '../components/Field';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

const demoAccounts = [
  { label: 'Admin', email: 'admin@stepwise.app', password: 'Admin123!' },
  { label: 'Teacher', email: 'teacher@stepwise.app', password: 'Teacher123!' },
  { label: 'Student', email: 'aarav@stepwise.app', password: 'Student123!' },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) {
    return <Navigate to={user.mustChangePassword ? '/change-password' : `/${user.role}`} replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError('');
    setNotice('');
    if (!form.email.trim() || !form.password) {
      setError('Enter your email and password to continue.');
      return;
    }
    setLoading(true);
    try {
      const nextUser = await login(form.email.trim(), form.password);
      navigate(nextUser.mustChangePassword ? '/change-password' : `/${nextUser.role}`, {
        replace: true,
      });
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your teaching workspace, learning space or administrator overview."
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
          required
        />
        <label className="block">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-ink">Password</span>
            <button
              type="button"
              onClick={() => {
                setError('');
                setNotice('Forgot your password? Ask an administrator to reset it for you.');
              }}
              className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Your password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
              className="field pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:text-ink"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
            </button>
          </div>
        </label>

        {notice && !error && (
          <p className="rounded-xl border border-secondary/40 bg-secondary/10 px-4 py-3 text-sm text-ink" role="status">
            {notice}
          </p>
        )}
        {error && (
          <p className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Sign in
          <ArrowRight size={18} aria-hidden="true" />
        </Button>
      </form>

      <div className="mt-8 rounded-2xl border border-line bg-surface p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Local demo accounts</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {demoAccounts.map((account) => (
            <button
              key={account.label}
              type="button"
              onClick={() => setForm({ email: account.email, password: account.password })}
              className="rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-secondary hover:bg-surface"
            >
              {account.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Tap a role to fill its demo credentials.</p>
      </div>
    </AuthLayout>
  );
}
