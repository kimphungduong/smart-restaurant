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
    emailVerification: {
      otpExpirationMinutes: 15, // OTP code expires in 15 minutes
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
    email: {
      from: 'Smart Restaurant <noreply@smartrestaurant.com>',
      service: 'development', // 'smtp', 'gmail', or 'development'
      smtp: {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false, // true for 465, false for other ports
        user: 'your-email@gmail.com',
        pass: 'your-app-password',
      },
      gmail: {
        user: 'your-email@gmail.com',
        pass: 'your-app-password',
      },
    },
    fcm: {
      enabled: false, // Set to true to enable FCM
      serviceAccountPath: '', // Path to service account JSON file
      // Or provide service account object directly:
      // serviceAccount: {
      //   projectId: 'your-project-id',
      //   clientEmail: 'firebase-adminsdk@your-project.iam.gserviceaccount.com',
      //   privateKey: '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n',
      // },
    },
  },

  common: {},
};
