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

async function seedForLoggedInUser() {
  try {
    await dataSource.initialize();
    
    // Get user tngan
    const users = await dataSource.query(`SELECT id, email, "fullName" FROM users WHERE email = 'tngan@gmail.com'`);
    
    if (users.length === 0) {
      console.log('User not found');
      await dataSource.destroy();
      return;
    }
    
    const userId = users[0].id;
    console.log('User ID for tngan@gmail.com:', userId);
    
    // Check if transactions exist for this user
    const existingTx = await dataSource.query(
      `SELECT COUNT(*) as cnt FROM payment_transactions WHERE user_id = $1`,
      [userId]
    );
    console.log('Existing transactions:', existingTx[0].cnt);
    
    // Get orders for user (or create them)
    let orders = await dataSource.query(
      `SELECT id, total_amount FROM orders WHERE user_id = $1 LIMIT 5`,
      [userId]
    );
    
    if (orders.length === 0) {
      console.log('Creating orders...');
      for (let i = 0; i < 5; i++) {
        await dataSource.query(
          `INSERT INTO orders (table_id, user_id, status, total_amount, notes, guest_count, order_number)
           VALUES ($1, $2, 'completed', $3, $4, 2, $5)`,
          [`table-${i+1}`, userId, 100000 + i * 50000, `Order ${i+1}`, `ORD-NEW-${Date.now()}-${i}`]
        );
      }
      orders = await dataSource.query(
        `SELECT id, total_amount FROM orders WHERE user_id = $1 LIMIT 5`,
        [userId]
      );
    }
    
    // Create transactions
    console.log('Creating transactions for user', userId);
    const methods = ['MOMO', 'CASH', 'BANK_TRANSFER', 'MOMO', 'CASH'];
    const statuses = ['SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'PENDING'];
    
    for (let i = 0; i < Math.min(orders.length, 5); i++) {
      const txId = `TX_${methods[i]}_${Date.now()}_${i}`;
      try {
        await dataSource.query(
          `INSERT INTO payment_transactions (user_id, order_id, method, amount, currency, status, transaction_id, description, customer_info)
           VALUES ($1, $2, $3, $4, 'VND', $5, $6, $7, $8)`,
          [userId, orders[i].id, methods[i], orders[i].total_amount, statuses[i], txId, 
           `Thanh toán ${methods[i]}`, JSON.stringify({name: 'Thanh Ngân', email: 'tngan@gmail.com'})]
        );
        console.log('Created:', txId, methods[i], orders[i].total_amount);
      } catch (e: any) {
        console.log('Skip:', e.message.substring(0, 50));
      }
    }
    
    // Verify
    const finalCount = await dataSource.query(
      `SELECT COUNT(*) as cnt FROM payment_transactions WHERE user_id = $1`,
      [userId]
    );
    console.log('Final transaction count:', finalCount[0].cnt);
    
  } catch (e: any) {
    console.error('Error:', e.message);
  } finally {
    await dataSource.destroy();
  }
}

seedForLoggedInUser();
