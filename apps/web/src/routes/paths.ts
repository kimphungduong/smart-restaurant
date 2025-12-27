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
  },

  dashboard: {
    root: '/dashboard',
    home: '/dashboard/home',
    management: {
      root: '/dashboard/management',
      users: {
        root: '/dashboard/management/users',
        list: '/dashboard/management/users/list',
        view: (userId: string, mode: string = 'view') =>
          `/dashboard/management/users/list?id=${userId}&mode=${mode}`,
      },
    },
  },
  account: {
    root: '/account',
    settings: '/account/setting',
  },
};
