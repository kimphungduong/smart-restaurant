import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateFcmTokensTable1779100000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'fcm_tokens',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'user_id',
            type: 'uuid',
          },
          {
            name: 'fcm_token',
            type: 'text',
          },
          {
            name: 'device_id',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'platform',
            type: 'enum',
            enum: ['android', 'ios', 'web'],
            default: "'web'",
          },
          {
            name: 'device_name',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'is_active',
            type: 'boolean',
            default: true,
          },
          {
            name: 'last_used_at',
            type: 'timestamptz',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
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

    // Create index on user_id
    await queryRunner.createIndex(
      'fcm_tokens',
      new TableIndex({
        name: 'IDX_fcm_tokens_user_id',
        columnNames: ['user_id'],
      }),
    );

    // Create unique index on user_id + device_id
    await queryRunner.createIndex(
      'fcm_tokens',
      new TableIndex({
        name: 'IDX_fcm_tokens_user_id_device_id',
        columnNames: ['user_id', 'device_id'],
        isUnique: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('fcm_tokens');
  }
}
