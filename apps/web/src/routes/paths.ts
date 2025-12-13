import { paths as authPaths } from '@/features/auth/routes';
import { paths as customerPaths } from '@/features/customer/routes';

export const paths = {
  auth: authPaths,
  customer: customerPaths,
  home: {
    root: '/',
  },
  account: {
    root: '/account',
    settings: '/account/settings',
  },
};
