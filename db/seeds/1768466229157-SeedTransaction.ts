// import { MigrationInterface, QueryRunner } from "typeorm";
// import * as crypto from "crypto";

// export class SeedTransaction1768466229157 implements MigrationInterface {
//     private readonly USER_ID = '7d91d683-c0fd-47b7-83a7-1c7875b65f1b';

//     private generateTransactionId(): string {
//         return `TXN${Date.now()}${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
//     }

//     public async up(queryRunner: QueryRunner): Promise<void> {
//         // console.log('Seeding payment transactions for user:', this.USER_ID);

//         // // Delete existing transactions for this user
//         // await queryRunner.query(`DELETE FROM payment_transactions WHERE user_id = $1`, [this.USER_ID]);
//         // console.log('Deleted existing transactions for user');

//         // // Sample transactions matching the UI design
//         // const transactions = [
//         //     // THÁNG 10, 2023 (matching UI design)
//         //     {
//         //         orderId: 'ORDER_OCT_001',
//         //         method: 'BANK_TRANSFER',
//         //         amount: 350000,
//         //         status: 'SUCCESS',
//         //         description: 'Thanh toán đơn hàng',
//         //         createdAt: new Date('2023-10-24T19:30:00'),
//         //         metadata: { cardLast4: '4242' },
//         //     },
//         //     // THÁNG 9, 2023
//         //     {
//         //         orderId: 'ORDER_SEP_001',
//         //         method: 'BANK_TRANSFER',
//         //         amount: 420000,
//         //         status: 'FAILED',
//         //         description: 'Thanh toán đơn hàng',
//         //         createdAt: new Date('2023-09-28T20:45:00'),
//         //         metadata: {},
//         //     },
//         //     {
//         //         orderId: 'ORDER_SEP_002',
//         //         method: 'CASH',
//         //         amount: 155000,
//         //         status: 'SUCCESS',
//         //         description: 'Thanh toán tiền mặt',
//         //         createdAt: new Date('2023-09-15T12:30:00'),
//         //         metadata: {},
//         //     },
//         //     // Additional recent transactions
//         //     {
//         //         orderId: 'ORDER_JAN_001',
//         //         method: 'MOMO',
//         //         amount: 285000,
//         //         status: 'SUCCESS',
//         //         description: 'Thanh toán đơn hàng #2938',
//         //         createdAt: new Date('2026-01-10T19:30:00'),
//         //         metadata: {},
//         //     },
//         //     {
//         //         orderId: 'ORDER_JAN_002',
//         //         method: 'BANK_TRANSFER',
//         //         amount: 520000,
//         //         status: 'PENDING',
//         //         description: 'Thanh toán đơn hàng #2940',
//         //         createdAt: new Date('2026-01-08T14:15:00'),
//         //         metadata: {},
//         //     },
//         // ];

//         // // Insert transactions
//         // for (const tx of transactions) {
//         //     const transactionId = this.generateTransactionId();
//         //     await queryRunner.query(
//         //         `INSERT INTO payment_transactions
//         //          (id, user_id, order_id, method, amount, currency, status, transaction_id, description, customer_info, metadata, "createdAt", "updatedAt")
//         //          VALUES (uuid_generate_v4(), $1, $2, $3, $4, 'VND', $5, $6, $7, $8, $9, $10, $10)`,
//         //         [
//         //             this.USER_ID,
//         //             tx.orderId,
//         //             tx.method,
//         //             tx.amount,
//         //             tx.status,
//         //             transactionId,
//         //             tx.description,
//         //             JSON.stringify({}),
//         //             JSON.stringify(tx.metadata),
//         //             tx.createdAt,
//         //         ]
//         //     );
//         //     console.log(`Created: ${tx.description} (${tx.status}) - ${tx.amount.toLocaleString('vi-VN')}đ`);
//         // }

//         // console.log(`\n✅ Seed completed! Created ${transactions.length} sample transactions for user: ${this.USER_ID}`);
//     }

//     public async down(queryRunner: QueryRunner): Promise<void> {
//         // // Remove the seeded transactions
//         // await queryRunner.query(`DELETE FROM payment_transactions WHERE user_id = $1`, [this.USER_ID]);
//         // console.log('Removed seeded transactions for user:', this.USER_ID);
//     }

// }
