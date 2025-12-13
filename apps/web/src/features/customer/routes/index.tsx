import { NullLayout } from '@/layouts/null-layout';
import { LazyPage } from '@/routes/lazy-page';

export const paths = {
  root: '/customer',
  language: '/customer/language',
  menuOrder: '/customer/menu-order',
  paymentSuccess: '/customer/payment-success',
};

export const Routes = {
  path: paths.root,
  element: <NullLayout />,
  children: [
    {
      index: true,
      path: paths.root,
      element: LazyPage(() => import('./customer')),
    },
    {
      path: paths.language,
      element: LazyPage(() => import('./language-selection')),
    },
    {
      path: paths.menuOrder,
      element: LazyPage(() => import('./menu-order')),
    },
    {
      path: paths.paymentSuccess,
      element: LazyPage(() => import('./payment-success')),
    },
  ],
};
