import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPublicAssetPropertyIndexes1800000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_bedroom_property_createdat"
      ON "bedrooms" ("propertyId", "createdAt")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_lodge_property_createdat"
      ON "lodges" ("propertyId", "createdAt")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_parking_property_createdat"
      ON "parkings" ("propertyId", "createdAt")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_amenity_property_createdat"
      ON "amenities" ("propertyId", "createdAt")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_storage_unit_property_createdat"
      ON "storage_units" ("propertyId", "createdAt")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX IF EXISTS "idx_bedroom_property_createdat"');
    await queryRunner.query('DROP INDEX IF EXISTS "idx_lodge_property_createdat"');
    await queryRunner.query('DROP INDEX IF EXISTS "idx_parking_property_createdat"');
    await queryRunner.query('DROP INDEX IF EXISTS "idx_amenity_property_createdat"');
    await queryRunner.query('DROP INDEX IF EXISTS "idx_storage_unit_property_createdat"');
  }
}
