import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AuthGuard, GuestGuard, OtpGuard } from '@/guards';
import { PasswordResetGuard } from '@/guards/password-reset-guard';
import { AuthLayout } from '@/layouts/auth';
import { NullLayout } from '@/layouts/null-layout';
import { LazyPage } from './lazy-page';
import { paths } from './paths';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to={paths.welcome} replace />,
  },
  {
    path: paths.root,
    element: <NullLayout />,
    children: [
      {
        index: true,
        path: paths.root,
        element: <Navigate to={paths.welcome} replace />,
      },
      {
        path: paths.welcome,
        element: LazyPage(() => import('../pages/auth/welcome')),
      },
      {
        path: paths.qrScanner,
        element: LazyPage(() => import('../pages/qr/qr-scanner')),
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
            element: <Navigate to={paths.auth.login} replace />,
          },
          {
            path: paths.auth.login,
            element: LazyPage(() => import('../pages/auth/login')),
          },
          {
            path: paths.auth.register,
            element: LazyPage(() => import('../pages/auth/register')),
          },
          {
            path: paths.auth.googleCallback,
            element: LazyPage(() => import('../pages/auth/google-callback')),
          },
          {
            path: paths.auth.otp,
            element: <OtpGuard>{LazyPage(() => import('../pages/auth/otp'))}</OtpGuard>,
          },
          {
            path: paths.auth.forgotPassword,
            element: LazyPage(() => import('../pages/auth/forgot-password')),
          },
          {
            path: paths.auth.verifyPasswordResetOtp,
            element: (
              <PasswordResetGuard>
                {LazyPage(() => import('../pages/auth/verify-password-reset-otp'))}
              </PasswordResetGuard>
            ),
          },
        ],
      },
      {
        path: paths.menu,
        element: LazyPage(() => import('../pages/menu/menu')),
      },
      {
        path: `${paths.menu}/:itemId`,
        element: LazyPage(() => import('../pages/menu/item-detail')),
      },
      {
        path: paths.account.root,
        element: <AuthGuard>{LazyPage(() => import('../pages/account/overview'))}</AuthGuard>,
      },
      {
        path: paths.account.orders,
        element: <AuthGuard>{LazyPage(() => import('../pages/account/orders'))}</AuthGuard>,
      },
      {
        path: paths.account.profile,
        element: <AuthGuard>{LazyPage(() => import('../pages/account/profile'))}</AuthGuard>,
      },
      {
        path: paths.account.changePassword,
        element: (
          <AuthGuard>{LazyPage(() => import('../pages/account/change-password'))}</AuthGuard>
        ),
      },
      {
        path: paths.account.transactions,
        element: <AuthGuard>{LazyPage(() => import('../pages/account/transactions'))}</AuthGuard>,
      },
      {
        path: paths.reviews,
        element: <AuthGuard>{LazyPage(() => import('../pages/menu/item-reviews'))}</AuthGuard>,
      },

      {
        path: paths.order.cart,
        element: LazyPage(() => import('../pages/order/cart')),
      },
      {
        path: paths.order.tracking,
        element: LazyPage(() => import('../pages/order/tracking')),
      },
      {
        path: paths.order.checkout,
        element: LazyPage(() => import('../pages/order/checkout')),
      },
      {
        path: paths.order.paymentSelection,
        element: LazyPage(() => import('../pages/order/payment-selection')),
      },
      {
        path: paths.order.paymentProcessing,
        element: LazyPage(() => import('../pages/order/payment-processing')),
      },
      {
        path: paths.order.paymentResult,
        element: LazyPage(() => import('../pages/order/payment-result')),
      },
      {
        path: paths.order.momoPaymentResult,
        element: LazyPage(() => import('../pages/order/momo-payment-result')),
      },
      {
        path: paths.order.rating,
        element: LazyPage(() => import('../pages/order/rating')),
      },
      {
        path: '*',
        element: LazyPage(() => import('../pages/common/not-found')),
      },
    ],
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
