import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-5xl">🍽️</p>
      <h1 className="text-xl font-semibold">{t('notFound.title')}</h1>
      <Link to="/">
        <Button variant="secondary">{t('notFound.home')}</Button>
      </Link>
    </div>
  );
}
