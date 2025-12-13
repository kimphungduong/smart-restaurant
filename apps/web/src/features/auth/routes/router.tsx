import { NullLayout } from '@/layouts/null-layout';
import { LazyPage } from '@/routes/lazy-page';
import { paths } from './paths';

export const Routes = {
  path: paths.root,
  element: <NullLayout />,
  children: [
    {
      index: true,
      path: paths.root,
      element: LazyPage(() => import('../pages/login')),
    },
    {
      path: paths.login,
      element: LazyPage(() => import('../pages/login')),
    },
  ],
};
