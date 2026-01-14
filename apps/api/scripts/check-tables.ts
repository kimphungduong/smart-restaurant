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

async function checkTables() {
  try {
    await dataSource.initialize();
    console.log('✅ Connected to database\n');

    // List all tables
    const tables = await dataSource.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    console.log('📋 All tables in database:');
    tables.forEach((t: any) => console.log(`  - ${t.table_name}`));

    // Check if payment-related tables exist
    const paymentTables = tables.filter((t: any) => 
      t.table_name.includes('payment') || t.table_name.includes('transaction')
    );
    
    if (paymentTables.length === 0) {
      console.log('\n⚠️ No payment tables found! Need to run migrations.');
    } else {
      console.log('\n💳 Payment-related tables:');
      paymentTables.forEach((t: any) => console.log(`  - ${t.table_name}`));
    }

  } catch (error: any) {
    console.error('❌ Error:', error.message);
  } finally {
    await dataSource.destroy();
  }
}

checkTables();
