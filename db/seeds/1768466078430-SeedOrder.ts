// import { MigrationInterface, QueryRunner } from "typeorm";

// export class SeedOrder1768466078430 implements MigrationInterface {
//     private readonly USER_ID = '7d91d683-c0fd-47b7-83a7-1c7875b65f1b';

//     public async up(queryRunner: QueryRunner): Promise<void> {
//         // // Get menu items
//         // const menuItems = await queryRunner.query(`SELECT id, name, price FROM menu_items LIMIT 5`);

//         // if (menuItems.length < 2) {
//         //     console.log('Need at least 2 menu items to seed orders');
//         //     return;
//         // }

//         // console.log(`Found ${menuItems.length} menu items`);

//         // // Delete existing orders for this user
//         // await queryRunner.query(`DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id = $1)`, [this.USER_ID]);
//         // await queryRunner.query(`DELETE FROM orders WHERE user_id = $1`, [this.USER_ID]);
//         // console.log('Deleted existing orders for user');

//         // // ==============================================================
//         // // ORDER 1: PREPARING (Active Order)
//         // // ==============================================================
//         // const order1Id = 'a1111111-1111-1111-1111-111111111111';
//         // const order1Total = Number(menuItems[0].price) + Number(menuItems[1].price) * 2;

//         // await queryRunner.query(`
//         //     INSERT INTO orders (id, table_id, user_id, status, total_amount, notes, guest_count, order_number, created_at, updated_at)
//         //     VALUES ($1, 'TABLE_12', $2, 'preparing', $3, 'Không hành', 2, '2938', NOW() - INTERVAL '30 minutes', NOW())
//         // `, [order1Id, this.USER_ID, order1Total]);

//         // await queryRunner.query(`
//         //     INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, notes, modifiers)
//         //     VALUES ($1, $2, $3, 1, $4, 'cooking', 'Chín vừa', '[]')
//         // `, ['b1111111-1111-1111-1111-111111111111', order1Id, menuItems[0].id, menuItems[0].price]);

//         // await queryRunner.query(`
//         //     INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, notes, modifiers)
//         //     VALUES ($1, $2, $3, 2, $4, 'queued', NULL, '[]')
//         // `, ['b2222222-2222-2222-2222-222222222222', order1Id, menuItems[1].id, menuItems[1].price]);

//         // console.log(`Created Order #2938 (PREPARING) - ${menuItems[0].name}, ${menuItems[1].name}`);

//         // // ==============================================================
//         // // ORDER 2: COMPLETED
//         // // ==============================================================
//         // const order2Id = 'a2222222-2222-2222-2222-222222222222';
//         // const item3 = menuItems[2] || menuItems[0];
//         // const item4 = menuItems[3] || menuItems[1];
//         // const order2Total = Number(item3.price) + Number(item4.price) * 2;

//         // await queryRunner.query(`
//         //     INSERT INTO orders (id, table_id, user_id, status, total_amount, notes, guest_count, order_number, created_at, updated_at)
//         //     VALUES ($1, 'TABLE_12', $2, 'completed', $3, NULL, 1, '2045', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days')
//         // `, [order2Id, this.USER_ID, order2Total]);

//         // await queryRunner.query(`
//         //     INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, notes, modifiers)
//         //     VALUES ($1, $2, $3, 1, $4, 'served', NULL, '[]')
//         // `, ['b3333333-3333-3333-3333-333333333333', order2Id, item3.id, item3.price]);

//         // await queryRunner.query(`
//         //     INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, notes, modifiers)
//         //     VALUES ($1, $2, $3, 2, $4, 'served', NULL, '[]')
//         // `, ['b4444444-4444-4444-4444-444444444444', order2Id, item4.id, item4.price]);

//         // console.log(`Created Order #2045 (COMPLETED)`);

//         // // ==============================================================
//         // // ORDER 3: CANCELLED
//         // // ==============================================================
//         // const order3Id = 'a3333333-3333-3333-3333-333333333333';
//         // const item5 = menuItems[4] || menuItems[0];

//         // await queryRunner.query(`
//         //     INSERT INTO orders (id, table_id, user_id, status, total_amount, notes, guest_count, order_number, created_at, updated_at)
//         //     VALUES ($1, 'TABLE_12', $2, 'cancelled', $3, 'Khách đổi ý', 1, '1992', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days')
//         // `, [order3Id, this.USER_ID, Number(item5.price)]);

//         // await queryRunner.query(`
//         //     INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, notes, modifiers)
//         //     VALUES ($1, $2, $3, 1, $4, 'queued', NULL, '[]')
//         // `, ['b5555555-5555-5555-5555-555555555555', order3Id, item5.id, item5.price]);

//         // console.log(`Created Order #1992 (CANCELLED)`);

//         // console.log('\n✅ Seed completed! Created 3 sample orders for user:', this.USER_ID);
//     }

//     public async down(queryRunner: QueryRunner): Promise<void> {
//         // // Remove the seeded orders
//         // await queryRunner.query(`DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id = $1)`, [this.USER_ID]);
//         // await queryRunner.query(`DELETE FROM orders WHERE user_id = $1`, [this.USER_ID]);
//         // console.log('Removed seeded orders for user:', this.USER_ID);
//     }

// }
