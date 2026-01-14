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

async function checkPaymentTable() {
  try {
    await dataSource.initialize();
    console.log('✅ Connected\n');

    const columns = await dataSource.query(`
      SELECT column_name, data_type, column_default, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'payment_transactions'
      ORDER BY ordinal_position
    `);
    
    console.log('📊 payment_transactions columns:');
    columns.forEach((c: any) => {
      console.log(`  ${c.column_name.padEnd(20)} | ${c.data_type.padEnd(20)} | nullable: ${c.is_nullable}`);
    });

  } catch (error: any) {
    console.error('❌', error.message);
  } finally {
    await dataSource.destroy();
  }
}

checkPaymentTable();
