import { Navigate } from 'react-router-dom';

import { useAuth } from '@/auth/useAuth';
import { homeFor } from '@/auth/roleHome';

/** Sends a signed-in user to the screen for their role. */
export function RoleHome() {
  const { staff } = useAuth();
  if (!staff) return <Navigate to="/login" replace />;
  return <Navigate to={homeFor(staff.role)} replace />;
}
