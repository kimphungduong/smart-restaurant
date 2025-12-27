export const app = {
  name: 'Smart Restaurant',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || new Error('VITE_API_BASE_URL is not defined'),
  redirectQueryParamName: 'r',
  accessTokenStoreKey: 'access_token',
  refreshTokenStoreKey: 'refresh_token',
  themeStorageKey: 'small-restaurant-theme',
};
