import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/auth/useAuth';

/** Shows the signed-in staff member and logs out on tap. */
export function AccountButton() {
  const { t } = useTranslation();
  const { staff, logout } = useAuth();
  const navigate = useNavigate();

  if (!staff) return null;

  const onLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <button
      type="button"
      onClick={onLogout}
      className="flex min-h-11 items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-medium text-muted hover:bg-surface-2"
      aria-label={t('auth.logout')}
    >
      <span className="max-w-24 truncate">{staff.name}</span>
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
      </svg>
    </button>
  );
}
