export const paths = {
  auth: {
    root: '/auth',
    login: '/auth/login',
    register: '/auth/register',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    otp: '/auth/otp',
    terms: '/auth/terms',
    privacy: '/auth/privacy',
    googleCallback: '/auth/google/callback',
  },

  staff: {
    waiter: '/staff/waiter',
    waiterOrders: '/staff/waiter/orders',
    waiterTables: '/staff/waiter/tables',
    waiterBills: '/staff/waiter/bills',
    kitchen: '/staff/kitchen',
  },

  dashboard: {
    root: '/dashboard',
    home: '/dashboard/home',
    reports: {
      root: '/dashboard/reports',
      revenue: '/dashboard/reports/revenue',
      topItems: '/dashboard/reports/top-items',
      analytics: '/dashboard/reports/analytics',
    },
    management: {
      root: '/dashboard/management',
      users: {
        root: '/dashboard/management/users',
        list: '/dashboard/management/users/list',
        view: (userId: string, mode: string = 'view') =>
          `/dashboard/management/users/list?id=${userId}&mode=${mode}`,
      },
      categories: {
        root: '/dashboard/management/categories',
        list: '/dashboard/management/categories/list',
      },
      tables: {
        root: '/dashboard/management/tables',
        list: '/dashboard/management/tables/list',
        qrDetail: (tableId: string) => `/dashboard/management/tables/${tableId}/qr`,
        qrPrints: '/dashboard/management/tables/qr-prints',
      },
      modifiers: {
        root: '/dashboard/management/modifiers',
        list: '/dashboard/management/modifiers/list',
      },
      menu: {
        root: '/dashboard/management/menu',
        list: '/dashboard/management/menu/list',
        add: '/dashboard/management/menu/add',
        edit: (itemId: string) => `/dashboard/management/menu/${itemId}/edit`,
      },
      orders: {
        root: '/dashboard/management/orders',
        list: '/dashboard/management/orders/list',
      },
    },
  },
  account: {
    root: '/account',
    settings: '/account/setting',
  },
  unauthorized: '/unauthorized',
  notFound: '/not-found',
};
