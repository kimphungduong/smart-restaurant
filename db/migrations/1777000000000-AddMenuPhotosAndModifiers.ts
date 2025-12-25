import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMenuPhotosAndModifiers1777000000000 implements MigrationInterface {
    name = 'AddMenuPhotosAndModifiers1777000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add image_url to menu_categories
        await queryRunner.query(`
            ALTER TABLE "menu_categories" 
            ADD COLUMN IF NOT EXISTS "image_url" TEXT
        `);

        // Create menu_item_photos table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "menu_item_photos" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "menu_item_id" uuid NOT NULL,
                "url" TEXT NOT NULL,
                "is_primary" BOOLEAN NOT NULL DEFAULT false,
                "display_order" INTEGER NOT NULL DEFAULT 0,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_menu_item_photos" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "idx_menu_item_photos_item" ON "menu_item_photos" ("menu_item_id")
        `);

        await queryRunner.query(`
            DO $$ BEGIN
                ALTER TABLE "menu_item_photos" 
                ADD CONSTRAINT "FK_menu_item_photos_item" 
                FOREIGN KEY ("menu_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE;
            EXCEPTION WHEN duplicate_object THEN null;
            END $$;
        `);

        // Create modifier_groups table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "modifier_groups" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" VARCHAR(80) NOT NULL,
                "selection_type" VARCHAR(20) NOT NULL DEFAULT 'single',
                "is_required" BOOLEAN NOT NULL DEFAULT false,
                "min_selections" INTEGER NOT NULL DEFAULT 0,
                "max_selections" INTEGER,
                "display_order" INTEGER NOT NULL DEFAULT 0,
                "status" VARCHAR(20) NOT NULL DEFAULT 'active',
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_modifier_groups" PRIMARY KEY ("id"),
                CONSTRAINT "CHK_modifier_groups_selection_type" CHECK (selection_type IN ('single', 'multiple')),
                CONSTRAINT "CHK_modifier_groups_status" CHECK (status IN ('active', 'inactive'))
            )
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "idx_modifier_groups_status" ON "modifier_groups" ("status")
        `);

        // Create modifier_options table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "modifier_options" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "group_id" uuid NOT NULL,
                "name" VARCHAR(80) NOT NULL,
                "price_adjustment" DECIMAL(12,2) NOT NULL DEFAULT 0,
                "display_order" INTEGER NOT NULL DEFAULT 0,
                "status" VARCHAR(20) NOT NULL DEFAULT 'active',
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_modifier_options" PRIMARY KEY ("id"),
                CONSTRAINT "CHK_modifier_options_price" CHECK (price_adjustment >= 0),
                CONSTRAINT "CHK_modifier_options_status" CHECK (status IN ('active', 'inactive'))
            )
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "idx_modifier_options_group" ON "modifier_options" ("group_id")
        `);

        await queryRunner.query(`
            DO $$ BEGIN
                ALTER TABLE "modifier_options" 
                ADD CONSTRAINT "FK_modifier_options_group" 
                FOREIGN KEY ("group_id") REFERENCES "modifier_groups"("id") ON DELETE CASCADE;
            EXCEPTION WHEN duplicate_object THEN null;
            END $$;
        `);

        // Create menu_item_modifier_groups junction table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "menu_item_modifier_groups" (
                "menu_item_id" uuid NOT NULL,
                "group_id" uuid NOT NULL,
                CONSTRAINT "PK_menu_item_modifier_groups" PRIMARY KEY ("menu_item_id", "group_id")
            )
        `);

        await queryRunner.query(`
            DO $$ BEGIN
                ALTER TABLE "menu_item_modifier_groups" 
                ADD CONSTRAINT "FK_menu_item_modifier_groups_item" 
                FOREIGN KEY ("menu_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE;
            EXCEPTION WHEN duplicate_object THEN null;
            END $$;
        `);

        await queryRunner.query(`
            DO $$ BEGIN
                ALTER TABLE "menu_item_modifier_groups" 
                ADD CONSTRAINT "FK_menu_item_modifier_groups_group" 
                FOREIGN KEY ("group_id") REFERENCES "modifier_groups"("id") ON DELETE CASCADE;
            EXCEPTION WHEN duplicate_object THEN null;
            END $$;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop junction table
        await queryRunner.query(`ALTER TABLE "menu_item_modifier_groups" DROP CONSTRAINT "FK_menu_item_modifier_groups_group"`);
        await queryRunner.query(`ALTER TABLE "menu_item_modifier_groups" DROP CONSTRAINT "FK_menu_item_modifier_groups_item"`);
        await queryRunner.query(`DROP TABLE "menu_item_modifier_groups"`);

        // Drop modifier_options
        await queryRunner.query(`ALTER TABLE "modifier_options" DROP CONSTRAINT "FK_modifier_options_group"`);
        await queryRunner.query(`DROP INDEX "idx_modifier_options_group"`);
        await queryRunner.query(`DROP TABLE "modifier_options"`);

        // Drop modifier_groups
        await queryRunner.query(`DROP INDEX "idx_modifier_groups_status"`);
        await queryRunner.query(`DROP TABLE "modifier_groups"`);

        // Drop menu_item_photos
        await queryRunner.query(`ALTER TABLE "menu_item_photos" DROP CONSTRAINT "FK_menu_item_photos_item"`);
        await queryRunner.query(`DROP INDEX "idx_menu_item_photos_item"`);
        await queryRunner.query(`DROP TABLE "menu_item_photos"`);

        // Drop image_url from menu_categories
        await queryRunner.query(`ALTER TABLE "menu_categories" DROP COLUMN "image_url"`);
    }
}
