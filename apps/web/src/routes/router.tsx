import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { Routes as AuthRoutes } from '@/features/auth';
import { Routes as CustomerRoutes } from '@/features/customer/routes';
import { paths } from './paths';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to={paths.auth.login} replace />,
  },
  AuthRoutes,
  CustomerRoutes,
]);

export function Router() {
  return <RouterProvider router={router} />;
}
