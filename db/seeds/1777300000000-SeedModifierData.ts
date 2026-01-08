import { MigrationInterface, QueryRunner } from "typeorm";

export class SeedModifierData1777300000000 implements MigrationInterface {
    name = 'SeedModifierData1777300000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Check if modifier groups already have data
        const existingGroups = await queryRunner.query(`SELECT COUNT(*) as count FROM modifier_groups`);
        
        if (existingGroups[0].count > 0) {
            console.log('Modifier groups already exist. Clearing old data...');
            await queryRunner.query(`DELETE FROM menu_item_modifier_groups`);
            await queryRunner.query(`DELETE FROM modifier_options`);
            await queryRunner.query(`DELETE FROM modifier_groups`);
        }

        console.log('Seeding modifier groups and options...');

        // === 1. Kích cỡ (Size) - Single Select, Required, PERCENTAGE-BASED ===
        const sizeResult = await queryRunner.query(
            `INSERT INTO modifier_groups (name, selection_type, is_required, min_selections, max_selections, display_order, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            ['Kích cỡ', 'single', true, 1, 1, 1, 'active']
        );
        const sizeGroupId = sizeResult[0].id;

        await queryRunner.query(
            `INSERT INTO modifier_options (group_id, name, price_adjustment, price_adjustment_type, display_order, status) VALUES 
             ($1, 'Size S (Nhỏ)', 0, 'percentage', 1, 'active'),
             ($1, 'Size M (Vừa)', 10, 'percentage', 2, 'active'),
             ($1, 'Size L (Lớn)', 20, 'percentage', 3, 'active')`,
            [sizeGroupId]
        );

        // === 2. Topping Món Ăn (Simplified) - Multiple Select, Optional ===
        const foodToppingResult = await queryRunner.query(
            `INSERT INTO modifier_groups (name, selection_type, is_required, min_selections, max_selections, display_order, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            ['Thêm Topping', 'multiple', false, 0, 5, 2, 'active']
        );
        const foodToppingGroupId = foodToppingResult[0].id;

        await queryRunner.query(
            `INSERT INTO modifier_options (group_id, name, price_adjustment, price_adjustment_type, display_order, status) VALUES 
             ($1, 'Thêm thịt', 20000, 'fixed', 1, 'active'),
             ($1, 'Thêm trứng', 5000, 'fixed', 2, 'active'),
             ($1, 'Thêm bún/mì/cơm', 5000, 'fixed', 3, 'active')`,
            [foodToppingGroupId]
        );

        // === 3. Topping đồ uống - Multiple Select, Optional ===
        const drinkToppingResult = await queryRunner.query(
            `INSERT INTO modifier_groups (name, selection_type, is_required, min_selections, max_selections, display_order, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            ['Topping đồ uống', 'multiple', false, 0, 5, 3, 'active']
        );
        const drinkToppingGroupId = drinkToppingResult[0].id;

        await queryRunner.query(
            `INSERT INTO modifier_options (group_id, name, price_adjustment, price_adjustment_type, display_order, status) VALUES 
             ($1, 'Trân châu đen', 10000, 'fixed', 1, 'active'),
             ($1, 'Trân châu trắng', 10000, 'fixed', 2, 'active'),
             ($1, 'Thạch dừa', 8000, 'fixed', 3, 'active'),
             ($1, 'Pudding', 12000, 'fixed', 4, 'active'),
             ($1, 'Kem phô mai', 15000, 'fixed', 5, 'active')`,
            [drinkToppingGroupId]
        );

        console.log('✅ Seeded modifier groups successfully!');
        
        // === Link modifier groups to menu items ===
        console.log('Linking modifier groups to menu items...');

        // Get all menu items
        const menuItems = await queryRunner.query(`SELECT id, name FROM menu_items WHERE is_deleted = false`);
        
        if (menuItems.length > 0) {
            // Clear existing links first
            await queryRunner.query(`DELETE FROM menu_item_modifier_groups`);

            // Link all items to Size and Protein modifiers (common for most dishes)
            for (const item of menuItems) {
                const itemName = item.name.toLowerCase();
                
                // All items get Size modifier
                await queryRunner.query(
                    `INSERT INTO menu_item_modifier_groups (menu_item_id, group_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
                    [item.id, sizeGroupId]
                );

                // Food items get Food Topping
                const isDrink = itemName.includes('trà') || itemName.includes('cà phê') || 
                               itemName.includes('nước') || itemName.includes('sinh tố') ||
                               itemName.includes('soda') || itemName.includes('coffee');

                if (!isDrink) {
                    await queryRunner.query(
                        `INSERT INTO menu_item_modifier_groups (menu_item_id, group_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
                        [item.id, foodToppingGroupId]
                    );
                } else {
                    // Drinks get Drink Topping
                    await queryRunner.query(
                        `INSERT INTO menu_item_modifier_groups (menu_item_id, group_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
                        [item.id, drinkToppingGroupId]
                    );
                }
            }
            console.log(`✅ Linked modifier groups to ${menuItems.length} menu items!`);
        }

    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM menu_item_modifier_groups`);
        await queryRunner.query(`DELETE FROM modifier_options`);
        await queryRunner.query(`DELETE FROM modifier_groups`);
        console.log('Removed all modifier data');
    }
}
