import { CustomerRoutes } from '@/features';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';


const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/customer" replace />,
  },
  CustomerRoutes
]);

export function Router() {
  return <RouterProvider router={router} />;
}
