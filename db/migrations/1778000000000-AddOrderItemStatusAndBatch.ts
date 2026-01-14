import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderItemStatusAndBatch1778000000000 implements MigrationInterface {
  name = 'AddOrderItemStatusAndBatch1778000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum type for order item status
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."order_items_status_enum" AS ENUM('pending', 'accepted', 'preparing', 'ready', 'served', 'cancelled');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Add status column with default 'accepted' for existing items (they were already in orders)
    await queryRunner.query(`
      ALTER TABLE "order_items" 
      ADD COLUMN IF NOT EXISTS "status" "public"."order_items_status_enum" NOT NULL DEFAULT 'accepted'
    `);

    // Add batch_id column
    await queryRunner.query(`
      ALTER TABLE "order_items" 
      ADD COLUMN IF NOT EXISTS "batch_id" uuid
    `);

    // Add created_at column
    await queryRunner.query(`
      ALTER TABLE "order_items" 
      ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
    `);

    // Update default for new items to 'pending'
    await queryRunner.query(`
      ALTER TABLE "order_items" 
      ALTER COLUMN "status" SET DEFAULT 'pending'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "order_items" DROP COLUMN IF EXISTS "created_at"`);
    await queryRunner.query(`ALTER TABLE "order_items" DROP COLUMN IF EXISTS "batch_id"`);
    await queryRunner.query(`ALTER TABLE "order_items" DROP COLUMN IF EXISTS "status"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."order_items_status_enum"`);
  }
}
