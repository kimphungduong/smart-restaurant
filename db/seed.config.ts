import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.join(process.cwd(), 'apps/api/.env') });
// import * as config from 'config';
import { DataSource, DataSourceOptions } from 'typeorm';

const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.CORE_DATABASE_HOST || 'localhost',
  port: parseInt(process.env.CORE_DATABASE_PORT || '5432', 10),
  username: process.env.CORE_DATABASE_USERNAME || 'postgres',
  password: process.env.CORE_DATABASE_PASSWORD || 'postgres',
  database: process.env.CORE_DATABASE_DB_NAME || 'postgres',
  ssl: true,
  entities: ['apps/api/**/*.entity{.ts,.js}'],
  migrations: ['db/seeds/*{.ts,.js}'],
  migrationsTableName: 'seeds',
  synchronize: false,
};

export const connectionSource = new DataSource(dataSourceOptions);
