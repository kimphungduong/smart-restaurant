export const app = {
  name: 'Smart Restaurant',
  apiBaseUrl: import.meta.env.VITE_API_URL || '/api',
  redirectQueryParamName: 'r',
  accessTokenStoreKey: 'access_token',
  refreshTokenStoreKey: 'refresh_token',
};
