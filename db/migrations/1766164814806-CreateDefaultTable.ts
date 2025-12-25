import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateDefaultTable1766164814806 implements MigrationInterface {
    name = 'CreateDefaultTable1766164814806'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Tables - use IF NOT EXISTS
        await queryRunner.query(`CREATE TABLE IF NOT EXISTS "tables" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "table_number" character varying(50) NOT NULL, "capacity" integer NOT NULL, "location" character varying(100), "description" text, "status" character varying(20) NOT NULL DEFAULT 'active', "qr_token" character varying(500), "qr_token_created_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_334ee7fca06f1fe624c1ebfd34f" UNIQUE ("table_number"), CONSTRAINT "PK_7cf2aca7af9550742f855d4eb69" PRIMARY KEY ("id"))`);
        
        // Enums - check if exists before creating
        await queryRunner.query(`DO $$ BEGIN CREATE TYPE "public"."users_role_enum" AS ENUM('SUPER_ADMIN', 'ADMIN', 'BASIC'); EXCEPTION WHEN duplicate_object THEN null; END $$;`);
        await queryRunner.query(`DO $$ BEGIN CREATE TYPE "public"."users_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING'); EXCEPTION WHEN duplicate_object THEN null; END $$;`);
        
        await queryRunner.query(`CREATE TABLE IF NOT EXISTS "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "username" character varying NOT NULL, "email" character varying NOT NULL, "fullName" character varying NOT NULL, "password" character varying, "role" "public"."users_role_enum" NOT NULL DEFAULT 'BASIC', "status" "public"."users_status_enum" NOT NULL DEFAULT 'ACTIVE', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username"), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        
        await queryRunner.query(`DO $$ BEGIN CREATE TYPE "public"."refresh_tokens_tokenrole_enum" AS ENUM('SUPER_ADMIN', 'ADMIN', 'GUEST'); EXCEPTION WHEN duplicate_object THEN null; END $$;`);
        await queryRunner.query(`CREATE TABLE IF NOT EXISTS "refresh_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "tokenRole" "public"."refresh_tokens_tokenrole_enum" NOT NULL, "expiresAt" TIMESTAMP NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "userAgent" character varying, "ipAddress" character varying, CONSTRAINT "PK_7d8bee0204106019488c4c50ffa" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "refresh_tokens"`);
        await queryRunner.query(`DROP TYPE "public"."refresh_tokens_tokenrole_enum"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
        await queryRunner.query(`DROP TABLE "tables"`);
    }

}
