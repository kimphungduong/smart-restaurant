import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateSeedTables1766164916145 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Check if tables already exist
        const existingTables = await queryRunner.query(`SELECT COUNT(*) as count FROM tables`);

        if (existingTables[0].count > 0) {
            console.log('Tables already seeded. Skipping...');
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
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM tables WHERE table_number IN ('A1', 'A2', 'A3', 'B1', 'B2', 'VIP1', 'VIP2', 'C1', 'C2', 'D1')`);
        console.log('Removed seeded tables');
    }

}
