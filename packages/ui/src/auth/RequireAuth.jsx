import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

export default function RequireAuth({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="py-12">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <p role="alert" className="py-12">Your account does not have access to this area.</p>;
  }
  return children;
}
