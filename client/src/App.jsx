import { Navigate, Route, Routes } from 'react-router-dom';
import {
  GraduationCap,
  LayoutDashboard,
  MessageSquareText,
  Shapes,
  Sparkles,
  Users,
} from 'lucide-react';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import StudentLayout from './layouts/StudentLayout';
import { useAuth } from './context/AuthContext';

import Login from './pages/Login';
import ChangePassword from './pages/ChangePassword';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';

import TeacherDashboard from './pages/teacher/TeacherDashboard';
import Students from './pages/teacher/Students';
import StudentDetail from './pages/teacher/StudentDetail';
import Activities from './pages/teacher/Activities';
import ActivityBuilder from './pages/teacher/ActivityBuilder';
import Reports from './pages/teacher/Reports';
import Recommendations from './pages/teacher/Recommendations';
import Analytics from './pages/teacher/Analytics';

import StudentHome from './pages/student/StudentHome';
import StudentLearn from './pages/student/StudentLearn';
import HomeReport from './pages/student/HomeReport';

const teacherNav = [
  { to: '/teacher', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/teacher/students', label: 'Students', icon: Users },
  { to: '/teacher/activities', label: 'Activities', icon: Shapes },
  { to: '/teacher/recommendations', label: 'Suggestions', icon: Sparkles },
  { to: '/teacher/reports', label: 'Home reports', icon: MessageSquareText },
];

const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/teacher/students', label: 'Students', icon: GraduationCap },
  { to: '/teacher/activities', label: 'Activities', icon: Shapes },
  { to: '/teacher/recommendations', label: 'Suggestions', icon: Sparkles },
  { to: '/teacher/reports', label: 'Home reports', icon: MessageSquareText },
];

function TeacherShell() {
  const { user } = useAuth();
  return <DashboardLayout items={user?.role === 'admin' ? adminNav : teacherNav} />;
}

function RoleHome() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas" aria-busy="true">
        <span className="text-sm font-semibold text-primary">Opening Stepwise…</span>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.mustChangePassword) return <Navigate to="/change-password" replace />;
  return <Navigate to={`/${user.role}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleHome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Navigate to="/login" replace />} />
      <Route
        path="/change-password"
        element={
          <ProtectedRoute allowPasswordChange>
            <ChangePassword />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <DashboardLayout items={adminNav} />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
      </Route>

      <Route
        path="/teacher"
        element={
          <ProtectedRoute roles={['teacher', 'admin']}>
            <TeacherShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<TeacherDashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="students/:id" element={<StudentDetail />} />
        <Route path="students/:id/analytics" element={<Analytics />} />
        <Route path="activities" element={<Activities />} />
        <Route path="activities/new" element={<ActivityBuilder />} />
        <Route path="activities/:id/edit" element={<ActivityBuilder />} />
        <Route path="reports" element={<Reports />} />
        <Route path="recommendations" element={<Recommendations />} />
      </Route>

      <Route
        path="/student/learn/:assignmentId"
        element={
          <ProtectedRoute roles={['student']}>
            <StudentLearn />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student"
        element={
          <ProtectedRoute roles={['student']}>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentHome />} />
        <Route path="report" element={<HomeReport />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
