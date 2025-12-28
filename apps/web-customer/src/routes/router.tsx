import { CustomerRoutes } from '@/features';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';


const router = createBrowserRouter([
  CustomerRoutes
]);

export function Router() {
  return <RouterProvider router={router} />;
}
