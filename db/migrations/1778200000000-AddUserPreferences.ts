import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserPreferences1778200000000 implements MigrationInterface {
  name = 'AddUserPreferences1778200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "preferences" json`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "preferences"`);
  }
}
