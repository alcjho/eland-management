import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RestoreNonBedroomLodgeAssets1820000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "parkings"
      SET "isMainAsset" = true
      WHERE "lodgeId" IS NOT NULL AND "isMainAsset" = false
    `);
    await queryRunner.query(`
      UPDATE "amenities"
      SET "isMainAsset" = true
      WHERE "lodgeId" IS NOT NULL AND "isMainAsset" = false
    `);
    await queryRunner.query(`
      UPDATE "possessions"
      SET "isMainAsset" = true
      WHERE "lodgeId" IS NOT NULL AND "isMainAsset" = false
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "parkings"
      SET "isMainAsset" = false
      WHERE "lodgeId" IS NOT NULL
    `);
    await queryRunner.query(`
      UPDATE "amenities"
      SET "isMainAsset" = false
      WHERE "lodgeId" IS NOT NULL
    `);
    await queryRunner.query(`
      UPDATE "possessions"
      SET "isMainAsset" = false
      WHERE "lodgeId" IS NOT NULL
    `);
  }
}
