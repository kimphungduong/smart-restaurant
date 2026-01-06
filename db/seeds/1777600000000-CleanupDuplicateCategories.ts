import { MigrationInterface, QueryRunner } from "typeorm";

export class CleanupDuplicateCategories1777600000000 implements MigrationInterface {
    name = 'CleanupDuplicateCategories1777600000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        console.log('Cleaning up duplicate categories...');

        // IDs of categories to delete (Legacy/Duplicate ones that are causing confusion)
        // These are the ones observed in debug_final.json that have casing differences or are duplicates of the seeded ones.
        // Keeping the "seeded" ones (IDs starting with 521d, 4d74, 7a8a, b47d, 1439 - from EnsureMenuItems seed logic or observed as correct targets)
        
        // Target IDs to remove:
        // "Khai Vị" (ec27ccbf-0664-4845-b60b-7a5f603a4437) -> Duplicate of "Khai vị" (521d...)
        // "Món Chính" (a3f49398-7e3e-41c7-b4a2-3a4e52d47783) -> Duplicate of "Món chính" (4d74...)
        // "Tráng Miệng" (ef821623-6447-4597-9c1c-3d3934ac433d) -> Duplicate of "Tráng miệng" (7a8a...)
        // "Thức Uống" (d53ec192-4b77-4140-a225-a615afdb3a8a) -> Duplicate of "Đồ uống" (b47d...)
        // "Món Canh" (33a3eaf6-2b82-4b62-846f-fd1e61629c1c) -> Seems unique, keeping.
        // "Món gỏi Việt Nam" (02b00512-8b6a-4aac-b49f-b72a5d034b8b) -> Inactive, keeping or deleting? Deleting to clean up.
        // "Món ăn truyền thống Việt Nam" (28b0a8da-2041-4991-8efa-42672de3bf2e) -> Seems unique, keeping (we just activated it).

        const categoriesToDelete = [
            'ec27ccbf-0664-4845-b60b-7a5f603a4437', // Khai Vị
            'a3f49398-7e3e-41c7-b4a2-3a4e52d47783', // Món Chính
            'ef821623-6447-4597-9c1c-3d3934ac433d', // Tráng Miệng
            'd53ec192-4b77-4140-a225-a615afdb3a8a', // Thức Uống
            '02b00512-8b6a-4aac-b49f-b72a5d034b8b', // Món gỏi Việt Nam (Inactive)
        ];

        // Before deleting, we should re-assign items from these categories to the "correct" ones if possible, 
        // to preserve any admin-added data.
        // Mapping: Old ID -> New ID
        const remapping = {
            'ec27ccbf-0664-4845-b60b-7a5f603a4437': '521d78f4-3a53-41e1-8cee-482539a04424', // Khai Vị -> Khai vị
            'a3f49398-7e3e-41c7-b4a2-3a4e52d47783': '4d741cba-abb9-43e2-9200-cbf6e4314fe0', // Món Chính -> Món chính
            'ef821623-6447-4597-9c1c-3d3934ac433d': '7a8a1688-6024-40aa-b2a5-f0907cc3c9f8', // Tráng Miệng -> Tráng miệng
            'd53ec192-4b77-4140-a225-a615afdb3a8a': 'b47d6fba-b452-4383-b377-dc563314fb99', // Thức Uống -> Đồ uống
        };

        for (const [oldId, newId] of Object.entries(remapping)) {
            console.log(`Migrating items from ${oldId} to ${newId}...`);
            await queryRunner.query(
                `UPDATE menu_items SET category_id = $1 WHERE category_id = $2`,
                [newId, oldId]
            );
        }

        // Now safe to delete the categories
        for (const id of categoriesToDelete) {
             // Verify no items remain (just in case)
             const items = await queryRunner.query(`SELECT count(*) as count FROM menu_items WHERE category_id = $1`, [id]);
             if (items[0].count == 0) {
                 await queryRunner.query(`DELETE FROM menu_categories WHERE id = $1`, [id]);
                 console.log(`Deleted category ${id}`);
             } else {
                 console.warn(`Skipping deletion of category ${id} because it still has ${items[0].count} items.`);
             }
        }
        
        console.log(`✅ Cleanup complete.`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // No-op
    }
}
