import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateMenuTables1776514198000 implements MigrationInterface {
    name = 'CreateMenuTables1776514198000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create menu_categories table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "menu_categories" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying(50) NOT NULL,
                "description" text,
                "display_order" integer NOT NULL DEFAULT 0,
                "status" character varying(20) NOT NULL DEFAULT 'active',
                "is_deleted" boolean NOT NULL DEFAULT false,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_menu_categories" PRIMARY KEY ("id")
            )
        `);

        // Create index for status (IF NOT EXISTS)
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_menu_categories_status" ON "menu_categories" ("status")`);

        // Create menu_items table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "menu_items" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "category_id" uuid NOT NULL,
                "name" character varying(80) NOT NULL,
                "description" text,
                "price" decimal(12,2) NOT NULL,
                "prep_time_minutes" integer DEFAULT 0,
                "status" character varying(20) NOT NULL DEFAULT 'available',
                "is_chef_recommended" boolean NOT NULL DEFAULT false,
                "is_deleted" boolean NOT NULL DEFAULT false,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_menu_items" PRIMARY KEY ("id"),
                CONSTRAINT "CHK_menu_items_price" CHECK (price > 0),
                CONSTRAINT "CHK_menu_items_prep_time" CHECK (prep_time_minutes >= 0 AND prep_time_minutes <= 240),
                CONSTRAINT "CHK_menu_items_status" CHECK (status IN ('available', 'unavailable', 'sold_out'))
            )
        `);

        // Create indexes
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_menu_items_category" ON "menu_items" ("category_id")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_menu_items_status" ON "menu_items" ("status")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_menu_items_is_deleted" ON "menu_items" ("is_deleted")`);

        // Add foreign key constraint (only if not exists)
        await queryRunner.query(`
            DO $$ BEGIN
                ALTER TABLE "menu_items" 
                ADD CONSTRAINT "FK_menu_items_category" 
                FOREIGN KEY ("category_id") REFERENCES "menu_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
            EXCEPTION WHEN duplicate_object THEN null;
            END $$;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "menu_items" DROP CONSTRAINT "FK_menu_items_category"`);
        await queryRunner.query(`DROP INDEX "idx_menu_items_is_deleted"`);
        await queryRunner.query(`DROP INDEX "idx_menu_items_status"`);
        await queryRunner.query(`DROP INDEX "idx_menu_items_category"`);
        await queryRunner.query(`DROP TABLE "menu_items"`);
        await queryRunner.query(`DROP INDEX "idx_menu_categories_status"`);
        await queryRunner.query(`DROP TABLE "menu_categories"`);
    }
}
