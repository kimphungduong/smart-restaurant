import * as config from 'config';

import { DataSource, DataSourceOptions } from 'typeorm';

const dataSourceOptions: DataSourceOptions = {
  type: config.get('database.type') as any,
  host: config.get('database.host') as string,
  port: config.get('database.port') as number,
  username: config.get('database.username') as string,
  password: config.get('database.password') as string,
  database: config.get('database.dbName') as string,
  ssl: { rejectUnauthorized: false },
  entities: ['apps/api/**/*.entity{.ts,.js}'],
  migrations: ['db/seeds/*{.ts,.js}'],
  migrationsTableName: 'seeds',
  synchronize: false,
};

export const connectionSource = new DataSource(dataSourceOptions);
