import { MigrationInterface, QueryRunner, TableColumn, TableIndex } from 'typeorm';

export class AddUserIdToPaymentTransaction1778600000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add user_id column
    await queryRunner.addColumn(
      'payment_transactions',
      new TableColumn({
        name: 'user_id',
        type: 'uuid',
        isNullable: true,
      }),
    );

    // Create index for efficient user transaction queries
    await queryRunner.createIndex(
      'payment_transactions',
      new TableIndex({
        name: 'IDX_PAYMENT_TRANSACTIONS_USER_ID',
        columnNames: ['user_id'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex('payment_transactions', 'IDX_PAYMENT_TRANSACTIONS_USER_ID');
    await queryRunner.dropColumn('payment_transactions', 'user_id');
  }
}
