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

async function findUserAndSeedTransactions() {
  try {
    await dataSource.initialize();
    console.log('✅ Connected to database\n');

    // Find user by email (the logged in user)
    const users = await dataSource.query(
      `SELECT id, email, "fullName" FROM users WHERE email = 'tngan@gmail.com'`
    );
    
    if (users.length === 0) {
      console.log('❌ User with email tngan@gmail.com not found');
      
      // List all users
      const allUsers = await dataSource.query(`SELECT id, email, "fullName" FROM users LIMIT 10`);
      console.log('\n📋 Available users:');
      allUsers.forEach((u: any) => console.log(`  ${u.id} | ${u.email} | ${u.fullName}`));
      
      await dataSource.destroy();
      return;
    }

    const user = users[0];
    console.log(`👤 Found user: ${user.fullName} (${user.email})`);
    console.log(`   User ID: ${user.id}`);

    // Check existing orders for this user
    const orders = await dataSource.query(
      `SELECT id, order_number, total_amount, status FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10`,
      [user.id]
    );
    console.log(`\n📦 Orders for this user: ${orders.length}`);

    // Check existing transactions for this user
    const existingTx = await dataSource.query(
      `SELECT id, transaction_id, amount, status FROM payment_transactions WHERE user_id = $1`,
      [user.id]
    );
    console.log(`💳 Existing transactions for this user: ${existingTx.length}`);

    if (existingTx.length > 0) {
      console.log('\n📊 Existing transactions:');
      existingTx.forEach((tx: any) => {
        console.log(`  ${tx.transaction_id} | ${Number(tx.amount).toLocaleString('vi-VN')}đ | ${tx.status}`);
      });
    }

    // If no orders, create some
    if (orders.length === 0) {
      console.log('\n⚠️ No orders found. Creating sample orders...');
      for (let i = 0; i < 5; i++) {
        await dataSource.query(
          `INSERT INTO orders (table_id, user_id, status, total_amount, notes, guest_count, order_number)
           VALUES ($1, $2, 'completed', $3, $4, $5, $6)`,
          [`table-${i + 1}`, user.id, (100000 + i * 75000), `Đơn hàng mẫu #${i + 1}`, 2, `ORD-${Date.now()}-${i + 1}`]
        );
      }
      console.log('✅ Created 5 sample orders');
      
      // Re-fetch orders
      const newOrders = await dataSource.query(
        `SELECT id, order_number, total_amount FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5`,
        [user.id]
      );
      orders.push(...newOrders);
    }

    // Create transactions if none exist
    if (existingTx.length === 0 && orders.length > 0) {
      console.log('\n🚀 Creating payment transactions...');
      const methods = ['MOMO', 'CASH', 'BANK_TRANSFER', 'MOMO', 'CASH'];
      const statuses = ['SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'PENDING'];
      const descriptions = [
        'Thanh toán qua ví MoMo',
        'Thanh toán tiền mặt tại quầy',
        'Chuyển khoản ngân hàng Vietcombank',
        'Thanh toán MoMo - Tiệc sinh nhật',
        'Chờ xác nhận thanh toán tiền mặt',
      ];

      for (let i = 0; i < Math.min(orders.length, 5); i++) {
        const order = orders[i];
        const txId = `${methods[i]}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

        try {
          await dataSource.query(
            `INSERT INTO payment_transactions 
             (user_id, order_id, method, amount, currency, status, transaction_id, description, customer_info)
             VALUES ($1, $2, $3, $4, 'VND', $5, $6, $7, $8)`,
            [
              user.id,
              order.id,
              methods[i],
              order.total_amount,
              statuses[i],
              txId,
              descriptions[i],
              JSON.stringify({ name: user.fullName, email: user.email }),
            ]
          );
          console.log(`  ✓ ${methods[i].padEnd(13)} | ${Number(order.total_amount).toLocaleString('vi-VN').padStart(10)}đ | ${statuses[i]}`);
        } catch (err: any) {
          console.log(`  ⚠️ ${err.message.substring(0, 60)}`);
        }
      }
    }

    // Final check
    const finalTx = await dataSource.query(
      `SELECT transaction_id, method, amount, status, description FROM payment_transactions WHERE user_id = $1 ORDER BY id DESC`,
      [user.id]
    );
    console.log(`\n📊 Final transactions count: ${finalTx.length}`);
    if (finalTx.length > 0) {
      console.log('\n=== All transactions for user ===');
      finalTx.forEach((tx: any) => {
        console.log(`  ${tx.method.padEnd(13)} | ${Number(tx.amount).toLocaleString('vi-VN').padStart(10)}đ | ${tx.status.padEnd(8)} | ${tx.description}`);
      });
    }

    console.log('\n✅ Done! Please refresh the transactions page.');
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  } finally {
    await dataSource.destroy();
  }
}

findUserAndSeedTransactions();
