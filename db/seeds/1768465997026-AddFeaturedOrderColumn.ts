import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFeaturedOrderColumn1768465997026 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
      // Add featured_order column to menu_items table
      await queryRunner.query(`
        ALTER TABLE menu_items
        ADD COLUMN IF NOT EXISTS featured_order INT DEFAULT NULL
      `);

      console.log('✅ Added featured_order column to menu_items table');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`
        ALTER TABLE menu_items
        DROP COLUMN IF EXISTS featured_order
      `);
    }

}
