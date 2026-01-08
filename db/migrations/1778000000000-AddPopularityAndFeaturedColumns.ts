import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPopularityAndFeaturedColumns1778000000000 implements MigrationInterface {
    name = 'AddPopularityAndFeaturedColumns1778000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add popularity_score column
        await queryRunner.query(`
            ALTER TABLE "menu_items" 
            ADD COLUMN IF NOT EXISTS "popularity_score" integer NOT NULL DEFAULT 0
        `);

        // Add featured_order column
        await queryRunner.query(`
            ALTER TABLE "menu_items" 
            ADD COLUMN IF NOT EXISTS "featured_order" integer DEFAULT NULL
        `);

        // Add total_quantity_ordered column
        await queryRunner.query(`
            ALTER TABLE "menu_items" 
            ADD COLUMN IF NOT EXISTS "total_quantity_ordered" integer NOT NULL DEFAULT 0
        `);

        // Create index for popularity_score to optimize sorting
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "idx_menu_items_popularity_score" 
            ON "menu_items" ("popularity_score")
        `);

        // Create index for featured_order to optimize featured items query
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "idx_menu_items_featured_order" 
            ON "menu_items" ("featured_order")
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_menu_items_featured_order"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_menu_items_popularity_score"`);
        await queryRunner.query(`ALTER TABLE "menu_items" DROP COLUMN IF EXISTS "total_quantity_ordered"`);
        await queryRunner.query(`ALTER TABLE "menu_items" DROP COLUMN IF EXISTS "featured_order"`);
        await queryRunner.query(`ALTER TABLE "menu_items" DROP COLUMN IF EXISTS "popularity_score"`);
    }
}
