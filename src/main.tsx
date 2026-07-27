import '@fontsource-variable/inter';
import './index.css';
import './i18n';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';

import { router } from './app/router';
import { ErrorBoundary } from './app/ErrorBoundary';
import { AuthProvider } from './auth/AuthProvider';
import { DataProvider } from './data/DataProvider';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found');
}

createRoot(rootEl).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <DataProvider>
          <RouterProvider router={router} />
        </DataProvider>
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>,
);
