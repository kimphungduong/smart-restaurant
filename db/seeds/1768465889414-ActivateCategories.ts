import { MigrationInterface, QueryRunner } from "typeorm";

export class ActivateCategories1768465889414 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
      console.log('Activating "Món ăn truyền thống Việt Nam" category...');

        const categoryId = '28b0a8da-2041-4991-8efa-42672de3bf2e';

        await queryRunner.query(
            `UPDATE menu_categories SET status = 'active' WHERE id = $1`,
            [categoryId]
        );

        console.log(`✅ Category activated.`);
    }

    public async down(_queryRunner: QueryRunner): Promise<void> {
    }

}
