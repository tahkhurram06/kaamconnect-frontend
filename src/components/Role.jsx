import { Navigate, useLocation } from 'react-router-dom';
import { useApp, ROLE_HOME } from '../context/AppContext.jsx';

// Frontend-only route guard. Real security must be enforced by a backend later.
export default function Role({ allow, children }) {
  const { user, loading } = useApp();
  const loc = useLocation();
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center" aria-busy="true" aria-label="Loading">
        <div className="skeleton h-10 w-10 rounded-full" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />;
  if (allow && !allow.includes(user.role)) return <Navigate to={ROLE_HOME[user.role]} replace />;
  return children;
}