import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTotalQuantityOrderedToMenuItems1777500000000 implements MigrationInterface {
    name = 'AddTotalQuantityOrderedToMenuItems1777500000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "menu_items" 
            ADD COLUMN IF NOT EXISTS "total_quantity_ordered" INTEGER NOT NULL DEFAULT 0
        `);

        // Create index for efficient sorting by popularity
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "idx_menu_items_popularity" 
            ON "menu_items" ("total_quantity_ordered" DESC)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_menu_items_popularity"`);
        await queryRunner.query(`ALTER TABLE "menu_items" DROP COLUMN "total_quantity_ordered"`);
    }
}
