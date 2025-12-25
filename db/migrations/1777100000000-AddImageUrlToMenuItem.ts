import { MigrationInterface, QueryRunner } from "typeorm";

export class AddImageUrlToMenuItem1777100000000 implements MigrationInterface {
    name = 'AddImageUrlToMenuItem1777100000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add image_url column to menu_items table
        await queryRunner.query(`
            ALTER TABLE "menu_items" 
            ADD COLUMN IF NOT EXISTS "image_url" text
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "menu_items" DROP COLUMN IF EXISTS "image_url"`);
    }
}
