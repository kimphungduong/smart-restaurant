import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedReportData1768821500000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    console.log('🌱 Seeding report data...');

    // Get existing menu items
    const menuItems = await queryRunner.query(`
      SELECT id, name, price, category_id 
      FROM menu_items 
      WHERE is_deleted = false AND status = 'available'
      LIMIT 20
    `);

    if (menuItems.length === 0) {
      console.log('⚠️  No menu items found. Please run menu seed first.');
      return;
    }

    console.log(`✓ Found ${menuItems.length} menu items`);

    // Get or create default table
    let tables = await queryRunner.query(`SELECT id FROM tables LIMIT 5`);
    if (tables.length === 0) {
      // Create some tables if none exist
      for (let i = 1; i <= 5; i++) {
        await queryRunner.query(`
          INSERT INTO tables (id, number, capacity, status)
          VALUES (gen_random_uuid(), ${i}, ${2 + i}, 'available')
        `);
      }
      tables = await queryRunner.query(`SELECT id FROM tables LIMIT 5`);
    }

    console.log(`✓ Found ${tables.length} tables`);

    // Get or create a default user for orders
    let users = await queryRunner.query(`
      SELECT id FROM users WHERE email = 'customer@test.com'
    `);
    
    let userId: string;
    if (users.length === 0) {
      const result = await queryRunner.query(`
        INSERT INTO users (id, username, email, "fullName", phone, role, status)
        VALUES (gen_random_uuid(), 'testcustomer', 'customer@test.com', 'Test Customer', '0123456789', 'BASIC', 'ACTIVE')
        RETURNING id
      `);
      userId = result[0].id;
      console.log('✓ Created test customer');
    } else {
      userId = users[0].id;
      console.log('✓ Using existing customer');
    }

    // Generate orders for the last 60 days
    const today = new Date();
    const ordersToCreate = 200; // Total orders to create
    let completedOrders = 0;
    let totalRevenue = 0;

    console.log(`📦 Creating ${ordersToCreate} orders over 60 days...`);

    for (let i = 0; i < ordersToCreate; i++) {
      // Random date in the last 60 days
      const daysAgo = Math.floor(Math.random() * 60);
      const hoursOffset = Math.floor(Math.random() * 14) + 7; // Between 7AM and 9PM
      const orderDate = new Date(today);
      orderDate.setDate(orderDate.getDate() - daysAgo);
      orderDate.setHours(hoursOffset, Math.floor(Math.random() * 60), 0, 0);

      const tableId = tables[Math.floor(Math.random() * tables.length)].id;
      const orderStatus = Math.random() > 0.1 ? 'completed' : 'cancelled'; // 90% completed
      
      // Random number of items per order (1-5)
      const itemCount = Math.floor(Math.random() * 4) + 1;
      const selectedItems: any[] = [];
      let orderTotal = 0;

      // Select random menu items for this order
      for (let j = 0; j < itemCount; j++) {
        const item = menuItems[Math.floor(Math.random() * menuItems.length)];
        const quantity = Math.floor(Math.random() * 3) + 1; // 1-3 quantity
        const itemTotal = Number(item.price) * quantity;
        orderTotal += itemTotal;
        
        selectedItems.push({
          menuItemId: item.id,
          quantity,
          price: item.price,
        });
      }

      // Create order
      const orderId = await queryRunner.query(`
        INSERT INTO orders (id, table_id, user_id, status, total_amount, notes, guest_count, order_number, created_at, updated_at)
        VALUES (
          gen_random_uuid(),
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8,
          $8
        )
        RETURNING id
      `, [
        tableId,
        userId,
        orderStatus,
        orderTotal,
        Math.random() > 0.7 ? 'Ghi chú đặc biệt' : null,
        Math.floor(Math.random() * 4) + 1, // 1-4 guests
        `ORD${String(1000 + i).padStart(4, '0')}`,
        orderDate,
      ]);

      const createdOrderId = orderId[0].id;

      // Create order items
      for (const item of selectedItems) {
        await queryRunner.query(`
          INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, notes, created_at)
          VALUES (
            gen_random_uuid(),
            $1,
            $2,
            $3,
            $4,
            $5,
            NULL,
            $6
          )
        `, [
          createdOrderId,
          item.menuItemId,
          item.quantity,
          item.price,
          orderStatus === 'completed' ? 'served' : 'cancelled',
          orderDate,
        ]);
      }

      // Create bill for completed orders
      if (orderStatus === 'completed') {
        const tax = orderTotal * 0.1; // 10% tax
        const discount = Math.random() > 0.8 ? orderTotal * 0.1 : 0; // 20% chance of 10% discount
        const total = orderTotal + tax - discount;

        await queryRunner.query(`
          INSERT INTO bills (
            id, 
            order_id, 
            table_id, 
            subtotal, 
            tax, 
            discount, 
            discount_percentage,
            total, 
            payment_method, 
            status,
            created_at,
            updated_at
          )
          VALUES (
            gen_random_uuid(),
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            $8,
            'paid',
            $9,
            $9
          )
        `, [
          createdOrderId,
          tableId,
          orderTotal,
          tax,
          discount,
          discount > 0 ? 10 : 0,
          total,
          Math.random() > 0.5 ? 'cash' : (Math.random() > 0.5 ? 'card' : 'e-wallet'),
          orderDate,
        ]);

        completedOrders++;
        totalRevenue += total;
      }

      // Progress indicator
      if ((i + 1) % 50 === 0) {
        console.log(`  → Created ${i + 1}/${ordersToCreate} orders...`);
      }
    }

    console.log('\n✅ Report data seeding completed!');
    console.log(`📊 Summary:`);
    console.log(`   - Total orders: ${ordersToCreate}`);
    console.log(`   - Completed orders: ${completedOrders}`);
    console.log(`   - Total revenue: ${totalRevenue.toLocaleString('vi-VN')} VND`);
    console.log(`   - Menu items used: ${menuItems.length}`);
    console.log(`   - Tables: ${tables.length}`);
    console.log(`   - Date range: Last 60 days`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    console.log('🗑️  Reverting report seed data...');
    
    // Delete bills created by this seed
    await queryRunner.query(`
      DELETE FROM bills 
      WHERE created_at >= NOW() - INTERVAL '60 days'
      AND created_at <= NOW()
    `);

    // Delete order items
    await queryRunner.query(`
      DELETE FROM order_items 
      WHERE created_at >= NOW() - INTERVAL '60 days'
      AND created_at <= NOW()
    `);

    // Delete orders
    await queryRunner.query(`
      DELETE FROM orders 
      WHERE created_at >= NOW() - INTERVAL '60 days'
      AND created_at <= NOW()
      AND order_number LIKE 'ORD%'
    `);

    console.log('✓ Report seed data reverted');
  }
}
