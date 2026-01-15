import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEmailVerification1779300000000 implements MigrationInterface {
    name = 'AddEmailVerification1779300000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add email verification columns to users table
        await queryRunner.query(`
            ALTER TABLE "users"
            ADD COLUMN IF NOT EXISTS "email_verified" boolean NOT NULL DEFAULT false,
            ADD COLUMN IF NOT EXISTS "email_verification_otp" character varying(6),
            ADD COLUMN IF NOT EXISTS "email_verification_otp_expires_at" TIMESTAMP
        `);

        // Create index on verification OTP for faster lookups
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "idx_users_email_verification_otp"
            ON "users" ("email_verification_otp")
        `);

        // Set existing users as verified (backward compatibility)
        await queryRunner.query(`
            UPDATE "users"
            SET "email_verified" = true
            WHERE "email_verification_otp" IS NULL
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop index
        await queryRunner.query(`
            DROP INDEX IF EXISTS "idx_users_email_verification_otp"
        `);

        // Drop columns
        await queryRunner.query(`
            ALTER TABLE "users"
            DROP COLUMN IF EXISTS "email_verification_otp_expires_at",
            DROP COLUMN IF EXISTS "email_verification_otp",
            DROP COLUMN IF EXISTS "email_verified"
        `);
    }
}
