import { MigrationInterface, QueryRunner } from "typeorm";

export class SeedModifierData1777300000000 implements MigrationInterface {
    name = 'SeedModifierData1777300000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Check if modifier groups already have data
        const existingGroups = await queryRunner.query(`SELECT COUNT(*) as count FROM modifier_groups`);
        
        if (existingGroups[0].count > 0) {
            console.log('Modifier groups already seeded. Skipping...');
            return;
        }

        console.log('Seeding modifier groups and options...');

        // === 1. Kích cỡ (Size) - Single Select, Required ===
        const sizeResult = await queryRunner.query(
            `INSERT INTO modifier_groups (name, selection_type, is_required, min_selections, max_selections, display_order, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            ['Kích cỡ', 'single', true, 1, 1, 1, 'active']
        );
        const sizeGroupId = sizeResult[0].id;

        await queryRunner.query(
            `INSERT INTO modifier_options (group_id, name, price_adjustment, display_order, status) VALUES 
             ($1, 'Size S (Nhỏ)', 0, 1, 'active'),
             ($1, 'Size M (Vừa)', 10000, 2, 'active'),
             ($1, 'Size L (Lớn)', 20000, 3, 'active')`,
            [sizeGroupId]
        );

        // === 2. Mức đường - Single Select, Required ===
        const sugarResult = await queryRunner.query(
            `INSERT INTO modifier_groups (name, selection_type, is_required, min_selections, max_selections, display_order, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            ['Mức đường', 'single', true, 1, 1, 2, 'active']
        );
        const sugarGroupId = sugarResult[0].id;

        await queryRunner.query(
            `INSERT INTO modifier_options (group_id, name, price_adjustment, display_order, status) VALUES 
             ($1, 'Không đường (0%)', 0, 1, 'active'),
             ($1, 'Ít đường (30%)', 0, 2, 'active'),
             ($1, 'Nửa đường (50%)', 0, 3, 'active'),
             ($1, 'Bình thường (100%)', 0, 4, 'active')`,
            [sugarGroupId]
        );

        // === 3. Mức đá - Single Select, Required ===
        const iceResult = await queryRunner.query(
            `INSERT INTO modifier_groups (name, selection_type, is_required, min_selections, max_selections, display_order, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            ['Mức đá', 'single', true, 1, 1, 3, 'active']
        );
        const iceGroupId = iceResult[0].id;

        await queryRunner.query(
            `INSERT INTO modifier_options (group_id, name, price_adjustment, display_order, status) VALUES 
             ($1, 'Không đá', 0, 1, 'active'),
             ($1, 'Ít đá', 0, 2, 'active'),
             ($1, 'Bình thường', 0, 3, 'active'),
             ($1, 'Nhiều đá', 0, 4, 'active')`,
            [iceGroupId]
        );

        // === 4. Mức cay - Single Select, Optional ===
        const spicyResult = await queryRunner.query(
            `INSERT INTO modifier_groups (name, selection_type, is_required, min_selections, max_selections, display_order, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            ['Mức cay', 'single', false, 0, 1, 4, 'active']
        );
        const spicyGroupId = spicyResult[0].id;

        await queryRunner.query(
            `INSERT INTO modifier_options (group_id, name, price_adjustment, display_order, status) VALUES 
             ($1, 'Không cay', 0, 1, 'active'),
             ($1, 'Cay nhẹ', 0, 2, 'active'),
             ($1, 'Cay vừa', 0, 3, 'active'),
             ($1, 'Cay mạnh 🔥', 0, 4, 'active')`,
            [spicyGroupId]
        );

        // === 5. Topping (Chọn nhiều) - Multiple Select, Optional, max 5 ===
        const toppingResult = await queryRunner.query(
            `INSERT INTO modifier_groups (name, selection_type, is_required, min_selections, max_selections, display_order, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            ['Topping', 'multiple', false, 0, 5, 5, 'active']
        );
        const toppingGroupId = toppingResult[0].id;

        await queryRunner.query(
            `INSERT INTO modifier_options (group_id, name, price_adjustment, display_order, status) VALUES 
             ($1, 'Trân châu đen', 10000, 1, 'active'),
             ($1, 'Trân châu trắng', 10000, 2, 'active'),
             ($1, 'Thạch dừa', 8000, 3, 'active'),
             ($1, 'Pudding', 12000, 4, 'active'),
             ($1, 'Kem phô mai', 15000, 5, 'active'),
             ($1, 'Đào miếng', 12000, 6, 'active')`,
            [toppingGroupId]
        );

        // === 6. Thêm nguyên liệu - Multiple Select, Optional, max 3 ===
        const extraResult = await queryRunner.query(
            `INSERT INTO modifier_groups (name, selection_type, is_required, min_selections, max_selections, display_order, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            ['Thêm nguyên liệu', 'multiple', false, 0, 3, 6, 'active']
        );
        const extraGroupId = extraResult[0].id;

        await queryRunner.query(
            `INSERT INTO modifier_options (group_id, name, price_adjustment, display_order, status) VALUES 
             ($1, 'Thêm thịt bò', 25000, 1, 'active'),
             ($1, 'Thêm thịt heo', 20000, 2, 'active'),
             ($1, 'Thêm trứng', 10000, 3, 'active'),
             ($1, 'Thêm rau', 5000, 4, 'active'),
             ($1, 'Thêm phô mai', 15000, 5, 'active'),
             ($1, 'Thêm bacon', 20000, 6, 'active')`,
            [extraGroupId]
        );

        // === 7. Số lượng phần ăn kèm - Single Select, Optional, range 1-10 ===
        const portionResult = await queryRunner.query(
            `INSERT INTO modifier_groups (name, selection_type, is_required, min_selections, max_selections, display_order, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            ['Số lượng phần', 'single', false, 1, 10, 7, 'active']
        );
        const portionGroupId = portionResult[0].id;

        // Percentage based pricing:
        // - Phần 1: 100% giá gốc
        // - Phần 2: 80% giá gốc  
        // - Từ phần 3: 50% giá gốc mỗi phần
        // Tổng %: 1=100, 2=180, 3=230, 5=330, 10=580
        await queryRunner.query(
            `INSERT INTO modifier_options (group_id, name, price_adjustment, adjustment_type, display_order, status) VALUES 
             ($1, '1 phần', 100, 'percentage', 1, 'active'),
             ($1, '2 phần', 180, 'percentage', 2, 'active'),
             ($1, '3 phần', 230, 'percentage', 3, 'active'),
             ($1, '5 phần', 330, 'percentage', 4, 'active'),
             ($1, '10 phần', 580, 'percentage', 5, 'active')`,
            [portionGroupId]
        );

        console.log('✅ Seeded 7 modifier groups with options successfully!');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM modifier_options`);
        await queryRunner.query(`DELETE FROM modifier_groups`);
        console.log('Removed all modifier data');
    }
}
