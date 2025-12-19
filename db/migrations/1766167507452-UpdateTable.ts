import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateTable1766167507452 implements MigrationInterface {
    name = 'UpdateTable1766167507452'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "refresh_tokens" DROP COLUMN "userAgent"`);
        await queryRunner.query(`ALTER TABLE "refresh_tokens" DROP COLUMN "ipAddress"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TYPE "public"."users_role_enum" RENAME TO "users_role_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('ADMIN', 'BASIC')`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "role" TYPE "public"."users_role_enum" USING "role"::"text"::"public"."users_role_enum"`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'BASIC'`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum_old"`);
        await queryRunner.query(`ALTER TYPE "public"."refresh_tokens_tokenrole_enum" RENAME TO "refresh_tokens_tokenrole_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."refresh_tokens_tokenrole_enum" AS ENUM('ADMIN', 'BASIC')`);
        await queryRunner.query(`ALTER TABLE "refresh_tokens" ALTER COLUMN "tokenRole" TYPE "public"."refresh_tokens_tokenrole_enum" USING "tokenRole"::"text"::"public"."refresh_tokens_tokenrole_enum"`);
        await queryRunner.query(`DROP TYPE "public"."refresh_tokens_tokenrole_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."refresh_tokens_tokenrole_enum_old" AS ENUM('SUPER_ADMIN', 'ADMIN', 'GUEST')`);
        await queryRunner.query(`ALTER TABLE "refresh_tokens" ALTER COLUMN "tokenRole" TYPE "public"."refresh_tokens_tokenrole_enum_old" USING "tokenRole"::"text"::"public"."refresh_tokens_tokenrole_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."refresh_tokens_tokenrole_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."refresh_tokens_tokenrole_enum_old" RENAME TO "refresh_tokens_tokenrole_enum"`);
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum_old" AS ENUM('SUPER_ADMIN', 'ADMIN', 'BASIC')`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "role" TYPE "public"."users_role_enum_old" USING "role"::"text"::"public"."users_role_enum_old"`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'BASIC'`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."users_role_enum_old" RENAME TO "users_role_enum"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "deletedAt"`);
        await queryRunner.query(`ALTER TABLE "refresh_tokens" ADD "ipAddress" character varying`);
        await queryRunner.query(`ALTER TABLE "refresh_tokens" ADD "userAgent" character varying`);
    }

}
