import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AdminGuard } from '@/guards/admin-guard';
import { AuthGuard } from '@/guards/auth-guard';
import { GuestGuard } from '@/guards/guest-guard';
import { KitchenGuard } from '@/guards/kitchen-guard';
import { WaiterGuard } from '@/guards/waiter-guard';
import { AuthLayout } from '@/layouts/auth';
import { BasicLayout } from '@/layouts/basic-layout';
import { AdminLayout } from '@/layouts/dashboard';
import { StaffLayout } from '@/layouts/staff';
import { LazyPage } from './lazy-page';
import { paths } from './paths';

const router = createBrowserRouter([
  {
    path: '/',
    element: LazyPage(() => import('@/pages/common/root-redirect')),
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
        element: LazyPage(() => import('@/pages/auth/login')),
      },
      {
        path: paths.auth.login,
        element: LazyPage(() => import('@/pages/auth/login')),
      },
      {
        path: paths.auth.googleCallback,
        element: LazyPage(() => import('@/pages/auth/google-callback')),
      },
    ],
  },
  {
    path: '/unauthorized',
    element: LazyPage(() => import('@/pages/common/unauthorized')),
  },
  // Waiter App
  {
    element: (
      <WaiterGuard>
        <StaffLayout />
      </WaiterGuard>
    ),
    children: [
      {
        path: paths.staff.waiter,
        element: <Navigate to={paths.staff.waiterOrders} replace />,
      },
      {
        path: paths.staff.waiterOrders,
        element: LazyPage(() => import('@/pages/dashboard/waiter/orders')),
      },
      {
        path: paths.staff.waiterTables,
        element: LazyPage(() => import('@/pages/dashboard/waiter/tables')),
      },
      {
        path: paths.staff.waiterBills,
        element: LazyPage(() => import('@/pages/dashboard/waiter/bills')),
      },
    ],
  },
  // Kitchen App
  {
    element: (
      <KitchenGuard>
        <StaffLayout />
      </KitchenGuard>
    ),
    children: [
      {
        path: paths.staff.kitchen,
        element: LazyPage(() => import('@/pages/dashboard/kitchen')),
      },
    ],
  },
  {
    path: paths.account.root,
    element: (
      <AuthGuard>
        <BasicLayout />
      </AuthGuard>
    ),
    children: [
      {
        index: true,
        element: <Navigate to={paths.account.settings} replace />,
      },
      {
        path: paths.account.settings,
        element: LazyPage(() => import('@/pages/account/setting')),
      },
    ],
  },
  {
    path: paths.dashboard.root,
    element: (
      <AdminGuard>
        <AdminLayout />
      </AdminGuard>
    ),
    children: [
      {
        index: true,
        path: paths.dashboard.root,
        element: <Navigate to={paths.dashboard.home} replace />,
      },
      {
        path: paths.dashboard.home,
        element: LazyPage(() => import('@/pages/dashboard/home')),
      },
      {
        path: paths.dashboard.reports.root,
        children: [
          {
            index: true,
            path: paths.dashboard.reports.root,
            element: <Navigate to={paths.dashboard.reports.revenue} replace />,
          },
          {
            path: paths.dashboard.reports.revenue,
            element: LazyPage(() => import('@/pages/dashboard/reports/revenue')),
          },
          {
            path: paths.dashboard.reports.topItems,
            element: LazyPage(() => import('@/pages/dashboard/reports/top-items')),
          },
          {
            path: paths.dashboard.reports.analytics,
            element: LazyPage(() => import('@/pages/dashboard/reports/analytics')),
          },
        ],
      },
      {
        path: paths.dashboard.management.root,
        children: [
          {
            index: true,
            path: paths.dashboard.management.root,
            element: <Navigate to={paths.dashboard.management.users.root} replace />,
          },
          {
            path: paths.dashboard.management.users.root,
            children: [
              {
                index: true,
                path: paths.dashboard.management.users.root,
                element: <Navigate to={paths.dashboard.management.users.list} replace />,
              },
              {
                path: paths.dashboard.management.users.list,
                element: LazyPage(() => import('@/pages/dashboard/management/users/list')),
              },
            ],
          },
          {
            path: paths.dashboard.management.categories.root,
            children: [
              {
                index: true,
                path: paths.dashboard.management.categories.root,
                element: <Navigate to={paths.dashboard.management.categories.list} replace />,
              },
              {
                path: paths.dashboard.management.categories.list,
                element: LazyPage(() => import('@/pages/dashboard/management/categories/list')),
              },
            ],
          },
          {
            path: paths.dashboard.management.tables.root,
            children: [
              {
                index: true,
                path: paths.dashboard.management.tables.root,
                element: <Navigate to={paths.dashboard.management.tables.list} replace />,
              },
              {
                path: paths.dashboard.management.tables.list,
                element: LazyPage(() => import('@/pages/dashboard/management/tables/list')),
              },
              {
                path: paths.dashboard.management.tables.qrDetail(':id'),
                element: LazyPage(() => import('@/pages/dashboard/management/tables/qr-detail')),
              },
              {
                path: paths.dashboard.management.tables.qrPrints,
                element: LazyPage(() => import('@/pages/dashboard/management/tables/qr-print')),
              },
            ],
          },
          {
            path: paths.dashboard.management.modifiers.root,
            children: [
              {
                index: true,
                path: paths.dashboard.management.modifiers.root,
                element: <Navigate to={paths.dashboard.management.modifiers.list} replace />,
              },
              {
                path: paths.dashboard.management.modifiers.list,
                element: LazyPage(() => import('@/pages/dashboard/management/modifiers/list')),
              },
            ],
          },
          {
            path: paths.dashboard.management.menu.root,
            children: [
              {
                index: true,
                path: paths.dashboard.management.menu.root,
                element: <Navigate to={paths.dashboard.management.menu.list} replace />,
              },
              {
                path: paths.dashboard.management.menu.list,
                element: LazyPage(() => import('@/pages/dashboard/management/menu/list')),
              },
              {
                path: paths.dashboard.management.menu.add,
                element: LazyPage(() => import('@/pages/dashboard/management/menu/add')),
              },
              {
                path: paths.dashboard.management.menu.edit(':id'),
                element: LazyPage(() => import('@/pages/dashboard/management/menu/edit')),
              },
            ],
          },
          {
            path: paths.dashboard.management.orders.root,
            children: [
              {
                index: true,
                path: paths.dashboard.management.orders.root,
                element: <Navigate to={paths.dashboard.management.orders.list} replace />,
              },
              {
                path: paths.dashboard.management.orders.list,
                element: LazyPage(() => import('@/pages/dashboard/management/orders/list')),
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: paths.notFound,
    element: LazyPage(() => import('@/pages/common/not-found')),
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
