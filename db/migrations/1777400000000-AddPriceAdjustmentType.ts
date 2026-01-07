import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPriceAdjustmentType1777400000000 implements MigrationInterface {
    name = 'AddPriceAdjustmentType1777400000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add price_adjustment_type column to modifier_options
        await queryRunner.query(`
            ALTER TABLE "modifier_options" 
            ADD COLUMN IF NOT EXISTS "price_adjustment_type" VARCHAR(20) DEFAULT 'fixed'
        `);

        // Add check constraint for valid values
        await queryRunner.query(`
            DO $$ BEGIN
                ALTER TABLE "modifier_options" 
                ADD CONSTRAINT "CHK_modifier_options_adjustment_type" 
                CHECK (price_adjustment_type IN ('fixed', 'percentage'));
            EXCEPTION
                WHEN duplicate_object THEN NULL;
            END $$;
        `);

        console.log('✅ Added price_adjustment_type column to modifier_options');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "modifier_options" DROP CONSTRAINT IF EXISTS "CHK_modifier_options_adjustment_type"`);
        await queryRunner.query(`ALTER TABLE "modifier_options" DROP COLUMN IF EXISTS "price_adjustment_type"`);
        console.log('Removed price_adjustment_type column from modifier_options');
    }
}
