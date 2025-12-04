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
  {
    path: paths.customer.root,
    element: <NullLayout />,
    children: [
      {
        index: true,
        path: paths.customer.root,
        element: LazyPage(() => import('@/pages/customer')),
      },
      {
        path: paths.customer.language,
        element: LazyPage(() => import('@/pages/customer/language-selection')),
      },
      {
        path: paths.customer.menuOrder,
        element: LazyPage(() => import('@/pages/customer/menu-order')),
      },
      {
        path: paths.customer.paymentSuccess,
        element: LazyPage(() => import('@/pages/customer/payment-success')),
      },
    ],
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
