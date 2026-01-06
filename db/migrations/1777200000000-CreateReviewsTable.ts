import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateReviewsTable1777200000000 implements MigrationInterface {
  name = 'CreateReviewsTable1777200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "reviews" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "order_id" uuid NOT NULL,
        "menu_item_id" uuid NOT NULL,
        "rating" integer NOT NULL,
        "comment" text,
        "tags" jsonb DEFAULT '[]',
        "images" jsonb DEFAULT '[]',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_reviews" PRIMARY KEY ("id"),
        CONSTRAINT "FK_reviews_order" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT "FK_reviews_menu_item" FOREIGN KEY ("menu_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);

    // Create indexes for faster lookups
    await queryRunner.query(`CREATE INDEX "IDX_reviews_order_id" ON "reviews" ("order_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_reviews_menu_item_id" ON "reviews" ("menu_item_id")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_reviews_menu_item_id"`);
    await queryRunner.query(`DROP INDEX "IDX_reviews_order_id"`);
    await queryRunner.query(`DROP TABLE "reviews"`);
  }
}
