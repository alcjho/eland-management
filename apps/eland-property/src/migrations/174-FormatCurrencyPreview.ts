import type { MigrationInterface, QueryRunner } from 'typeorm';

export class FormatCurrencyPreview1740000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "currencies"
      SET "preview" = CONCAT(COALESCE("symbol", ''), '1,200.00 (', COALESCE("code", ''), ')')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "currencies"
      SET "preview" = '1,200.00'
    `);
  }
}
