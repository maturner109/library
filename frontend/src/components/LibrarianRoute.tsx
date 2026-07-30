import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LibrarianRoute() {
  const { isLibrarian, isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!isLibrarian) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
