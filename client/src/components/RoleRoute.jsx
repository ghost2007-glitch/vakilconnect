import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getDashboardPathForRole, useAuth } from '../services/AuthContext';

export default function RoleRoute({ allowedRoles, children }) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center py-16 px-gutter-md">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-gutter-lg py-gutter-md text-body-md text-light-on-surface-variant">
          Checking permissions...
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return children || <Outlet />;
}
