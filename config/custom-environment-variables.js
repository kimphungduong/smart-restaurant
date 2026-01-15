require('dotenv').config();

const number = name => ({ __name: name, __format: 'number' });
const boolean = name => ({ __name: name, __format: 'boolean' });
const json = name => ({ __name: name, __format: 'json' });

module.exports = {
  port: number('PORT'),
  appName: 'APP_NAME',
  defaultTimeZone: json('CORE_DEFAULT_TIME_ZONE'),
  database: {
    type: 'CORE_DATABASE_TYPE',
    host: 'CORE_DATABASE_HOST',
    port: number('CORE_DATABASE_PORT'),
    username: 'CORE_DATABASE_USERNAME',
    password: 'CORE_DATABASE_PASSWORD',
    dbName: 'CORE_DATABASE_DB_NAME',
    synchronize: boolean('CORE_DATABASE_SYNCHRONIZE'),
  },
  token: {
    secret: 'ACCOUNT_TOKEN_SECRET',
    expiresIn: number('ACCOUNT_TOKEN_EXPIRES_IN'),
    refreshExpiresIn: number('ACCOUNT_TOKEN_REFRESH_EXPIRES_IN'),
  },
  auth: {
    google: {
      clientId: 'AUTH_GOOGLE_CLIENT_ID',
      clientSecret: 'AUTH_GOOGLE_CLIENT_SECRET',
      callbackUrl: 'AUTH_GOOGLE_CALLBACK_URL',
    },
    emailVerification: {
      otpExpirationMinutes: number('AUTH_EMAIL_VERIFICATION_OTP_EXPIRATION_MINUTES'),
    },
  },
  payment: {
    momo: {
      partnerCode: 'PAYMENT_MOMO_PARTNER_CODE',
      accessKey: 'PAYMENT_MOMO_ACCESS_KEY',
      secretKey: 'PAYMENT_MOMO_SECRET_KEY',
      apiEndpoint: 'PAYMENT_MOMO_API_ENDPOINT',
      ipnUrl: 'PAYMENT_MOMO_IPN_URL',
      partnerName: 'PAYMENT_MOMO_PARTNER_NAME',
      storeId: 'PAYMENT_MOMO_STORE_ID',
    },
  },

  notification: {
    sse: {
      tokenSecret: 'NOTIFICATION_SSE_TOKEN_SECRET',
    },
    email: {
      from: 'NOTIFICATION_EMAIL_FROM',
      service: 'NOTIFICATION_EMAIL_SERVICE', // 'smtp', 'gmail', or 'development'
      smtp: {
        host: 'NOTIFICATION_EMAIL_SMTP_HOST',
        port: number('NOTIFICATION_EMAIL_SMTP_PORT'),
        secure: boolean('NOTIFICATION_EMAIL_SMTP_SECURE'), // true for 465, false for other ports
        user: 'NOTIFICATION_EMAIL_SMTP_USER',
        pass: 'NOTIFICATION_EMAIL_SMTP_PASS',
      },
      gmail: {
        user: 'NOTIFICATION_EMAIL_GMAIL_USER',
        pass: 'NOTIFICATION_EMAIL_GMAIL_PASS',
      },
    },
  },
};
