import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateAvatarColumnToText1768628000000 implements MigrationInterface {
    name = 'UpdateAvatarColumnToText1768628000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Change avatar column from character varying to text to support base64 data
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "avatar" TYPE text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Revert back to character varying
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "avatar" TYPE character varying`);
    }
}
