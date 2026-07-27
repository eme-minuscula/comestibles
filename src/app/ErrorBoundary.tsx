/* Error boundaries must be class components, so this file mixes a class with a
   small fallback component — Fast Refresh's component-only rule doesn't apply. */
/* eslint-disable react-refresh/only-export-components */
import { Component, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';

function ErrorFallback() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-5xl">🫒</p>
      <h1 className="text-xl font-semibold">{t('error.title')}</h1>
      <p className="max-w-sm text-muted">{t('error.body')}</p>
      <Button variant="secondary" onClick={() => window.location.reload()}>
        {t('error.reload')}
      </Button>
    </div>
  );
}

interface Props {
  children: ReactNode;
}

/** Catches render errors so a bug shows a friendly screen, not a blank page. */
export class ErrorBoundary extends Component<Props, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('[app] uncaught render error', error);
  }

  render() {
    return this.state.hasError ? <ErrorFallback /> : this.props.children;
  }
}
