import { MigrationInterface, QueryRunner } from "typeorm";

export class EnsureMenuItems1777400000000 implements MigrationInterface {
    name = 'EnsureMenuItems1777400000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        console.log('Ensuring menu items exist...');

        const categories = [
            { name: 'Khai vị', description: 'Các món khai vị nhẹ nhàng', displayOrder: 1 },
            { name: 'Món chính', description: 'Các món ăn chính đặc sắc', displayOrder: 2 },
            { name: 'Tráng miệng', description: 'Các món tráng miệng ngọt ngào', displayOrder: 3 },
            { name: 'Đồ uống', description: 'Thức uống giải khát', displayOrder: 4 },
            { name: 'Món Việt', description: 'Đặc sản ẩm thực Việt Nam', displayOrder: 5 },
        ];

        // Ensure categories exist
        const categoryMap = new Map<string, string>();

        for (const cat of categories) {
            let catId: string;
            const existing = await queryRunner.query(
                `SELECT id FROM menu_categories WHERE name = $1`,
                [cat.name]
            );

            if (existing && existing.length > 0) {
                catId = existing[0].id;
                // Optional: Update description/displayOrder if needed, but skipping for now to preserve existing edits
            } else {
                const result = await queryRunner.query(
                    `INSERT INTO menu_categories (name, description, display_order, status)
                     VALUES ($1, $2, $3, 'active')
                     RETURNING id`,
                    [cat.name, cat.description, cat.displayOrder]
                );
                catId = result[0].id;
                console.log(`Created missing category: ${cat.name}`);
            }
            categoryMap.set(cat.name, catId);
        }

        // Define items mapped by category name
        const menuItemsData = {
            'Khai vị': [
                { name: 'Gỏi cuốn tôm thịt', description: 'Cuốn tươi với tôm, thịt heo, rau sống kèm nước chấm đậu phộng', price: 65000, prepTime: 10, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1553163147-622ab57be1c7?w=400' },
                { name: 'Chả giò chiên giòn', description: 'Chả giò truyền thống, vỏ giòn tan, nhân thịt heo và rau củ', price: 55000, prepTime: 15, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400' },
                { name: 'Súp hải sản', description: 'Súp nóng với tôm, mực, nghêu và rau thơm', price: 75000, prepTime: 12, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400' },
            ],
            'Món chính': [
                { name: 'Cơm tấm sườn bì chả', description: 'Cơm tấm Sài Gòn với sườn nướng, bì, chả trứng', price: 85000, prepTime: 20, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400' },
                { name: 'Bún chả Hà Nội', description: 'Bún với chả viên, chả miếng nướng than hoa, nước mắm pha', price: 79000, prepTime: 18, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=400' },
                { name: 'Phở bò tái nạm', description: 'Phở Hà Nội với nước dùng ninh xương 12 tiếng, thịt bò tái nạm', price: 75000, prepTime: 8, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1503764654157-72d979d9af2f?w=400' },
                { name: 'Bò lúc lắc khoai tây', description: 'Thịt bò Úc xào với khoai tây chiên, ớt chuông', price: 145000, prepTime: 15, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' },
                { name: 'Cá kho tộ', description: 'Cá basa kho tiêu trong niêu đất, vị đậm đà', price: 95000, prepTime: 25, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400' },
            ],
            'Tráng miệng': [
                { name: 'Chè ba màu', description: 'Chè đậu xanh, đậu đỏ, thạch dừa với nước cốt dừa', price: 35000, prepTime: 5, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400' },
                { name: 'Bánh flan caramel', description: 'Bánh flan mịn màng với sốt caramel thơm lừng', price: 32000, prepTime: 3, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400' },
                { name: 'Kem dừa trái', description: 'Kem dừa nguyên chất phục vụ trong trái dừa tươi', price: 55000, prepTime: 5, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400' },
            ],
            'Đồ uống': [
                { name: 'Cà phê sữa đá', description: 'Cà phê phin truyền thống với sữa đặc', price: 35000, prepTime: 5, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400' },
                { name: 'Trà đào cam sả', description: 'Trà đào kết hợp cam tươi và sả thơm mát', price: 45000, prepTime: 5, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400' },
                { name: 'Sinh tố bơ', description: 'Sinh tố bơ sáp Đắk Lắk với sữa đặc', price: 45000, prepTime: 5, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1638176066666-ffb2f013c7dd?w=400' },
                { name: 'Nước mía chanh', description: 'Nước mía tươi ép tại chỗ với chanh', price: 25000, prepTime: 3, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=400' },
            ],
            'Món Việt': [
                { name: 'Bánh mì thịt', description: 'Bánh mì giòn với pate, thịt nguội, rau mùi, dưa leo', price: 35000, prepTime: 5, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1600688640154-9619e002df30?w=400' },
                { name: 'Bánh xèo miền Tây', description: 'Bánh xèo giòn với tôm, thịt, giá đỗ, ăn kèm rau sống', price: 65000, prepTime: 15, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=400' },
                { name: 'Cao lầu Hội An', description: 'Mì Cao lầu với thịt heo quay, rau sống, bánh tráng giòn', price: 85000, prepTime: 12, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400' },
            ]
        };

        // Insert items
        for (const [catName, items] of Object.entries(menuItemsData)) {
            const categoryId = categoryMap.get(catName);
            if (!categoryId) {
                console.error(`Category ${catName} not found despite ensure logic. Skipping items.`);
                continue;
            }

            for (const item of items) {
                const existingItem = await queryRunner.query(
                    `SELECT id FROM menu_items WHERE name = $1 AND category_id = $2`,
                    [item.name, categoryId]
                );

                if (existingItem && existingItem.length > 0) {
                    // Item exists, skip
                } else {
                    await queryRunner.query(
                        `INSERT INTO menu_items (category_id, name, description, price, prep_time_minutes, status, is_chef_recommended, image_url)
                         VALUES ($1, $2, $3, $4, $5, 'available', $6, $7)`,
                        [categoryId, item.name, item.description, item.price, item.prepTime, item.isChefRecommended, item.imageUrl],
                    );
                    console.log(`+ Added item: ${item.name}`);
                }
            }
        }

        console.log('✅ Verified menu items.');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // We generally don't want to auto-delete in down() for an "Ensure" script 
        // as it might delete user-created data if we are not careful.
        // But for strict reversibility of this specific migration:
        // We could delete these specific items by name. 
        // For now, leaving empty to avoid accidental data loss during development toggling.
        console.log('Down migration for EnsureMenuItems is a no-op to protect data.');
    }
}
