import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAssetHierarchy1790000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "bedrooms" bedroom
      SET "propertyId" = lodge."propertyId"
      FROM "lodges" lodge
      WHERE bedroom."lodgeId" = lodge."id"
        AND bedroom."propertyId" IS NULL
    `);
    await queryRunner.query(`
      UPDATE "parkings" parking
      SET "propertyId" = lodge."propertyId"
      FROM "lodges" lodge
      WHERE parking."lodgeId" = lodge."id"
        AND parking."propertyId" IS NULL
    `);
    await queryRunner.query(`
      ALTER TABLE "rooms" ADD COLUMN IF NOT EXISTS "propertyId" uuid
    `);
    await queryRunner.query(`
      UPDATE "rooms" room
      SET "propertyId" = lodge."propertyId"
      FROM "lodges" lodge
      WHERE room."lodge_id" = lodge."id"
        AND room."propertyId" IS NULL
    `);
    await queryRunner.query(`
      ALTER TABLE "lodges" ALTER COLUMN "propertyId" SET NOT NULL;
      ALTER TABLE "bedrooms" ALTER COLUMN "propertyId" SET NOT NULL;
      ALTER TABLE "parkings" ALTER COLUMN "propertyId" SET NOT NULL;
      ALTER TABLE "rooms" ALTER COLUMN "propertyId" SET NOT NULL;
      ALTER TABLE "rooms" ALTER COLUMN "lodge_id" SET NOT NULL;
    `);
    await queryRunner.query(`
      ALTER TABLE "parkings"
      ALTER COLUMN "isMainAsset" SET DEFAULT true;
      UPDATE "parkings"
      SET "isMainAsset" = ("lodgeId" IS NULL)
    `);
    await queryRunner.query(`
      UPDATE "bedrooms" SET "isMainAsset" = ("lodgeId" IS NULL)
    `);
    await queryRunner.query(`
      ALTER TABLE "amenities"
      ADD COLUMN IF NOT EXISTS "lodgeId" uuid
    `);
    await queryRunner.query(`
      UPDATE "amenities" SET "isMainAsset" = ("lodgeId" IS NULL)
    `);
    await queryRunner.query(`
      ALTER TABLE "storage_units"
      ADD COLUMN IF NOT EXISTS "isMainAsset" boolean NOT NULL DEFAULT true
    `);
    await queryRunner.query(`
      DO $$ BEGIN
        ALTER TABLE "amenities"
        ADD CONSTRAINT "FK_amenities_lodge"
        FOREIGN KEY ("lodgeId") REFERENCES "lodges"("id")
        ON DELETE SET NULL ON UPDATE NO ACTION;
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END $$
    `);
    await queryRunner.query(`
      DO $$ BEGIN
        ALTER TABLE "rooms"
        ADD CONSTRAINT "FK_rooms_property"
        FOREIGN KEY ("propertyId") REFERENCES "properties"("id")
        ON DELETE CASCADE ON UPDATE NO ACTION;
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END $$
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_amenities_lodgeId"
      ON "amenities" ("lodgeId")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_rooms_propertyId"
      ON "rooms" ("propertyId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_amenities_lodgeId"');
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_rooms_propertyId"');
    await queryRunner.query(`
      ALTER TABLE "rooms"
      DROP CONSTRAINT IF EXISTS "FK_rooms_property"
    `);
    await queryRunner.query(`
      ALTER TABLE "amenities"
      DROP CONSTRAINT IF EXISTS "FK_amenities_lodge"
    `);
    await queryRunner.query(`
      ALTER TABLE "amenities"
      DROP COLUMN IF EXISTS "lodgeId"
    `);
    await queryRunner.query(`
      ALTER TABLE "lodges" ALTER COLUMN "propertyId" DROP NOT NULL;
      ALTER TABLE "bedrooms" ALTER COLUMN "propertyId" DROP NOT NULL;
      ALTER TABLE "parkings" ALTER COLUMN "propertyId" DROP NOT NULL;
      ALTER TABLE "rooms" ALTER COLUMN "propertyId" DROP NOT NULL;
      ALTER TABLE "rooms" ALTER COLUMN "lodge_id" DROP NOT NULL;
      ALTER TABLE "parkings" ALTER COLUMN "isMainAsset" SET DEFAULT false;
    `);
    await queryRunner.query(`
      ALTER TABLE "rooms"
      DROP COLUMN IF EXISTS "propertyId"
    `);
    await queryRunner.query(`
      ALTER TABLE "storage_units"
      DROP COLUMN IF EXISTS "isMainAsset"
    `);
  }
}
