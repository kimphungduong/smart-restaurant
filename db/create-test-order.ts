import { connectionSource } from './seed.config';

async function createTestOrder() {
  try {
    await connectionSource.initialize();
    console.log('Connected to database');

    // 1. Get a user (customer)
    const users = await connectionSource.query(`
      SELECT id, email FROM users WHERE email = 'duongkimphung2182004@gmail.com' LIMIT 1
    `);
    
    if (users.length === 0) {
      console.log('User not found. Getting any user...');
      const anyUser = await connectionSource.query(`SELECT id, email FROM users LIMIT 1`);
      if (anyUser.length === 0) {
        console.log('No users found in database');
        return;
      }
      users.push(anyUser[0]);
    }
    const userId = users[0].id;
    console.log(`Using user: ${users[0].email} (${userId})`);

    // 2. Get some menu items
    const menuItems = await connectionSource.query(`
      SELECT id, name, price FROM menu_items WHERE status = 'active' LIMIT 3
    `);
    
    if (menuItems.length === 0) {
      console.log('No menu items found');
      return;
    }
    console.log(`Found ${menuItems.length} menu items`);

    // 3. Create a completed order
    const orderId = require('uuid').v4();
    const orderNumber = 'TEST-' + Date.now().toString().slice(-6);
    const totalAmount = menuItems.reduce((sum: number, item: any) => sum + Number(item.price) * 2, 0);

    await connectionSource.query(`
      INSERT INTO orders (id, user_id, status, total_amount, notes, order_number, created_at, updated_at)
      VALUES ($1, $2, 'completed', $3, 'Test order for review', $4, NOW() - INTERVAL '1 day', NOW())
    `, [orderId, userId, totalAmount, orderNumber]);
    console.log(`Created order: ${orderNumber} (${orderId})`);

    // 4. Create order items
    for (const item of menuItems) {
      const itemId = require('uuid').v4();
      await connectionSource.query(`
        INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, created_at, updated_at)
        VALUES ($1, $2, $3, 2, $4, 'served', NOW(), NOW())
      `, [itemId, orderId, item.id, item.price]);
      console.log(`  Added item: ${item.name}`);
    }

    // 5. Create a bill for the order
    const billId = require('uuid').v4();
    const subtotal = totalAmount;
    const tax = Math.round(subtotal * 0.1);
    const total = subtotal + tax;

    await connectionSource.query(`
      INSERT INTO bills (id, order_id, subtotal, tax, discount, total, payment_method, status, paid_at, created_at, updated_at)
      VALUES ($1, $2, $3, $4, 0, $5, 'cash', 'paid', NOW(), NOW(), NOW())
    `, [billId, orderId, subtotal, tax, total]);
    console.log(`Created bill: ${billId} (Total: ${total})`);

    console.log('\n✅ Test order created successfully!');
    console.log(`Order Number: ${orderNumber}`);
    console.log(`Total Amount: ${total}`);
    console.log('\nRefresh your customer orders page to see it.');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connectionSource.destroy();
  }
}

createTestOrder();
