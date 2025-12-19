import * as bcrypt from 'bcryptjs';

import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateDefaultAdminUser1756903747112 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if admin user already exists
    const existingAdmin = await queryRunner.query(
      `SELECT id FROM users WHERE username = $1 OR email = $2`,
      ['admin', 'admin@example.com'],
    );

    if (existingAdmin.length > 0) {
      console.log('Admin user already exists, skipping creation');
      return;
    }

    // Hash the default password using SHA256 (matching the authentication strategy)
    const defaultPassword = 'admin12345'; // Change this in production
    const hashedPassword = bcrypt.hashSync(defaultPassword, 10);

    // Insert default admin user
    await queryRunner.query(
      `
            INSERT INTO users (id, username, email, "fullName", password, role, status, "createdAt", "updatedAt")
            VALUES (
                gen_random_uuid(),
                $1,
                $2,
                $3,
                $4,
                $5,
                $6,
                NOW(),
                NOW()
            )
        `,
      [
        'admin',
        'admin@example.com',
        'Administrator',
        hashedPassword,
        'ADMIN',
        'ACTIVE',
      ],
    );

    console.log('Default admin user created successfully');
    console.log('Username: admin');
    console.log('Email: admin@example.com');
    console.log('Password: admin12345');
    console.log('Role: ADMIN');
    console.log('⚠️  Please change the default password after first login!');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove the default admin user
    await queryRunner.query(`DELETE FROM users WHERE username = $1 OR email = $2`, [
      'admin',
      'admin@example.com',
    ]);

    console.log('Default admin user removed');
  }
}