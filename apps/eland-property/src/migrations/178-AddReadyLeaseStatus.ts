import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddReadyLeaseStatus1780000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TYPE "leases_status_enum"
      ADD VALUE IF NOT EXISTS 'ready' AFTER 'draft'
    `);
  }

  public async down(): Promise<void> {}
}