/**
 * @module layout/AdminRoute
 * @description Route guard restricting child routes to authenticated users with admin role.
 */
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../global/Redux-Store/Store';

interface AdminRouteProps {
  children: React.ReactNode;
}

const AdminRoute = ({ children }: AdminRouteProps) => {
  const { role } = useSelector((state: RootState) => state.uniSportX);

  if (role !== "admin") {
    return <Navigate to="/app" replace />;
  }

  return <>{children}</>;
};

export default AdminRoute; 