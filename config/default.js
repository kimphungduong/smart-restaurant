module.exports = {
  port: 3000,
  appName: 'small-restaurant',
  defaultTimeZone: 'Asia/Ho_Chi_Minh',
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

  payment: {
    momo: {
      partnerCode: 'MOMO',
      accessKey: 'your-momo-access-key',
      secretKey: 'your-momo-secret-key',
      apiEndpoint: 'https://test-payment.momo.vn',
      ipnUrl: 'http://localhost:3000/api/payment/callback/momo',
      partnerName: 'Smart Restaurant',
      storeId: 'SmartRestaurantStore',
    },
  },

  notification: {
    sse: {
      tokenSecret: 'default-token-secret',
    },
  },

  common: {},
};
