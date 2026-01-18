import { MigrationInterface, QueryRunner } from "typeorm";

export class SeedReviews1768627800000 implements MigrationInterface {
    name = 'SeedReviews1768627800000';

    // Vietnamese review comments pool
    private readonly comments = [
        "Món ăn rất ngon, sẽ quay lại!",
        "Thịt mềm, nước sốt đậm đà, rất hài lòng.",
        "Phục vụ nhanh, món ăn nóng hổi.",
        "Giá cả hợp lý, phần ăn vừa đủ.",
        "Hương vị đúng chuẩn Việt Nam!",
        "Lần đầu ăn và rất ấn tượng.",
        "Món này là signature của quán, không thể bỏ qua!",
        "Đồ ăn tươi ngon, sạch sẽ.",
        "Gia vị vừa miệng, không quá mặn.",
        "Nước chấm ngon tuyệt vời!",
        "Mình rất thích hương vị này.",
        "Đã order nhiều lần, vẫn ngon như lần đầu.",
        "Phần ăn hơi nhỏ nhưng chất lượng tốt.",
        "Topping ngon, giá cả phải chăng.",
        "Nhân viên thân thiện, thức ăn ngon.",
        "Món này có vị rất đặc biệt!",
        "Thơm ngon, đậm đà, đúng chuẩn quán ăn gia đình.",
        "Sẽ giới thiệu cho bạn bè!",
        "5 sao cho món này!",
        "Rất tuyệt, sẽ order lại.",
    ];

    // Tags pool
    private readonly tagPools = [
        ["Ngon", "Đáng tiền"],
        ["Phục vụ nhanh", "Tươi ngon"],
        ["Ngon", "Phục vụ nhanh"],
        ["Đáng tiền", "Tươi ngon"],
        ["Ngon"],
        ["Phục vụ nhanh"],
        ["Đáng tiền"],
        ["Tươi ngon", "Ngon"],
        [],
        ["Ngon", "Đáng tiền", "Tươi ngon"],
    ];

    // Vietnamese names pool
    private readonly names = [
        "Nguyễn Văn Minh",
        "Trần Thị Lan",
        "Lê Hoàng Nam",
        "Phạm Thị Hương",
        "Hoàng Văn Tùng",
        "Vũ Thị Mai",
        "Đặng Văn Khoa",
        "Bùi Thị Ngọc",
        "Ngô Văn Đức",
        "Dương Thị Yến",
        "Lý Văn Hải",
        "Đinh Thị Oanh",
        "Võ Văn Tiến",
        "Trương Thị Nhung",
        "Phan Văn Bình",
    ];

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Check if reviews already exist
        const existingReviews = await queryRunner.query(`SELECT COUNT(*) as count FROM reviews`);
        if (existingReviews[0].count > 0) {
            console.log('Reviews already seeded. Skipping...');
            return;
        }

        // Get menu items
        const menuItems = await queryRunner.query(`SELECT id, name FROM menu_items LIMIT 20`);
        if (menuItems.length === 0) {
            console.log('No menu items found. Skipping review seeding...');
            return;
        }

        // Get or create an order for reviews (we need orderId for the review entity)
        let orders = await queryRunner.query(`SELECT id FROM orders LIMIT 1`);
        if (orders.length === 0) {
            // Create a dummy order
            const table = await queryRunner.query(`SELECT id FROM tables LIMIT 1`);
            const tableId = table.length > 0 ? table[0].id : null;
            
            const result = await queryRunner.query(
                `INSERT INTO orders (table_id, status, total_amount, notes, guest_count, order_number) 
                 VALUES ($1, 'completed', 150000, 'Seed order for reviews', 2, 'SEED-001') 
                 RETURNING id`,
                [tableId]
            );
            orders = [{ id: result[0].id }];
        }
        const orderId = orders[0].id;

        console.log('Seeding reviews...');
        
        let reviewCount = 0;
        
        // Create 3-6 reviews for each menu item
        for (const menuItem of menuItems) {
            const reviewsPerItem = Math.floor(Math.random() * 4) + 3; // 3-6 reviews
            
            for (let i = 0; i < reviewsPerItem; i++) {
                // Generate rating with positive bias (mostly 4-5 stars)
                const ratingWeights = [0.02, 0.03, 0.15, 0.35, 0.45]; // 1-5 star weights
                const random = Math.random();
                let rating = 5;
                let cumulative = 0;
                for (let r = 0; r < 5; r++) {
                    cumulative += ratingWeights[r];
                    if (random < cumulative) {
                        rating = r + 1;
                        break;
                    }
                }

                // Random comment (80% chance of having a comment)
                const hasComment = Math.random() < 0.8;
                const comment = hasComment 
                    ? this.comments[Math.floor(Math.random() * this.comments.length)]
                    : null;

                // Random tags
                const tags = this.tagPools[Math.floor(Math.random() * this.tagPools.length)];

                // Random date within last 30 days
                const daysAgo = Math.floor(Math.random() * 30);
                const createdAt = new Date();
                createdAt.setDate(createdAt.getDate() - daysAgo);
                createdAt.setHours(Math.floor(Math.random() * 14) + 8); // 8am - 10pm
                createdAt.setMinutes(Math.floor(Math.random() * 60));

                await queryRunner.query(
                    `INSERT INTO reviews (order_id, menu_item_id, rating, comment, tags, created_at)
                     VALUES ($1, $2, $3, $4, $5, $6)`,
                    [orderId, menuItem.id, rating, comment, JSON.stringify(tags), createdAt.toISOString()]
                );
                
                reviewCount++;
            }
        }

        console.log(`✅ Seeded ${reviewCount} reviews successfully!`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM reviews`);
        console.log('Removed all seeded reviews');
    }
}
