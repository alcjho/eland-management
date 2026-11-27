import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIsAssignedToAssets1830000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const tables = ['properties', 'lodges', 'bedrooms', 'rooms', 'storage_units', 'amenities'];
    for (const table of tables) {
      await queryRunner.query(`
        ALTER TABLE "${table}"
        ADD COLUMN IF NOT EXISTS "isAssigned" boolean NOT NULL DEFAULT false
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const tables = ['amenities', 'storage_units', 'rooms', 'bedrooms', 'lodges', 'properties'];
    for (const table of tables) {
      await queryRunner.query(`
        ALTER TABLE "${table}"
        DROP COLUMN IF EXISTS "isAssigned"
      `);
    }
  }
}
