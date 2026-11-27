import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMissingAssetParentColumns1860000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "possessions"
      ADD COLUMN IF NOT EXISTS "bedroomId" uuid,
      ADD COLUMN IF NOT EXISTS "roomId" uuid,
      ADD COLUMN IF NOT EXISTS "amenityId" uuid,
      ADD COLUMN IF NOT EXISTS "storageUnitId" uuid
    `);

    await queryRunner.query(`
      ALTER TABLE "parkings"
      ADD COLUMN IF NOT EXISTS "lodgeId" uuid,
      ADD COLUMN IF NOT EXISTS "bedroomId" uuid,
      ADD COLUMN IF NOT EXISTS "roomId" uuid
    `);
  }

  public async down(): Promise<void> {
    return;
  }
}
