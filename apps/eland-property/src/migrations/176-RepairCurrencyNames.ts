import type { MigrationInterface, QueryRunner } from 'typeorm';
// @ts-expect-error The Nest watch loader resolves TypeScript migrations as ESM.
import { currencies } from './171-SeedWorldCurrencies.ts';

export class RepairCurrencyNames1760000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const [code, name] of currencies) {
      await queryRunner.query(
        'UPDATE "currencies" SET "name" = $1 WHERE "code" = $2',
        [name, code],
      );
    }
  }

  public async down(): Promise<void> {
    // Seed corrections are intentionally retained on rollback.
  }
}