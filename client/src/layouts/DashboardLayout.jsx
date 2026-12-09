import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import Avatar from '../components/Avatar';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const roleNames = { teacher: 'Teacher', student: 'Student', admin: 'Administrator' };

export default function DashboardLayout({ items }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const signOut = () => {
    logout();
    navigate('/login');
  };

  const nav = (
    <nav className="mt-8 flex-1 space-y-1" aria-label="Main navigation">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-primary text-white shadow-soft'
                  : 'text-muted hover:bg-canvas hover:text-ink'
              }`
            }
          >
            <Icon size={18} aria-hidden="true" />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );

  const sidebarInner = (
    <div className="flex h-full flex-col p-5">
      <Logo to={`/${user.role}`} />
      {nav}
      <div className="rounded-2xl bg-canvas p-4">
        <div className="flex items-center gap-2 text-primary">
          <ShieldCheck size={16} aria-hidden="true" />
          <p className="text-xs font-bold uppercase tracking-wide">Private by design</p>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Learning records stay inside your care team. Nothing is shared publicly.
        </p>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line p-3">
        <Avatar name={user.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
          <p className="text-xs text-muted">{roleNames[user.role]}</p>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="rounded-lg p-2 text-muted transition-colors hover:bg-canvas hover:text-ink"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      <aside className="hidden w-72 shrink-0 border-r border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen">
        {sidebarInner}
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/95 px-4 py-3 backdrop-blur lg:hidden">
        <Logo to={`/${user.role}`} compact />
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-xl border border-line p-2.5 text-ink"
          aria-label="Open menu"
          aria-expanded={mobileOpen}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-[82%] max-w-xs border-r border-line bg-surface shadow-lift">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-4 rounded-full p-2 text-muted hover:bg-canvas"
              aria-label="Close menu"
            >
              <X size={18} aria-hidden="true" />
            </button>
            {sidebarInner}
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1">
        <div className="hidden items-center justify-between border-b border-line px-8 py-3.5 lg:flex">
          <p className="text-sm font-medium text-muted">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-muted">
            {roleNames[user.role]} workspace
          </span>
        </div>
        <div className="mx-auto w-full max-w-shell px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
