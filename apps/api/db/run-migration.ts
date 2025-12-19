import 'dotenv/config';

import { connectionSource } from './migration.config';

async function runMigration() {
  try {
    console.log('Connecting to database...');
    await connectionSource.initialize();
    console.log('Connected successfully!');

    console.log('Running migrations...');
    await connectionSource.runMigrations();
    console.log('Migrations completed successfully!');

    await connectionSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('Error running migrations:', error);
    process.exit(1);
  }
}

runMigration();
