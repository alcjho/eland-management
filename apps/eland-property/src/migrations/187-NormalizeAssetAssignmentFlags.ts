import type { MigrationInterface, QueryRunner } from 'typeorm';

export class NormalizeAssetAssignmentFlags1870000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "rooms"
      ALTER COLUMN "isMainAsset" SET DEFAULT false
    `);

    await queryRunner.query(`
      ALTER TABLE "parkings"
      ADD COLUMN IF NOT EXISTS "isAssigned" boolean NOT NULL DEFAULT false
    `);

    await queryRunner.query(`
      ALTER TABLE "possessions"
      ADD COLUMN IF NOT EXISTS "isAssigned" boolean NOT NULL DEFAULT false
    `);

    await queryRunner.query(`
      UPDATE "parkings"
      SET "isAssigned" = false
      WHERE "isAssigned" IS NULL
    `);

    await queryRunner.query(`
      UPDATE "possessions"
      SET "isAssigned" = false
      WHERE "isAssigned" IS NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "parkings"
      ALTER COLUMN "isAssigned" SET DEFAULT false,
      ALTER COLUMN "isAssigned" SET NOT NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "possessions"
      ALTER COLUMN "isAssigned" SET DEFAULT false,
      ALTER COLUMN "isAssigned" SET NOT NULL
    `);

    await queryRunner.query(`
      UPDATE "rooms"
      SET "isAssigned" = ("lodge_id" IS NOT NULL)
    `);

    await queryRunner.query(`
      UPDATE "bedrooms"
      SET "isAssigned" = ("lodgeId" IS NOT NULL)
    `);

    await queryRunner.query(`
      UPDATE "parkings"
      SET "isAssigned" = (
        "lodgeId" IS NOT NULL
        OR "bedroomId" IS NOT NULL
        OR "roomId" IS NOT NULL
      )
    `);

    await queryRunner.query(`
      UPDATE "amenities"
      SET "isAssigned" = (
        "lodgeId" IS NOT NULL
        OR "bedroomId" IS NOT NULL
        OR "roomId" IS NOT NULL
      )
    `);

    await queryRunner.query(`
      UPDATE "possessions"
      SET "isAssigned" = (
        "lodgeId" IS NOT NULL
        OR "bedroomId" IS NOT NULL
        OR "roomId" IS NOT NULL
        OR "amenityId" IS NOT NULL
        OR "storageUnitId" IS NOT NULL
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "rooms"
      ALTER COLUMN "isMainAsset" SET DEFAULT true
    `);
  }
}
