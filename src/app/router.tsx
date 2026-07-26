import { createBrowserRouter } from 'react-router-dom';

import { AdminPage } from '@/features/admin/AdminPage';
import { HomePage } from '@/features/home/HomePage';
import { KitchenPage } from '@/features/kitchen/KitchenPage';
import { WaiterPage } from '@/features/waiter/WaiterPage';

import { NotFoundPage } from './NotFoundPage';
import { RootLayout } from './RootLayout';

// import.meta.env.BASE_URL is '/comestibles/' in production and '/' in dev.
const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

export const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      children: [
        { path: '/', element: <HomePage /> },
        { path: '/waiter', element: <WaiterPage /> },
        { path: '/kitchen', element: <KitchenPage /> },
        { path: '/admin', element: <AdminPage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: basename || '/' },
);
