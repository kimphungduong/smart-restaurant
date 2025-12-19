import { Navigate } from 'react-router-dom';
import { LazyPage } from '@/routes/lazy-page';

export const paths = {
  root: '/admin',
  auth: {
    login: '/admin/login',
  },
  tables: {
    root: '/admin/tables',
    print: '/admin/tables/print',
    qrDetail: (id: string) => `/admin/tables/${id}/qr`,
  },
};

export const Routes = {
  path: paths.root,
  children: [
    {
      index: true,
      element: <Navigate to={paths.tables.root} replace />,
    },
    {
      path: paths.auth.login,
      element: LazyPage(() => import('./auth/pages/login')),
    },
    {
      path: paths.tables.root,
      element: LazyPage(() => import('./tables/pages/tables-list')),
    },
    {
      path: paths.tables.print,
      element: LazyPage(() => import('./tables/pages/qr-print')),
    },
    {
      path: '/admin/tables/:id/qr',
      element: LazyPage(() => import('./tables/pages/qr-detail')),
    },
  ],
};

export default Routes;
