export const app = {
  name: 'Smart Restaurant',
  apiBaseUrl: (import.meta.env.VITE_API_URL || 'http://localhost:3000') + '/api',
  redirectQueryParamName: 'r',
  accessTokenStoreKey: 'access_token',
  refreshTokenStoreKey: 'refresh_token',
};
