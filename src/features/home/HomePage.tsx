import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Card } from '@/components/ui/Card';

interface RoleLink {
  to: string;
  emoji: string;
  titleKey: string;
  descKey: string;
}

const ROLES: RoleLink[] = [
  {
    to: '/waiter',
    emoji: '🧑‍🍽️',
    titleKey: 'roles.waiter',
    descKey: 'roles.waiterDesc',
  },
  {
    to: '/kitchen',
    emoji: '🍳',
    titleKey: 'roles.kitchen',
    descKey: 'roles.kitchenDesc',
  },
  {
    to: '/admin',
    emoji: '⚙️',
    titleKey: 'roles.admin',
    descKey: 'roles.adminDesc',
  },
];

export function HomePage() {
  const { t } = useTranslation();
  return (
    <main className="flex min-h-[100dvh] flex-col justify-center gap-8 p-6">
      <div className="text-center">
        <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-2xl shadow-card">
          🫒
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {t('app.name')}
        </h1>
        <p className="mt-1 text-muted">{t('app.tagline')}</p>
      </div>

      <div className="flex flex-col gap-3">
        <p className="px-1 text-sm font-medium text-muted">
          {t('roles.choose')}
        </p>
        {ROLES.map((role) => (
          <Link key={role.to} to={role.to} className="group">
            <Card className="flex items-center gap-4 p-4 transition group-hover:border-primary/40 group-hover:shadow-pop">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-2xl">
                {role.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t(role.titleKey)}</p>
                <p className="truncate text-sm text-muted">{t(role.descKey)}</p>
              </div>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-muted transition group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden="true"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
