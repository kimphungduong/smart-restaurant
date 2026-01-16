import { Navigate } from 'react-router-dom';
import { AuthGuard } from '@/guards/auth-guard';
import { GuestGuard } from '@/guards/guest-guard';
import { OtpGuard } from '@/guards/otp-guard';
import { PasswordResetGuard } from '@/guards/password-reset-guard';
import { NullLayout } from '@/layouts/null-layout';
import { LazyPage } from '@/routes/lazy-page';
import { AuthLayout } from './auth/layout/auth-layout';

export const paths = {
  root: '/customer',
  language: '/customer/language',
  qrScanner: '/customer/qr-scanner',
  auth: {
    root: '/customer/auth',
    welcome: '/customer/auth/welcome',
    login: '/customer/auth/login',
    register: '/customer/auth/register',
    googleCallback: '/customer/auth/google/callback',
    otp: '/customer/auth/otp',
    forgotPassword: '/customer/auth/forgot-password',
    verifyPasswordResetOtp: '/customer/auth/verify-password-reset-otp',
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
    paymentSelection: '/customer/order/payment-selection',
    paymentProcessing: '/customer/order/payment-processing',
    paymentResult: '/customer/order/payment-result',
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
      path: paths.qrScanner,
      element: LazyPage(() => import('./qr/pages/qr-scanner')),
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
        {
          path: paths.auth.otp,
          element: <OtpGuard>{LazyPage(() => import('./auth/pages/otp'))}</OtpGuard>,
        },
        {
          path: paths.auth.forgotPassword,
          element: LazyPage(() => import('./auth/pages/forgot-password')),
        },
        {
          path: paths.auth.verifyPasswordResetOtp,
          element: (
            <PasswordResetGuard>
              {LazyPage(() => import('./auth/pages/verify-password-reset-otp'))}
            </PasswordResetGuard>
          ),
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
      element: <AuthGuard>{LazyPage(() => import('./account/pages/overview'))}</AuthGuard>,
    },
    {
      path: paths.account.orders,
      element: <AuthGuard>{LazyPage(() => import('./account/pages/orders'))}</AuthGuard>,
    },
    {
      path: paths.account.profile,
      element: <AuthGuard>{LazyPage(() => import('./account/pages/profile'))}</AuthGuard>,
    },
    {
      path: paths.account.changePassword,
      element: LazyPage(() => import('./account/pages/change-password')),
    },
    {
      path: paths.account.transactions,
      element: <AuthGuard>{LazyPage(() => import('./account/pages/transactions'))}</AuthGuard>,
    },
    {
      path: paths.account.language,
      element: <AuthGuard>{LazyPage(() => import('./account/pages/language'))}</AuthGuard>,
    },
    {
      path: paths.reviews,
      element: <AuthGuard>{LazyPage(() => import('./menu/pages/item-reviews'))}</AuthGuard>,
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
      element: <AuthGuard>{LazyPage(() => import('./order/pages/checkout'))}</AuthGuard>,
    },
    {
      path: paths.order.paymentSelection,
      element: <AuthGuard>{LazyPage(() => import('./order/pages/payment-selection'))}</AuthGuard>,
    },
    {
      path: paths.order.paymentProcessing,
      element: <AuthGuard>{LazyPage(() => import('./order/pages/payment-processing'))}</AuthGuard>,
    },
    {
      path: paths.order.paymentResult,
      element: LazyPage(() => import('./order/pages/payment-result')),
    },
    {
      path: paths.order.rating,
      element: <AuthGuard>{LazyPage(() => import('./order/pages/rating'))}</AuthGuard>,
    },
    {
      path: '*',
      element: LazyPage(() => import('./404')),
    },
  ],
};
