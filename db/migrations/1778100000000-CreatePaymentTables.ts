import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreatePaymentTables1778100000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create payment_transactions table
    await queryRunner.createTable(
      new Table({
        name: 'payment_transactions',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'order_id',
            type: 'varchar',
          },
          {
            name: 'method',
            type: 'enum',
            enum: ['CASH', 'MOMO', 'BANK_TRANSFER'],
          },
          {
            name: 'amount',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
          {
            name: 'currency',
            type: 'varchar',
            default: "'VND'",
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'EXPIRED'],
            default: "'PENDING'",
          },
          {
            name: 'transaction_id',
            type: 'varchar',
            isUnique: true,
          },
          {
            name: 'payment_url',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'qr_code',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'expires_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'customer_info',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'metadata',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'verified_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'now()',
          },
          {
            name: 'deletedAt',
            type: 'timestamptz',
            isNullable: true,
          },
        ],
      }),
      true,
    );

    // Create indexes for payment_transactions
    await queryRunner.createIndex(
      'payment_transactions',
      new TableIndex({
        name: 'IDX_PAYMENT_TRANSACTIONS_ORDER_ID',
        columnNames: ['order_id'],
      }),
    );

    await queryRunner.createIndex(
      'payment_transactions',
      new TableIndex({
        name: 'IDX_PAYMENT_TRANSACTIONS_TRANSACTION_ID',
        columnNames: ['transaction_id'],
        isUnique: true,
      }),
    );

    // Create payment_logs table
    await queryRunner.createTable(
      new Table({
        name: 'payment_logs',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'payment_id',
            type: 'varchar',
          },
          {
            name: 'action',
            type: 'enum',
            enum: ['INITIATED', 'VERIFIED', 'CALLBACK_RECEIVED', 'CANCELLED', 'EXPIRED', 'FAILED'],
          },
          {
            name: 'previous_status',
            type: 'enum',
            enum: ['PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'EXPIRED'],
            isNullable: true,
          },
          {
            name: 'new_status',
            type: 'enum',
            enum: ['PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'EXPIRED'],
          },
          {
            name: 'data',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'message',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'now()',
          },
          {
            name: 'deletedAt',
            type: 'timestamptz',
            isNullable: true,
          },
        ],
      }),
      true,
    );

    // Create indexes for payment_logs
    await queryRunner.createIndex(
      'payment_logs',
      new TableIndex({
        name: 'IDX_PAYMENT_LOGS_PAYMENT_ID',
        columnNames: ['payment_id'],
      }),
    );

    await queryRunner.createIndex(
      'payment_logs',
      new TableIndex({
        name: 'IDX_PAYMENT_LOGS_CREATED_AT',
        columnNames: ['createdAt'],
      }),
    );

    // Create payment_callbacks table
    await queryRunner.createTable(
      new Table({
        name: 'payment_callbacks',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'payment_id',
            type: 'varchar',
          },
          {
            name: 'method',
            type: 'enum',
            enum: ['CASH', 'MOMO', 'BANK_TRANSFER'],
          },
          {
            name: 'raw_data',
            type: 'jsonb',
          },
          {
            name: 'signature',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'processed',
            type: 'boolean',
            default: false,
          },
          {
            name: 'processed_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'error',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'now()',
          },
          {
            name: 'deletedAt',
            type: 'timestamptz',
            isNullable: true,
          },
        ],
      }),
      true,
    );

    // Create indexes for payment_callbacks
    await queryRunner.createIndex(
      'payment_callbacks',
      new TableIndex({
        name: 'IDX_PAYMENT_CALLBACKS_PAYMENT_ID',
        columnNames: ['payment_id'],
      }),
    );

    await queryRunner.createIndex(
      'payment_callbacks',
      new TableIndex({
        name: 'IDX_PAYMENT_CALLBACKS_PROCESSED',
        columnNames: ['processed'],
      }),
    );

    await queryRunner.createIndex(
      'payment_callbacks',
      new TableIndex({
        name: 'IDX_PAYMENT_CALLBACKS_CREATED_AT',
        columnNames: ['createdAt'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop payment_callbacks table
    await queryRunner.dropIndex('payment_callbacks', 'IDX_PAYMENT_CALLBACKS_CREATED_AT');
    await queryRunner.dropIndex('payment_callbacks', 'IDX_PAYMENT_CALLBACKS_PROCESSED');
    await queryRunner.dropIndex('payment_callbacks', 'IDX_PAYMENT_CALLBACKS_PAYMENT_ID');
    await queryRunner.dropTable('payment_callbacks');

    // Drop payment_logs table
    await queryRunner.dropIndex('payment_logs', 'IDX_PAYMENT_LOGS_CREATED_AT');
    await queryRunner.dropIndex('payment_logs', 'IDX_PAYMENT_LOGS_PAYMENT_ID');
    await queryRunner.dropTable('payment_logs');

    // Drop payment_transactions table
    await queryRunner.dropIndex('payment_transactions', 'IDX_PAYMENT_TRANSACTIONS_TRANSACTION_ID');
    await queryRunner.dropIndex('payment_transactions', 'IDX_PAYMENT_TRANSACTIONS_ORDER_ID');
    await queryRunner.dropTable('payment_transactions');
  }
}
