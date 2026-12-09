import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AllowMultipleLeaseTemplatesPerOwner1890000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "lease_templates" DROP CONSTRAINT IF EXISTS "UQ_lease_templates_ownerId"`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_lease_templates_ownerId" ON "lease_templates" ("ownerId")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "lease_templates" DROP CONSTRAINT IF EXISTS "UQ_lease_templates_ownerId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lease_templates" ADD CONSTRAINT "UQ_lease_templates_ownerId" UNIQUE ("ownerId")`,
    );
  }
}
