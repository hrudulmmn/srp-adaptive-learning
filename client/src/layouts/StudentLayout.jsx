import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Logo to="/student" compact />
          <div className="flex items-center gap-2">
            <span className="hidden text-sm font-semibold text-ink sm:block">{user.name}</span>
            <Avatar name={user.name} size="sm" />
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="ml-1 rounded-full p-2 text-muted transition-colors hover:bg-canvas hover:text-ink"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <main>
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
