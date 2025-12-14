import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { CustomerRoutes } from '@/features';

const router = createBrowserRouter([CustomerRoutes]);

export function Router() {
  return <RouterProvider router={router} />;
}
