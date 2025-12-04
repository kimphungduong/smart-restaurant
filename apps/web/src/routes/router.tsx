import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { NullLayout } from '@/layouts/null-layout';
import { LazyPage } from './lazy-page';
import { paths } from './paths';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to={paths.auth.login} replace />,
  },
  {
    path: paths.auth.root,
    element: <NullLayout />,
    children: [
      {
        index: true,
        path: paths.auth.root,
        element: LazyPage(() => import('@/pages/auth/login')),
      },
      {
        path: paths.auth.login,
        element: LazyPage(() => import('@/pages/auth/login')),
      },
    ],
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
