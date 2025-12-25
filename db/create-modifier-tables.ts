import * as config from 'config';
import { Client } from 'pg';

async function createModifierTables() {
  const client = new Client({
    host: config.get('database.host') as string,
    port: config.get('database.port') as number,
    user: config.get('database.username') as string,
    password: config.get('database.password') as string,
    database: config.get('database.dbName') as string,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Create modifier_groups table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "modifier_groups" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" VARCHAR(80) NOT NULL,
        "selection_type" VARCHAR(20) NOT NULL DEFAULT 'single',
        "is_required" BOOLEAN NOT NULL DEFAULT false,
        "min_selections" INTEGER NOT NULL DEFAULT 0,
        "max_selections" INTEGER,
        "display_order" INTEGER NOT NULL DEFAULT 0,
        "status" VARCHAR(20) NOT NULL DEFAULT 'active',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_modifier_groups" PRIMARY KEY ("id")
      )
    `);
    console.log('✅ Created modifier_groups table');

    // Create modifier_options table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "modifier_options" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "group_id" uuid NOT NULL,
        "name" VARCHAR(80) NOT NULL,
        "price_adjustment" DECIMAL(12,2) NOT NULL DEFAULT 0,
        "display_order" INTEGER NOT NULL DEFAULT 0,
        "status" VARCHAR(20) NOT NULL DEFAULT 'active',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_modifier_options" PRIMARY KEY ("id"),
        CONSTRAINT "FK_modifier_options_group" FOREIGN KEY ("group_id") REFERENCES "modifier_groups"("id") ON DELETE CASCADE
      )
    `);
    console.log('✅ Created modifier_options table');

    // Create menu_item_modifier_groups junction table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "menu_item_modifier_groups" (
        "menu_item_id" uuid NOT NULL,
        "group_id" uuid NOT NULL,
        CONSTRAINT "PK_menu_item_modifier_groups" PRIMARY KEY ("menu_item_id", "group_id")
      )
    `);
    console.log('✅ Created menu_item_modifier_groups table');

    console.log('\n🎉 All modifier tables created successfully!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.end();
  }
}

createModifierTables();
