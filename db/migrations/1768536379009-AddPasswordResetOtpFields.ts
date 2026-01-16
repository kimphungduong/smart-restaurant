import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPasswordResetOtpFields1768536379009 implements MigrationInterface {
    name = 'AddPasswordResetOtpFields1768536379009'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "passwordResetOtp" character varying(6)`);
        await queryRunner.query(`ALTER TABLE "users" ADD "passwordResetOtpExpiresAt" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "passwordResetOtpExpiresAt"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "passwordResetOtp"`);
    }

}
