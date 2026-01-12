import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixOrderTableIdType1778100000000 implements MigrationInterface {
  name = 'FixOrderTableIdType1778100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Change table_id from character varying to uuid
    await queryRunner.query(`
      ALTER TABLE "orders" 
      ALTER COLUMN "table_id" TYPE uuid USING "table_id"::uuid
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert to character varying
    await queryRunner.query(`
      ALTER TABLE "orders" 
      ALTER COLUMN "table_id" TYPE character varying USING "table_id"::character varying
    `);
  }
}
