import * as config from 'config';
import { DataSource } from 'typeorm';
import { OrderEntity, OrderStatus } from '../apps/api/modules/order/entities/order.entity';
import { OrderItemEntity, OrderItemStatus } from '../apps/api/modules/order/entities/order-item.entity';
import { MenuItemEntity } from '../apps/api/modules/menu/entities/menu-item.entity';

const USER_ID = '7d91d683-c0fd-47b7-83a7-1c7875b65f1b';

const AppDataSource = new DataSource({
  type: config.get('database.type') as any,
  host: config.get('database.host') as string,
  port: config.get('database.port') as number,
  username: config.get('database.username') as string,
  password: config.get('database.password') as string,
  database: config.get('database.dbName') as string,
  entities: [OrderEntity, OrderItemEntity, MenuItemEntity],
  synchronize: false,
  ssl: { rejectUnauthorized: false },
});

async function seedOrders() {
  await AppDataSource.initialize();
  console.log('Database connected!');

  const menuItemRepo = AppDataSource.getRepository(MenuItemEntity);
  const orderRepo = AppDataSource.getRepository(OrderEntity);

  // Get some menu items
  const menuItems = await menuItemRepo.find({ take: 5 });
  if (menuItems.length === 0) {
    console.log('No menu items found. Please add some menu items first.');
    await AppDataSource.destroy();
    return;
  }
  console.log(`Found ${menuItems.length} menu items`);

  // Check if user already has orders
  const existingOrders = await orderRepo.find({ where: { userId: USER_ID } });
  if (existingOrders.length > 0) {
    console.log(`User already has ${existingOrders.length} orders. Deleting them first...`);
    await orderRepo.delete({ userId: USER_ID });
    console.log('Deleted existing orders.');
  }

  // Create Order 1: Preparing (active)
  const order1 = new OrderEntity();
  order1.tableId = 'TABLE_12';
  order1.userId = USER_ID;
  order1.status = OrderStatus.PREPARING;
  order1.orderNumber = '2938';
  order1.notes = 'Không hành';
  order1.guestCount = 2;

  const item1 = new OrderItemEntity();
  item1.menuItemId = menuItems[0].id;
  item1.quantity = 1;
  item1.price = Number(menuItems[0].price);
  item1.status = OrderItemStatus.COOKING;
  item1.notes = 'Chín vừa';

  const item2 = new OrderItemEntity();
  item2.menuItemId = menuItems[1]?.id || menuItems[0].id;
  item2.quantity = 2;
  item2.price = Number(menuItems[1]?.price || menuItems[0].price);
  item2.status = OrderItemStatus.QUEUED;

  order1.items = [item1, item2];
  order1.totalAmount = item1.price * item1.quantity + item2.price * item2.quantity;

  await orderRepo.save(order1);
  console.log('Created order 1 (preparing) - Status: PREPARING');
  console.log(`  Item 1: ${menuItems[0].name} - COOKING`);
  console.log(`  Item 2: ${menuItems[1]?.name || menuItems[0].name} - QUEUED`);

  // Create Order 2: Completed
  const order2 = new OrderEntity();
  order2.tableId = 'TABLE_12';
  order2.userId = USER_ID;
  order2.status = OrderStatus.COMPLETED;
  order2.orderNumber = '2045';
  order2.guestCount = 1;

  const item3 = new OrderItemEntity();
  item3.menuItemId = menuItems[2]?.id || menuItems[0].id;
  item3.quantity = 1;
  item3.price = Number(menuItems[2]?.price || 150000);
  item3.status = OrderItemStatus.SERVED;

  const item4 = new OrderItemEntity();
  item4.menuItemId = menuItems[3]?.id || menuItems[0].id;
  item4.quantity = 2;
  item4.price = Number(menuItems[3]?.price || 85000);
  item4.status = OrderItemStatus.SERVED;

  order2.items = [item3, item4];
  order2.totalAmount = item3.price * item3.quantity + item4.price * item4.quantity;

  await orderRepo.save(order2);
  console.log('Created order 2 (completed) - Status: COMPLETED');

  // Create Order 3: Cancelled
  const order3 = new OrderEntity();
  order3.tableId = 'TABLE_12';
  order3.userId = USER_ID;
  order3.status = OrderStatus.CANCELLED;
  order3.orderNumber = '1992';
  order3.guestCount = 1;

  const item5 = new OrderItemEntity();
  item5.menuItemId = menuItems[4]?.id || menuItems[0].id;
  item5.quantity = 1;
  item5.price = Number(menuItems[4]?.price || 85000);
  item5.status = OrderItemStatus.QUEUED;

  order3.items = [item5];
  order3.totalAmount = item5.price * item5.quantity;

  await orderRepo.save(order3);
  console.log('Created order 3 (cancelled) - Status: CANCELLED');

  console.log('\n✅ Seed completed! Created 3 sample orders for user:', USER_ID);

  await AppDataSource.destroy();
}

seedOrders().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
