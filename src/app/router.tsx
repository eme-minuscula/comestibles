import { createBrowserRouter } from 'react-router-dom';

import { AdminPage } from '@/features/admin/AdminPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { KitchenPage } from '@/features/kitchen/KitchenPage';
import { OrderScreen } from '@/features/waiter/OrderScreen';
import { WaiterPage } from '@/features/waiter/WaiterPage';

import { NotFoundPage } from './NotFoundPage';
import { RequireAuth } from './RequireAuth';
import { RoleHome } from './RoleHome';
import { RootLayout } from './RootLayout';

// import.meta.env.BASE_URL is '/comestibles/' in production and '/' in dev.
const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

export const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      children: [
        { path: '/login', element: <LoginPage /> },
        {
          path: '/',
          element: (
            <RequireAuth>
              <RoleHome />
            </RequireAuth>
          ),
        },
        {
          path: '/waiter',
          element: (
            <RequireAuth allow={['waiter']}>
              <WaiterPage />
            </RequireAuth>
          ),
        },
        {
          path: '/waiter/:tableId',
          element: (
            <RequireAuth allow={['waiter']}>
              <OrderScreen />
            </RequireAuth>
          ),
        },
        {
          path: '/kitchen',
          element: (
            <RequireAuth allow={['kitchen']}>
              <KitchenPage />
            </RequireAuth>
          ),
        },
        {
          path: '/admin',
          element: (
            <RequireAuth allow={['admin']}>
              <AdminPage />
            </RequireAuth>
          ),
        },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: basename || '/' },
);
