import { useTranslation } from 'react-i18next';

import { useOnline } from '@/lib/useOnline';

/** Thin banner shown while the device is offline. */
export function OfflineBanner() {
  const { t } = useTranslation();
  const online = useOnline();
  if (online) return null;
  return (
    <div
      role="status"
      className="sticky top-0 z-40 bg-warn px-4 py-1.5 text-center text-sm font-medium text-ink"
    >
      {t('common.offline')}
    </div>
  );
}
