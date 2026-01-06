import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOrderTables1776600000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create orders table
    await queryRunner.query(`
      CREATE TABLE "orders" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "table_id" character varying,
        "status" character varying NOT NULL DEFAULT 'pending',
        "total_amount" numeric(12,2) NOT NULL DEFAULT 0,
        "notes" text,
        "guest_count" integer NOT NULL DEFAULT 1,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_orders" PRIMARY KEY ("id")
      )
    `);

    // Create order_items table
    await queryRunner.query(`
      CREATE TABLE "order_items" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "order_id" uuid NOT NULL,
        "menu_item_id" uuid NOT NULL,
        "quantity" integer NOT NULL DEFAULT 1,
        "price" numeric(12,2) NOT NULL,
        "modifiers" jsonb DEFAULT '[]',
        "notes" text,
        CONSTRAINT "PK_order_items" PRIMARY KEY ("id"),
        CONSTRAINT "FK_order_items_order" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT "FK_order_items_menu_item" FOREIGN KEY ("menu_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);

    // Create indexes
    await queryRunner.query(`
      CREATE INDEX "IDX_order_table_id" ON "orders" ("table_id")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_order_status" ON "orders" ("status")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_order_items_order_id" ON "order_items" ("order_id")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_order_items_menu_item_id" ON "order_items" ("menu_item_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_order_items_menu_item_id"`);
    await queryRunner.query(`DROP INDEX "IDX_order_items_order_id"`);
    await queryRunner.query(`DROP INDEX "IDX_order_status"`);
    await queryRunner.query(`DROP INDEX "IDX_order_table_id"`);
    await queryRunner.query(`DROP TABLE "order_items"`);
    await queryRunner.query(`DROP TABLE "orders"`);
  }
}
