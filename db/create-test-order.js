const { DataSource } = require('typeorm');
const { v4: uuidv4 } = require('uuid');
const config = require('config');

const dataSource = new DataSource({
  type: 'postgres',
  host: config.get('database.host'),
  port: config.get('database.port'),
  username: config.get('database.username'),
  password: config.get('database.password'),
  database: config.get('database.dbName'),
  ssl: { rejectUnauthorized: false },
});

async function createTestOrder() {
  try {
    await dataSource.initialize();
    console.log('Connected to database');

    // Use specific user ID
    const userId = '0f94ffb7-c900-4722-a307-f7b52fb709d2';
    console.log(`Using user ID: ${userId}`);

    // 2. Get some menu items
    const menuItems = await dataSource.query(`
      SELECT id, name, price FROM menu_items LIMIT 3
    `);
    
    if (menuItems.length === 0) {
      console.log('No menu items found');
      return;
    }
    console.log(`Found ${menuItems.length} menu items`);

    // 3. Create a completed order
    const orderId = uuidv4();
    const orderNumber = 'TEST-' + Date.now().toString().slice(-6);
    const totalAmount = menuItems.reduce((sum, item) => sum + Number(item.price) * 2, 0);

    await dataSource.query(`
      INSERT INTO orders (id, user_id, status, total_amount, notes, order_number, created_at, updated_at)
      VALUES ($1, $2, 'completed', $3, 'Test order for review', $4, NOW() - INTERVAL '1 day', NOW())
    `, [orderId, userId, totalAmount, orderNumber]);
    console.log(`Created order: ${orderNumber} (${orderId})`);

    // 4. Create order items
    for (const item of menuItems) {
      const itemId = uuidv4();
      await dataSource.query(`
        INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, created_at)
        VALUES ($1, $2, $3, 2, $4, 'served', NOW())
      `, [itemId, orderId, item.id, item.price]);
      console.log(`  Added item: ${item.name}`);
    }

    // 5. Create a bill for the order
    const billId = uuidv4();
    const subtotal = totalAmount;
    const tax = Math.round(subtotal * 0.1);
    const total = subtotal + tax;

    await dataSource.query(`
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
    await dataSource.destroy();
  }
}

createTestOrder();
