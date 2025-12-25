import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAdjustmentTypeToModifierOptions1777400000000 implements MigrationInterface {
    name = 'AddAdjustmentTypeToModifierOptions1777400000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add adjustment_type column with default 'fixed'
        await queryRunner.query(`
            ALTER TABLE "modifier_options" 
            ADD COLUMN IF NOT EXISTS "adjustment_type" VARCHAR(20) NOT NULL DEFAULT 'fixed'
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "modifier_options" DROP COLUMN "adjustment_type"
        `);
    }
}
