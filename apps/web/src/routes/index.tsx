import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { CustomerRoutes } from '@/features';
import AdminRoutes from '@/features/admin';
import { MenuPage } from '@/features/customer/menu';

const router = createBrowserRouter([
  CustomerRoutes,
  {
    path: '/',
    element: <Navigate to="/customer" replace />,
  },
  {
    path: '/admin/*',
    element: <AdminRoutes />,
  },
  {
    path: '/menu',
    element: <MenuPage />,
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
