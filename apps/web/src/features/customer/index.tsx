import { Navigate } from 'react-router-dom';
import { NullLayout } from '@/layouts/null-layout';
import { LazyPage } from '@/routes/lazy-page';

export const paths = {
  root: '/customer',
  language: '/customer/language',
  auth: {
    root: '/customer/auth',
    welcome: '/customer/auth/welcome',
  },
};

export const Routes = {
  path: paths.root,
  element: <NullLayout />,
  children: [
    {
      index: true,
      path: paths.root,
      element: <Navigate to={paths.language} replace />,
    },
    {
      path: paths.language,
      element: LazyPage(() => import('./language/pages/language-selection')),
    },
    {
      path: paths.auth.root,
      children: [
        {
          index: true,
          path: paths.auth.root,
          element: <Navigate to={paths.auth.welcome} replace />,
        },
        {
          path: paths.auth.welcome,
          element: LazyPage(() => import('./auth/pages/welcome')),
        },
      ],
    },
  ],
};
