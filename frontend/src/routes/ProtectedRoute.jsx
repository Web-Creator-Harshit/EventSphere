import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/ui';

export default function ProtectedRoute() {
  const { org, loading } = useAuth();
  if (loading) return <PageLoader />;
  return org ? <Outlet /> : <Navigate to="/login" replace />;
}
