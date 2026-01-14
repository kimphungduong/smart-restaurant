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

const USER_ID = '3dcbed5a-70c0-4d01-ab49-71484b9e7bea';

async function viewTransactions() {
  try {
    await dataSource.initialize();
    console.log('✅ Connected\n');

    // Get all transactions for user
    const transactions = await dataSource.query(
      `SELECT id, transaction_id, method, amount, status, description 
       FROM payment_transactions 
       WHERE user_id = $1 
       ORDER BY id DESC`,
      [USER_ID]
    );
    
    console.log(`📊 Found ${transactions.length} transactions for user ${USER_ID}\n`);
    console.log('=' .repeat(100));
    
    transactions.forEach((tx: any, index: number) => {
      console.log(`${index + 1}. ${tx.method.padEnd(15)} | ${Number(tx.amount).toLocaleString('vi-VN').padStart(12)}đ | ${tx.status.padEnd(10)} | ${tx.description}`);
    });
    
    console.log('=' .repeat(100));

    // Calculate total
    const total = transactions.reduce((sum: number, tx: any) => sum + Number(tx.amount), 0);
    console.log(`\n💰 Tổng giá trị giao dịch: ${total.toLocaleString('vi-VN')}đ`);

  } catch (error: any) {
    console.error('❌ Error:', error.message);
  } finally {
    await dataSource.destroy();
  }
}

viewTransactions();
