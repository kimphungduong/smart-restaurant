import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserPhone1778300000000 implements MigrationInterface {
  name = 'AddUserPhone1778300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "phone" character varying`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "phone"`);
  }
}
