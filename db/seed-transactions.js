const { Client } = require('pg');
const config = require('config');
const crypto = require('crypto');

const USER_ID = '7d91d683-c0fd-47b7-83a7-1c7875b65f1b';

function generateTransactionId() {
  return `TXN${Date.now()}${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

async function run() {
  const client = new Client({
    host: config.get('database.host'),
    port: config.get('database.port'),
    user: config.get('database.username'),
    password: config.get('database.password'),
    database: config.get('database.dbName'),
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  console.log('Connected to database!');
  console.log('Target user:', USER_ID);

  // Delete existing transactions for this user
  await client.query(`DELETE FROM payment_transactions WHERE user_id = $1`, [USER_ID]);
  console.log('Deleted existing transactions for user');

  // Sample transactions matching the UI design
  const transactions = [
    // THÁNG 10, 2023 (matching UI design)
    {
      orderId: 'ORDER_OCT_001',
      method: 'BANK_TRANSFER',
      amount: 350000,
      status: 'SUCCESS',
      description: 'Thanh toán đơn hàng',
      createdAt: new Date('2023-10-24T19:30:00'),
      metadata: { cardLast4: '4242' },
    },
    // THÁNG 9, 2023
    {
      orderId: 'ORDER_SEP_001',
      method: 'BANK_TRANSFER',
      amount: 420000,
      status: 'FAILED',
      description: 'Thanh toán đơn hàng',
      createdAt: new Date('2023-09-28T20:45:00'),
    },
    {
      orderId: 'ORDER_SEP_002',
      method: 'CASH',
      amount: 155000,
      status: 'SUCCESS',
      description: 'Thanh toán tiền mặt',
      createdAt: new Date('2023-09-15T12:30:00'),
    },
    // Additional recent transactions
    {
      orderId: 'ORDER_JAN_001',
      method: 'MOMO',
      amount: 285000,
      status: 'SUCCESS',
      description: 'Thanh toán đơn hàng #2938',
      createdAt: new Date('2026-01-10T19:30:00'),
    },
    {
      orderId: 'ORDER_JAN_002',
      method: 'BANK_TRANSFER',
      amount: 520000,
      status: 'PENDING',
      description: 'Thanh toán đơn hàng #2940',
      createdAt: new Date('2026-01-08T14:15:00'),
    },
  ];

  // Insert transactions
  for (const tx of transactions) {
    const transactionId = generateTransactionId();
    await client.query(
      `INSERT INTO payment_transactions 
       (id, user_id, order_id, method, amount, currency, status, transaction_id, description, customer_info, metadata, "createdAt", "updatedAt")
       VALUES (uuid_generate_v4(), $1, $2, $3, $4, 'VND', $5, $6, $7, $8, $9, $10, $10)`,
      [
        USER_ID,
        tx.orderId,
        tx.method,
        tx.amount,
        tx.status,
        transactionId,
        tx.description,
        JSON.stringify({}),
        JSON.stringify(tx.metadata || {}),
        tx.createdAt,
      ]
    );
    console.log(`Created: ${tx.description} (${tx.status}) - ${tx.amount.toLocaleString('vi-VN')}đ`);
  }

  console.log(`\n✅ Done! Created ${transactions.length} sample transactions for user: ${USER_ID}`);

  await client.end();
}

run().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
