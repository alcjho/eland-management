import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLodgePossessionRelation1810000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "possessions"
      ADD COLUMN IF NOT EXISTS "lodgeId" uuid
    `);
    await queryRunner.query(`
      UPDATE "possessions" possession
      SET "lodgeId" = possession."assetId"
      FROM "lodges" lodge
      WHERE possession."lodgeId" IS NULL
        AND possession."assetId" = lodge."id"
    `);
    await queryRunner.query(`
      DO $$ BEGIN
        ALTER TABLE "possessions"
        ADD CONSTRAINT "FK_possessions_lodge"
        FOREIGN KEY ("lodgeId") REFERENCES "lodges"("id")
        ON DELETE SET NULL ON UPDATE NO ACTION;
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END $$
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_possessions_lodgeId"
      ON "possessions" ("lodgeId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_possessions_lodgeId"');
    await queryRunner.query(
      'ALTER TABLE "possessions" DROP CONSTRAINT IF EXISTS "FK_possessions_lodge"',
    );
    await queryRunner.query(
      'ALTER TABLE "possessions" DROP COLUMN IF EXISTS "lodgeId"',
    );
  }
}
