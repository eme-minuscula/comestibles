import { Outlet } from 'react-router-dom';

import { OfflineBanner } from '@/components/ui/OfflineBanner';

/**
 * App shell. Keeps content in a comfortable reading column on large tablets
 * while staying full-bleed on phones.
 */
export function RootLayout() {
  return (
    <div className="min-h-[100dvh] bg-bg">
      <OfflineBanner />
      <div className="mx-auto w-full max-w-3xl">
        <Outlet />
      </div>
    </div>
  );
}
