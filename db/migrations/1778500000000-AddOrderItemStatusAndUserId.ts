import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderItemStatusAndUserId1778500000000 implements MigrationInterface {
  name = 'AddOrderItemStatusAndUserId1778500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum type for order item status
    await queryRunner.query(`
      CREATE TYPE "public"."order_items_status_enum" AS ENUM('queued', 'cooking', 'ready', 'served')
    `);

    // Add status column to order_items
    await queryRunner.query(`
      ALTER TABLE "order_items" ADD "status" "public"."order_items_status_enum" NOT NULL DEFAULT 'queued'
    `);

    // Add user_id column to orders
    await queryRunner.query(`
      ALTER TABLE "orders" ADD "user_id" uuid
    `);

    // Add order_number column to orders
    await queryRunner.query(`
      ALTER TABLE "orders" ADD "order_number" character varying
    `);

    // Add foreign key constraint for user_id
    await queryRunner.query(`
      ALTER TABLE "orders" ADD CONSTRAINT "FK_orders_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key
    await queryRunner.query(`ALTER TABLE "orders" DROP CONSTRAINT "FK_orders_user"`);

    // Drop columns
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "order_number"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "user_id"`);
    await queryRunner.query(`ALTER TABLE "order_items" DROP COLUMN "status"`);

    // Drop enum type
    await queryRunner.query(`DROP TYPE "public"."order_items_status_enum"`);
  }
}
