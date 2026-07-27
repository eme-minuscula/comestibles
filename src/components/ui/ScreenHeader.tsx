import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { useTranslation } from 'react-i18next';

import { AccountButton } from './AccountButton';

interface ScreenHeaderProps {
  title: string;
  /** When set, shows a back chevron linking to this route. */
  backTo?: string;
  /** Extra content shown before the account control. */
  right?: ReactNode;
}

/** Sticky, glanceable top bar used across role screens. */
export function ScreenHeader({ title, backTo, right }: ScreenHeaderProps) {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-bg/85 backdrop-blur">
      <div className="flex h-14 items-center gap-2 px-4">
        {backTo && (
          <Link
            to={backTo}
            aria-label={t('common.back')}
            className="-ml-2 flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-surface-2"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>
        )}
        <h1 className="flex-1 truncate text-lg font-semibold">{title}</h1>
        {right}
        <AccountButton />
      </div>
    </header>
  );
}
