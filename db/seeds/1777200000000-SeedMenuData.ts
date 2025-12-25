import { MigrationInterface, QueryRunner } from "typeorm";

export class SeedMenuData1777200000000 implements MigrationInterface {
    name = 'SeedMenuData1777200000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Check if menu_categories already has data
        const existingCategories = await queryRunner.query(`SELECT COUNT(*) as count FROM menu_categories`);
        
        if (existingCategories[0].count > 0) {
            console.log('Menu categories already seeded. Skipping...');
            return;
        }

        console.log('Seeding menu categories...');

        const categories = [
            { name: 'Khai vị', description: 'Các món khai vị nhẹ nhàng', displayOrder: 1 },
            { name: 'Món chính', description: 'Các món ăn chính đặc sắc', displayOrder: 2 },
            { name: 'Tráng miệng', description: 'Các món tráng miệng ngọt ngào', displayOrder: 3 },
            { name: 'Đồ uống', description: 'Thức uống giải khát', displayOrder: 4 },
            { name: 'Món Việt', description: 'Đặc sản ẩm thực Việt Nam', displayOrder: 5 },
        ];

        const categoryIds: string[] = [];

        for (const category of categories) {
            const result = await queryRunner.query(
                `INSERT INTO menu_categories (name, description, display_order, status)
                 VALUES ($1, $2, $3, 'active')
                 RETURNING id`,
                [category.name, category.description, category.displayOrder],
            );
            categoryIds.push(result[0].id);
        }

        console.log(`Seeded ${categories.length} categories successfully!`);
        console.log('Seeding menu items...');

        // Get category IDs
        const [khaiViId, monChinhId, trangMiengId, douongId, monVietId] = categoryIds;

        const menuItems = [
            // Khai vị
            { categoryId: khaiViId, name: 'Gỏi cuốn tôm thịt', description: 'Cuốn tươi với tôm, thịt heo, rau sống kèm nước chấm đậu phộng', price: 65000, prepTime: 10, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1553163147-622ab57be1c7?w=400' },
            { categoryId: khaiViId, name: 'Chả giò chiên giòn', description: 'Chả giò truyền thống, vỏ giòn tan, nhân thịt heo và rau củ', price: 55000, prepTime: 15, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400' },
            { categoryId: khaiViId, name: 'Súp hải sản', description: 'Súp nóng với tôm, mực, nghêu và rau thơm', price: 75000, prepTime: 12, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400' },
            
            // Món chính
            { categoryId: monChinhId, name: 'Cơm tấm sườn bì chả', description: 'Cơm tấm Sài Gòn với sườn nướng, bì, chả trứng', price: 85000, prepTime: 20, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400' },
            { categoryId: monChinhId, name: 'Bún chả Hà Nội', description: 'Bún với chả viên, chả miếng nướng than hoa, nước mắm pha', price: 79000, prepTime: 18, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=400' },
            { categoryId: monChinhId, name: 'Phở bò tái nạm', description: 'Phở Hà Nội với nước dùng ninh xương 12 tiếng, thịt bò tái nạm', price: 75000, prepTime: 8, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1503764654157-72d979d9af2f?w=400' },
            { categoryId: monChinhId, name: 'Bò lúc lắc khoai tây', description: 'Thịt bò Úc xào với khoai tây chiên, ớt chuông', price: 145000, prepTime: 15, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' },
            { categoryId: monChinhId, name: 'Cá kho tộ', description: 'Cá basa kho tiêu trong niêu đất, vị đậm đà', price: 95000, prepTime: 25, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400' },
            
            // Tráng miệng
            { categoryId: trangMiengId, name: 'Chè ba màu', description: 'Chè đậu xanh, đậu đỏ, thạch dừa với nước cốt dừa', price: 35000, prepTime: 5, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400' },
            { categoryId: trangMiengId, name: 'Bánh flan caramel', description: 'Bánh flan mịn màng với sốt caramel thơm lừng', price: 32000, prepTime: 3, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400' },
            { categoryId: trangMiengId, name: 'Kem dừa trái', description: 'Kem dừa nguyên chất phục vụ trong trái dừa tươi', price: 55000, prepTime: 5, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400' },
            
            // Đồ uống
            { categoryId: douongId, name: 'Cà phê sữa đá', description: 'Cà phê phin truyền thống với sữa đặc', price: 35000, prepTime: 5, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400' },
            { categoryId: douongId, name: 'Trà đào cam sả', description: 'Trà đào kết hợp cam tươi và sả thơm mát', price: 45000, prepTime: 5, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400' },
            { categoryId: douongId, name: 'Sinh tố bơ', description: 'Sinh tố bơ sáp Đắk Lắk với sữa đặc', price: 45000, prepTime: 5, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1638176066666-ffb2f013c7dd?w=400' },
            { categoryId: douongId, name: 'Nước mía chanh', description: 'Nước mía tươi ép tại chỗ với chanh', price: 25000, prepTime: 3, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=400' },
            
            // Món Việt
            { categoryId: monVietId, name: 'Bánh mì thịt', description: 'Bánh mì giòn với pate, thịt nguội, rau mùi, dưa leo', price: 35000, prepTime: 5, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1600688640154-9619e002df30?w=400' },
            { categoryId: monVietId, name: 'Bánh xèo miền Tây', description: 'Bánh xèo giòn với tôm, thịt, giá đỗ, ăn kèm rau sống', price: 65000, prepTime: 15, isChefRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=400' },
            { categoryId: monVietId, name: 'Cao lầu Hội An', description: 'Mì Cao lầu với thịt heo quay, rau sống, bánh tráng giòn', price: 85000, prepTime: 12, isChefRecommended: false, imageUrl: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400' },
        ];

        for (const item of menuItems) {
            await queryRunner.query(
                `INSERT INTO menu_items (category_id, name, description, price, prep_time_minutes, status, is_chef_recommended, image_url)
                 VALUES ($1, $2, $3, $4, $5, 'available', $6, $7)`,
                [item.categoryId, item.name, item.description, item.price, item.prepTime, item.isChefRecommended, item.imageUrl],
            );
        }

        console.log(`✅ Seeded ${menuItems.length} menu items successfully!`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM menu_items`);
        await queryRunner.query(`DELETE FROM menu_categories`);
        console.log('Removed all menu data');
    }
}
