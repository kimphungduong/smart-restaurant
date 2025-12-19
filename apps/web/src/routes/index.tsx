import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { Routes as CustomerRoutes } from '@/features/customer';
import { Routes as AdminRoutes } from '@/features/admin';
import { MenuPage } from '@/features/customer/menu';

const router = createBrowserRouter([
  CustomerRoutes,
  AdminRoutes,
  {
    path: '/',
    element: <Navigate to="/admin/login" replace />,
  },
  {
    path: '/menu',
    element: <MenuPage />,
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
