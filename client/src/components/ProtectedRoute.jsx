import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ roles, children, allowPasswordChange = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas" aria-busy="true">
        <div className="flex items-center gap-3 text-primary">
          <span className="h-3 w-3 animate-pulse rounded-full bg-primary" />
          <span className="text-sm font-semibold">Opening Stepwise…</span>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (user.mustChangePassword && !allowPasswordChange) {
    return <Navigate to="/change-password" replace />;
  }
  if (!user.mustChangePassword && allowPasswordChange) {
    return <Navigate to={`/${user.role}`} replace />;
  }
  if (roles && !roles.includes(user.role)) return <Navigate to={`/${user.role}`} replace />;
  return children;
}
