import { Navigate } from 'react-router-dom';
import { GuestGuard } from '@/guards/guest-guard';
import { NullLayout } from '@/layouts/null-layout';
import { LazyPage } from '@/routes/lazy-page';
import { AuthLayout } from './auth/layout/auth-layout';

export const paths = {
  root: '/customer',
  language: '/customer/language',
  auth: {
    root: '/customer/auth',
    welcome: '/customer/auth/welcome',
    login: '/customer/auth/login',
    register: '/customer/auth/register',
    googleCallback: '/customer/auth/google/callback',
  },
  menu: '/customer/menu',
  account: {
    root: '/customer/account',
    orders: '/customer/account/orders',
    profile: '/customer/account/profile',
    changePassword: '/customer/account/change-password',
    transactions: '/customer/account/transactions',
    language: '/customer/account/language',
  },
  reviews: '/customer/menu/reviews',
  order: {
    cart: '/customer/order/cart',
    tracking: '/customer/order/tracking',
    checkout: '/customer/order/checkout',
    paymentProcessing: '/customer/order/payment-processing',
    rating: '/customer/order/rating',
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
      element: (
        <GuestGuard>
          <AuthLayout />
        </GuestGuard>
      ),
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
        {
          path: paths.auth.login,
          element: LazyPage(() => import('./auth/pages/login')),
        },
        {
          path: paths.auth.register,
          element: LazyPage(() => import('./auth/pages/register')),
        },
        {
          path: paths.auth.googleCallback,
          element: LazyPage(() => import('./auth/pages/google-callback')),
        },
      ],
    },
    {
      path: paths.menu,
      element: LazyPage(() => import('./menu/pages/menu')),
    },
    {
      path: `${paths.menu}/:itemId`,
      element: LazyPage(() => import('./menu/pages/item-detail')),
    },
    {
      path: paths.account.root,
      element: LazyPage(() => import('./account/pages/overview')),
    },
    {
      path: paths.account.orders,
      element: LazyPage(() => import('./account/pages/orders')),
    },
    {
      path: paths.account.profile,
      element: LazyPage(() => import('./account/pages/profile')),
    },
    {
      path: paths.account.changePassword,
      element: LazyPage(() => import('./account/pages/change-password')),
    },
    {
      path: paths.account.transactions,
      element: LazyPage(() => import('./account/pages/transactions')),
    },
    {
      path: paths.account.language,
      element: LazyPage(() => import('./account/pages/language')),
    },
    {
      path: paths.reviews,
      element: LazyPage(() => import('./menu/pages/item-reviews')),
    },

    {
      path: paths.order.cart,
      element: LazyPage(() => import('./order/pages/cart')),
    },
    {
      path: paths.order.tracking,
      element: LazyPage(() => import('./order/pages/tracking')),
    },
    {
      path: paths.order.checkout,
      element: LazyPage(() => import('./order/pages/checkout')),
    },
    {
      path: paths.order.paymentProcessing,
      element: LazyPage(() => import('./order/pages/payment-processing')),
    },
    {
      path: paths.order.rating,
      element: LazyPage(() => import('./order/pages/rating')),
    },
  ],
};
