import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router-dom';

import { useAuth } from '@/auth/useAuth';
import { homeFor } from '@/auth/roleHome';
import type { StaffRole } from '@/data/types';

interface RequireAuthProps {
  children: ReactNode;
  /** Roles allowed here. Admin is always allowed. Omit to allow any role. */
  allow?: StaffRole[];
}

/**
 * Route guard: redirects to /login when logged out, and to the user's own home
 * when they lack the required role (admin bypasses role checks).
 */
export function RequireAuth({ children, allow }: RequireAuthProps) {
  const { t } = useTranslation();
  const { ready, staff } = useAuth();

  if (!ready) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center text-muted">
        {t('common.loading')}
      </div>
    );
  }
  if (!staff) {
    return <Navigate to="/login" replace />;
  }
  if (allow && staff.role !== 'admin' && !allow.includes(staff.role)) {
    return <Navigate to={homeFor(staff.role)} replace />;
  }
  return <>{children}</>;
}
