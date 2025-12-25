import { LazyPage } from '@/routes/lazy-page';

export const paths = {
  root: '/admin',
  auth: {
    login: '/admin/login',
  },
  tables: {
    root: '/admin/tables',
    print: '/admin/tables/print',
    qrDetail: (id: string) => `/admin/tables/${id}/qr`,
  },
  menu: {
    root: '/admin/menu',
    modifiers: '/admin/menu/modifiers',
    items: {
      new: '/admin/menu/items/new',
      edit: (id: string) => `/admin/menu/items/${id}/edit`,
    },
    categories: {
      new: '/admin/menu/categories/new',
      edit: (id: string) => `/admin/menu/categories/${id}/edit`,
    },
  },
};

export const Routes = {
  path: paths.root,
  children: [
    // Login - không có layout
    {
      path: paths.auth.login,
      element: LazyPage(() => import('./auth/pages/login')),
    },
    // Admin Layout wrapper với các child routes
    {
      path: paths.root,
      element: LazyPage(() => import('./components/admin-layout')),
      children: [
        {
          index: true,
          element: LazyPage(() => import('./pages/dashboard')),
        },
        {
          path: 'tables',
          element: LazyPage(() => import('./tables/pages/tables-content')),
        },
        {
          path: 'tables/print',
          element: LazyPage(() => import('./tables/pages/qr-print')),
        },
        {
          path: 'tables/:id/qr',
          element: LazyPage(() => import('./tables/pages/qr-detail')),
        },
        {
          path: 'menu',
          element: LazyPage(() => import('./menu/pages/menu-content')),
        },
        {
          path: 'menu/items/new',
          element: LazyPage(() => import('./menu/pages/menu-item-form-content')),
        },
        {
          path: 'menu/items/:id/edit',
          element: LazyPage(() => import('./menu/pages/menu-item-form-content')),
        },
        {
          path: 'menu/categories/new',
          element: LazyPage(() => import('./menu/pages/category-form-content')),
        },
        {
          path: 'menu/categories/:id/edit',
          element: LazyPage(() => import('./menu/pages/category-form-content')),
        },
        {
          path: 'menu/modifiers',
          element: LazyPage(() => import('./menu/pages/modifier-groups')),
        },
      ],
    },
  ],
};

export default Routes;
