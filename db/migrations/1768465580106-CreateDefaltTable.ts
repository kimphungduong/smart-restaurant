import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateDefaltTable1768465580106 implements MigrationInterface {
    name = 'CreateDefaltTable1768465580106'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "user_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "notification_settings" jsonb, CONSTRAINT "UQ_4ed056b9344e6f7d8d46ec4b302" UNIQUE ("user_id"), CONSTRAINT "PK_00f004f5922a0744d174530d639" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "tables" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "table_number" character varying(50) NOT NULL, "capacity" integer NOT NULL, "location" character varying(100), "description" text, "status" character varying(20) NOT NULL DEFAULT 'available', "qr_token" character varying(500), "qr_token_created_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_334ee7fca06f1fe624c1ebfd34f" UNIQUE ("table_number"), CONSTRAINT "PK_7cf2aca7af9550742f855d4eb69" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "menu_categories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(50) NOT NULL, "description" text, "display_order" integer NOT NULL DEFAULT '0', "status" character varying(20) NOT NULL DEFAULT 'active', "is_deleted" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_124ae987900336f983881cb04e6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "menu_item_photos" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "menu_item_id" uuid NOT NULL, "url" text NOT NULL, "is_primary" boolean NOT NULL DEFAULT false, "display_order" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_20a22e64ec6a768f240d3466291" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "modifier_options" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "group_id" uuid NOT NULL, "name" character varying(80) NOT NULL, "price_adjustment" numeric(12,2) NOT NULL DEFAULT '0', "price_adjustment_type" character varying(20) NOT NULL DEFAULT 'fixed', "display_order" integer NOT NULL DEFAULT '0', "status" character varying(20) NOT NULL DEFAULT 'active', "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_55e07bad7529e62c4d0f2b5fdc8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "modifier_groups" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(80) NOT NULL, "selection_type" character varying(20) NOT NULL DEFAULT 'single', "is_required" boolean NOT NULL DEFAULT false, "min_selections" integer NOT NULL DEFAULT '0', "max_selections" integer, "display_order" integer NOT NULL DEFAULT '0', "status" character varying(20) NOT NULL DEFAULT 'active', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_b3cea1c985339de5ea73d77101d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "menu_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "category_id" uuid NOT NULL, "name" character varying(80) NOT NULL, "description" text, "image_url" text, "price" numeric(12,2) NOT NULL, "prep_time_minutes" integer DEFAULT '0', "status" character varying(20) NOT NULL DEFAULT 'available', "is_chef_recommended" boolean NOT NULL DEFAULT false, "is_deleted" boolean NOT NULL DEFAULT false, "popularity_score" integer NOT NULL DEFAULT '0', "featured_order" integer, "total_quantity_ordered" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_57e6188f929e5dc6919168620c8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "order_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "order_id" uuid NOT NULL, "menu_item_id" uuid NOT NULL, "quantity" integer NOT NULL DEFAULT '1', "price" numeric(12,2) NOT NULL, "status" "public"."order_items_status_enum" NOT NULL DEFAULT 'queued', "modifiers" jsonb DEFAULT '[]', "notes" text, "batch_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_005269d8574e6fac0493715c308" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "username" character varying NOT NULL, "email" character varying NOT NULL, "fullName" character varying NOT NULL, "phone" character varying, "avatar" character varying, "password" character varying, "role" "public"."users_role_enum" NOT NULL DEFAULT 'BASIC', "status" "public"."users_status_enum" NOT NULL DEFAULT 'ACTIVE', "preferences" json, "emailVerified" boolean NOT NULL DEFAULT false, "emailVerificationOtp" character varying(6), "emailVerificationOtpExpiresAt" TIMESTAMP, CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username"), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."orders_status_enum" AS ENUM('pending', 'accepted', 'preparing', 'ready', 'served', 'completed', 'cancelled')`);
        await queryRunner.query(`CREATE TABLE "orders" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "table_id" uuid, "user_id" uuid, "status" "public"."orders_status_enum" NOT NULL DEFAULT 'pending', "total_amount" numeric(12,2) NOT NULL DEFAULT '0', "notes" text, "guest_count" integer NOT NULL DEFAULT '1', "order_number" character varying, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_710e2d4957aa5878dfe94e4ac2f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "reviews" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "order_id" uuid NOT NULL, "menu_item_id" uuid NOT NULL, "rating" integer NOT NULL, "comment" text, "tags" jsonb DEFAULT '[]', "images" jsonb DEFAULT '[]', "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_231ae565c273ee700b283f15c1d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "oauth_temp_codes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying NOT NULL, "userId" character varying NOT NULL, "expiresAt" TIMESTAMP NOT NULL, "used" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_69922f0db254fe5f20da0753387" UNIQUE ("code"), CONSTRAINT "PK_28c9da0859f148bc94dee8a3b39" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "refresh_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "tokenRole" "public"."refresh_tokens_tokenrole_enum" NOT NULL, "expiresAt" TIMESTAMP NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_7d8bee0204106019488c4c50ffa" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "payment_transactions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "user_id" uuid, "order_id" character varying NOT NULL, "method" "public"."payment_transactions_method_enum" NOT NULL, "amount" numeric(10,2) NOT NULL, "currency" character varying NOT NULL DEFAULT 'VND', "status" "public"."payment_transactions_status_enum" NOT NULL DEFAULT 'PENDING', "transaction_id" character varying NOT NULL, "payment_url" character varying, "qr_code" text, "expires_at" TIMESTAMP, "description" text, "customer_info" json, "metadata" json, "verified_at" TIMESTAMP, CONSTRAINT "UQ_b3b7ab417ec54003f231dc75b75" UNIQUE ("transaction_id"), CONSTRAINT "PK_d32b3c6b0d2c1d22604cbcc8c49" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_77fab0556decc83a81a5bf8c25" ON "payment_transactions" ("user_id") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_b3b7ab417ec54003f231dc75b7" ON "payment_transactions" ("transaction_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_0f581511ac19ecb02dab437cd4" ON "payment_transactions" ("order_id") `);
        await queryRunner.query(`CREATE TABLE "payment_logs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "payment_id" character varying NOT NULL, "action" "public"."payment_logs_action_enum" NOT NULL, "previous_status" "public"."payment_logs_previous_status_enum", "new_status" "public"."payment_logs_new_status_enum" NOT NULL, "data" json, "message" text, CONSTRAINT "PK_b5bda25324e539ea41bc09697f6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_cc724eb7675000c56e41ee5332" ON "payment_logs" ("createdAt") `);
        await queryRunner.query(`CREATE INDEX "IDX_6508afaa58d3f3e97c347631c0" ON "payment_logs" ("payment_id") `);
        await queryRunner.query(`CREATE TABLE "payment_callbacks" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "payment_id" character varying NOT NULL, "method" "public"."payment_callbacks_method_enum" NOT NULL, "raw_data" json NOT NULL, "signature" text, "processed" boolean NOT NULL DEFAULT false, "processed_at" TIMESTAMP, "error" text, CONSTRAINT "PK_4b4a6946e3c111a007b8f07236e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_f9d3972e1558a0a0d519bea7a3" ON "payment_callbacks" ("createdAt") `);
        await queryRunner.query(`CREATE INDEX "IDX_d83d9c919ba70985f09c1b351a" ON "payment_callbacks" ("processed") `);
        await queryRunner.query(`CREATE INDEX "IDX_f7fd71aa9638bc8f277f1bab8e" ON "payment_callbacks" ("payment_id") `);
        await queryRunner.query(`CREATE TABLE "fcm_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "fcm_token" text NOT NULL, "device_id" character varying(255) NOT NULL, "platform" "public"."fcm_tokens_platform_enum" NOT NULL DEFAULT 'web', "device_name" character varying(255), "is_active" boolean NOT NULL DEFAULT true, "last_used_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_0802a779d616597e9330bb9a7cc" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_9fd867cabc75028a5625ce7b24" ON "fcm_tokens" ("user_id") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_2aa041048c328b48cb845b1f4f" ON "fcm_tokens" ("user_id", "device_id") `);
        await queryRunner.query(`CREATE TYPE "public"."bills_payment_method_enum" AS ENUM('cash', 'card', 'e-wallet')`);
        await queryRunner.query(`CREATE TYPE "public"."bills_status_enum" AS ENUM('pending', 'paid', 'cancelled')`);
        await queryRunner.query(`CREATE TABLE "bills" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "order_id" uuid NOT NULL, "table_id" character varying, "subtotal" numeric(12,2) NOT NULL, "tax" numeric(12,2) NOT NULL DEFAULT '0', "discount" numeric(12,2) NOT NULL DEFAULT '0', "discount_percentage" numeric(5,2) NOT NULL DEFAULT '0', "total" numeric(12,2) NOT NULL, "payment_method" "public"."bills_payment_method_enum", "status" "public"."bills_status_enum" NOT NULL DEFAULT 'pending', "paid_at" TIMESTAMP, "notes" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_a56215dfcb525755ec832cc80b7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "notifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "type" character varying(100) NOT NULL, "title" character varying(255) NOT NULL, "body" text NOT NULL, "markdown" text, "data" jsonb, "icon" character varying(255), "image" character varying(500), "action_url" character varying(500), "is_read" boolean NOT NULL DEFAULT false, "read_at" TIMESTAMP, "channels" text NOT NULL DEFAULT '', "sent_channels" text NOT NULL DEFAULT '', CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_f8119e95a07eeea356486ed134" ON "notifications" ("user_id", "createdAt") `);
        await queryRunner.query(`CREATE INDEX "IDX_af08fad7c04bb85403970afdc1" ON "notifications" ("user_id", "is_read") `);
        await queryRunner.query(`CREATE TABLE "menu_item_modifier_groups" ("menu_item_id" uuid NOT NULL, "group_id" uuid NOT NULL, CONSTRAINT "PK_64e31f2dd13e66e046b5cf6c2b8" PRIMARY KEY ("menu_item_id", "group_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_29bb87e01c560c1788769b2823" ON "menu_item_modifier_groups" ("menu_item_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_38a5e15c8e2723e03c6adcbd05" ON "menu_item_modifier_groups" ("group_id") `);
        await queryRunner.query(`ALTER TABLE "menu_item_photos" ADD CONSTRAINT "FK_0222de1c00df41fc6070dbfae34" FOREIGN KEY ("menu_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "modifier_options" ADD CONSTRAINT "FK_10032927b8f076496645f5540f3" FOREIGN KEY ("group_id") REFERENCES "modifier_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "menu_items" ADD CONSTRAINT "FK_20cff56c44dd4fe52d5aa2b96f8" FOREIGN KEY ("category_id") REFERENCES "menu_categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order_items" ADD CONSTRAINT "FK_145532db85752b29c57d2b7b1f1" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order_items" ADD CONSTRAINT "FK_e462517174f561ece2916701c0a" FOREIGN KEY ("menu_item_id") REFERENCES "menu_items"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "orders" ADD CONSTRAINT "FK_3d36410e89a795172fa6e0dd968" FOREIGN KEY ("table_id") REFERENCES "tables"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "orders" ADD CONSTRAINT "FK_a922b820eeef29ac1c6800e826a" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reviews" ADD CONSTRAINT "FK_e4b0ed40bdd0f318108612c2851" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reviews" ADD CONSTRAINT "FK_eed96cf95498777ff065f38193d" FOREIGN KEY ("menu_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bills" ADD CONSTRAINT "FK_9b63ae5b3b33ba4eaacf30cbc48" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "menu_item_modifier_groups" ADD CONSTRAINT "FK_29bb87e01c560c1788769b2823a" FOREIGN KEY ("menu_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "menu_item_modifier_groups" ADD CONSTRAINT "FK_38a5e15c8e2723e03c6adcbd05c" FOREIGN KEY ("group_id") REFERENCES "modifier_groups"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "menu_item_modifier_groups" DROP CONSTRAINT "FK_38a5e15c8e2723e03c6adcbd05c"`);
        await queryRunner.query(`ALTER TABLE "menu_item_modifier_groups" DROP CONSTRAINT "FK_29bb87e01c560c1788769b2823a"`);
        await queryRunner.query(`ALTER TABLE "bills" DROP CONSTRAINT "FK_9b63ae5b3b33ba4eaacf30cbc48"`);
        await queryRunner.query(`ALTER TABLE "reviews" DROP CONSTRAINT "FK_eed96cf95498777ff065f38193d"`);
        await queryRunner.query(`ALTER TABLE "reviews" DROP CONSTRAINT "FK_e4b0ed40bdd0f318108612c2851"`);
        await queryRunner.query(`ALTER TABLE "orders" DROP CONSTRAINT "FK_a922b820eeef29ac1c6800e826a"`);
        await queryRunner.query(`ALTER TABLE "orders" DROP CONSTRAINT "FK_3d36410e89a795172fa6e0dd968"`);
        await queryRunner.query(`ALTER TABLE "order_items" DROP CONSTRAINT "FK_e462517174f561ece2916701c0a"`);
        await queryRunner.query(`ALTER TABLE "order_items" DROP CONSTRAINT "FK_145532db85752b29c57d2b7b1f1"`);
        await queryRunner.query(`ALTER TABLE "menu_items" DROP CONSTRAINT "FK_20cff56c44dd4fe52d5aa2b96f8"`);
        await queryRunner.query(`ALTER TABLE "modifier_options" DROP CONSTRAINT "FK_10032927b8f076496645f5540f3"`);
        await queryRunner.query(`ALTER TABLE "menu_item_photos" DROP CONSTRAINT "FK_0222de1c00df41fc6070dbfae34"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_38a5e15c8e2723e03c6adcbd05"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_29bb87e01c560c1788769b2823"`);
        await queryRunner.query(`DROP TABLE "menu_item_modifier_groups"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_af08fad7c04bb85403970afdc1"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f8119e95a07eeea356486ed134"`);
        await queryRunner.query(`DROP TABLE "notifications"`);
        await queryRunner.query(`DROP TABLE "bills"`);
        await queryRunner.query(`DROP TYPE "public"."bills_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."bills_payment_method_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2aa041048c328b48cb845b1f4f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_9fd867cabc75028a5625ce7b24"`);
        await queryRunner.query(`DROP TABLE "fcm_tokens"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f7fd71aa9638bc8f277f1bab8e"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d83d9c919ba70985f09c1b351a"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f9d3972e1558a0a0d519bea7a3"`);
        await queryRunner.query(`DROP TABLE "payment_callbacks"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6508afaa58d3f3e97c347631c0"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_cc724eb7675000c56e41ee5332"`);
        await queryRunner.query(`DROP TABLE "payment_logs"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0f581511ac19ecb02dab437cd4"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b3b7ab417ec54003f231dc75b7"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_77fab0556decc83a81a5bf8c25"`);
        await queryRunner.query(`DROP TABLE "payment_transactions"`);
        await queryRunner.query(`DROP TABLE "refresh_tokens"`);
        await queryRunner.query(`DROP TABLE "oauth_temp_codes"`);
        await queryRunner.query(`DROP TABLE "reviews"`);
        await queryRunner.query(`DROP TABLE "orders"`);
        await queryRunner.query(`DROP TYPE "public"."orders_status_enum"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TABLE "order_items"`);
        await queryRunner.query(`DROP TABLE "menu_items"`);
        await queryRunner.query(`DROP TABLE "modifier_groups"`);
        await queryRunner.query(`DROP TABLE "modifier_options"`);
        await queryRunner.query(`DROP TABLE "menu_item_photos"`);
        await queryRunner.query(`DROP TABLE "menu_categories"`);
        await queryRunner.query(`DROP TABLE "tables"`);
        await queryRunner.query(`DROP TABLE "user_settings"`);
    }

}
