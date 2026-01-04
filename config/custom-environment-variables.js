require('dotenv').config();

const number = name => ({ __name: name, __format: 'number' });
const boolean = name => ({ __name: name, __format: 'boolean' });
const json = name => ({ __name: name, __format: 'json' });

module.exports = {
  port: number('PORT'),
  appName: 'APP_NAME',
  defaultTimeZone: json('CORE_DEFAULT_TIME_ZONE'),
  frontendUrl: 'FRONTEND_URL',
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
  },
};
