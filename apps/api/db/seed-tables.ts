import 'dotenv/config';

import { connectionSource } from './migration.config';

async function seedTables() {
  try {
    console.log('Connecting to database...');
    await connectionSource.initialize();
    console.log('Connected successfully!');

    const queryRunner = connectionSource.createQueryRunner();

    // Check if tables already exist
    const existingTables = await queryRunner.query(`SELECT COUNT(*) as count FROM tables`);

    if (existingTables[0].count > 0) {
      console.log('Tables already seeded. Skipping...');
      await connectionSource.destroy();
      return;
    }

    console.log('Seeding sample tables...');

    const tables = [
      {
        table_number: 'A1',
        capacity: 2,
        location: 'Indoor',
        description: 'Window seat near entrance',
      },
      { table_number: 'A2', capacity: 4, location: 'Indoor', description: 'Center area' },
      { table_number: 'A3', capacity: 4, location: 'Indoor', description: 'Corner seat' },
      { table_number: 'B1', capacity: 6, location: 'Outdoor', description: 'Garden view' },
      { table_number: 'B2', capacity: 6, location: 'Outdoor', description: 'Patio area' },
      {
        table_number: 'VIP1',
        capacity: 8,
        location: 'VIP Room',
        description: 'Private dining room',
      },
      {
        table_number: 'VIP2',
        capacity: 10,
        location: 'VIP Room',
        description: 'Large private room',
      },
      { table_number: 'C1', capacity: 2, location: 'Patio', description: 'Romantic corner' },
      { table_number: 'C2', capacity: 4, location: 'Patio', description: 'Open air seating' },
      { table_number: 'D1', capacity: 4, location: 'Indoor', description: 'Near bar' },
    ];

    for (const table of tables) {
      await queryRunner.query(
        `INSERT INTO tables (table_number, capacity, location, description, status)
         VALUES ($1, $2, $3, $4, 'active')`,
        [table.table_number, table.capacity, table.location, table.description],
      );
    }

    console.log(`Seeded ${tables.length} tables successfully!`);

    await connectionSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding tables:', error);
    process.exit(1);
  }
}

seedTables();
