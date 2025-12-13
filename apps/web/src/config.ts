export const app = {
  name: 'Talkflow',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  redirectQueryParamName: 'r',
  accessTokenStoreKey: 'access_token',
  refreshTokenStoreKey: 'refresh_token',
  themeStorageKey: 'talkflow-theme',
};
