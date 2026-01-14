import { DataSource } from 'typeorm';

const dataSource = new DataSource({
  type: 'postgres',
  host: 'aws-1-ap-southeast-1.pooler.supabase.com',
  port: 5432,
  username: 'postgres.nmkzcyjrwlfqkumgdldw',
  password: 'Quangcao1@@',
  database: 'smart_restaurant',
  ssl: { rejectUnauthorized: false },
});

async function checkUserIds() {
  try {
    await dataSource.initialize();
    console.log('✅ Connected\n');

    // List all users
    const users = await dataSource.query(`SELECT id, email, "fullName" FROM users ORDER BY email`);
    console.log('📋 All users in database:');
    users.forEach((u: any) => {
      console.log(`  ${u.id} | ${u.email || 'no email'} | ${u.fullName || 'no name'}`);
    });

    // Check tngan specifically
    const tngan = await dataSource.query(`SELECT id FROM users WHERE email = 'tngan@gmail.com'`);
    console.log('\n🔍 User tngan@gmail.com ID:', tngan[0]?.id || 'NOT FOUND');

    // Check transactions per user
    console.log('\n💳 Transactions per user:');
    const txStats = await dataSource.query(`
      SELECT user_id, COUNT(*) as count 
      FROM payment_transactions 
      GROUP BY user_id
    `);
    txStats.forEach((s: any) => console.log(`  ${s.user_id}: ${s.count} transactions`));

  } catch (error: any) {
    console.error('❌', error.message);
  } finally {
    await dataSource.destroy();
  }
}

checkUserIds();
