import * as config from 'config';
import { Client } from 'pg';

async function updatePortionPricing() {
  const client = new Client({
    host: config.get('database.host') as string,
    port: config.get('database.port') as number,
    user: config.get('database.username') as string,
    password: config.get('database.password') as string,
    database: config.get('database.dbName') as string,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Find the "Số lượng phần" group
    const groupRes = await client.query(
      `SELECT id FROM modifier_groups WHERE name = 'Số lượng phần'`
    );

    if (groupRes.rows.length === 0) {
      console.log('❌ Group "Số lượng phần" not found');
      return;
    }

    const groupId = groupRes.rows[0].id;
    console.log('Found group ID:', groupId);

    // Delete old options
    await client.query('DELETE FROM modifier_options WHERE group_id = $1', [groupId]);
    console.log('Deleted old options');

    // Insert new options with percentage
    // Pricing logic:
    // - Phần 1: 100% giá gốc
    // - Phần 2: 80% giá gốc (tổng 180%)
    // - Từ phần 3 trở đi: 50% giá gốc mỗi phần
    // Tổng %: 1=100, 2=180, 3=230, 5=330, 10=580
    await client.query(`
      INSERT INTO modifier_options (group_id, name, price_adjustment, adjustment_type, display_order, status) 
      VALUES 
        ($1, '1 phần', 100, 'percentage', 1, 'active'),
        ($1, '2 phần', 180, 'percentage', 2, 'active'),
        ($1, '3 phần', 230, 'percentage', 3, 'active'),
        ($1, '5 phần', 330, 'percentage', 4, 'active'),
        ($1, '10 phần', 580, 'percentage', 5, 'active')
    `, [groupId]);

    console.log('✅ Updated "Số lượng phần" to use percentage pricing!');
    console.log('');
    console.log('Pricing breakdown:');
    console.log('  1 phần: 100% (giá gốc)');
    console.log('  2 phần: 180% (100% + 80%)');
    console.log('  3 phần: 230% (100% + 80% + 50%)');
    console.log('  5 phần: 330% (100% + 80% + 50%×3)');
    console.log('  10 phần: 580% (100% + 80% + 50%×8)');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.end();
  }
}

updatePortionPricing();
