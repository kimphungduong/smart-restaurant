import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { CustomerRoutes } from '@/features';
import AdminRoutes from '@/features/admin';
import { MenuPage } from '@/features/customer/menu';

const router = createBrowserRouter([
  CustomerRoutes,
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
