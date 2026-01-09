
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config({ path: './apps/api/.env' });

const AppDataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
});

async function resetModifiers() {
    await AppDataSource.initialize();
    console.log('Connected to DB');

    try {
        console.log('Deleting menu_item_modifier_groups...');
        await AppDataSource.query('DELETE FROM menu_item_modifier_groups');
        
        console.log('Deleting modifier_options...');
        await AppDataSource.query('DELETE FROM modifier_options');
        
        console.log('Deleting modifier_groups...');
        await AppDataSource.query('DELETE FROM modifier_groups');

        console.log('Deleting migration entry...');
        await AppDataSource.query("DELETE FROM migrations WHERE name = 'SeedModifierData1777300000000'");

        console.log('✅ Manual reset complete!');
    } catch (error) {
        console.error('Error resetting modifiers:', error);
    } finally {
        await AppDataSource.destroy();
    }
}

resetModifiers();
