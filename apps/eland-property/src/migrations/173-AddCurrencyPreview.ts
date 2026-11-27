import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCurrencyPreview1730000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('currencies');

    if (!table) {
      return;
    }

    if (!table.findColumnByName('preview')) {
      await queryRunner.query(`
        ALTER TABLE "currencies"
        ADD COLUMN "preview" character varying
      `);
    }

    await queryRunner.query(`
      UPDATE "currencies"
      SET "preview" = CONCAT(COALESCE("symbol", ''), '1,200.00 (', COALESCE("code", ''), ')')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('currencies');

    if (table?.findColumnByName('preview')) {
      await queryRunner.query(`
        ALTER TABLE "currencies"
        DROP COLUMN "preview"
      `);
    }
  }
}