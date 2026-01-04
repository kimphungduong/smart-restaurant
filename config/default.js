module.exports = {
  port: 3000,
  appName: 'small-restaurant',
  defaultTimeZone: 'Asia/Ho_Chi_Minh',
  frontendUrl: 'http://localhost:5173',
  database: {
    type: 'postgres',
    host: 'localhost',
    port: 5433,
    username: 'postgres',
    password: 'postgres',
    dbName: 'postgres',
    synchronize: false,
    logging: false,
  },
  token: {
    secret: 'default-secret-key',
    expiresIn: 3600, // 24 hours
    refreshExpiresIn: 3600 * 24 * 30, // 30 days
  },

  auth: {
    google: {
      clientId: 'your-google-client-id',
      clientSecret: 'your-google-client-secret',
      callbackUrl: 'http://localhost:3000/api/auth/google/callback',
    },
  },

  common: {},
};
