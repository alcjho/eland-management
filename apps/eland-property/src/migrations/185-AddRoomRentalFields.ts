import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRoomRentalFields1850000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'rooms_currency_enum') THEN
          CREATE TYPE "rooms_currency_enum" AS ENUM (
            'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR',
            'NGN', 'ZAR', 'KES', 'GHS', 'TZS', 'UGX'
          );
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'rooms_leaseType_enum') THEN
          CREATE TYPE "rooms_leaseType_enum" AS ENUM (
            'fixed_term', 'monthly', 'annual', 'hourly', 'daily', 'other', 'Coins', 'Self Serve'
          );
        END IF;
      END
      $$
    `);

    await queryRunner.query(`
      ALTER TABLE "rooms"
      ADD COLUMN IF NOT EXISTS "coverThumbnailId" uuid,
      ADD COLUMN IF NOT EXISTS "tenantUserId" uuid,
      ADD COLUMN IF NOT EXISTS "status" character varying NOT NULL DEFAULT 'available',
      ADD COLUMN IF NOT EXISTS "currency" "rooms_currency_enum" NOT NULL DEFAULT 'CAD',
      ADD COLUMN IF NOT EXISTS "price" numeric(12, 2) NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS "leaseType" "rooms_leaseType_enum" NOT NULL DEFAULT 'monthly'
    `);

    await queryRunner.query(`
      ALTER TABLE "rooms"
      ALTER COLUMN "type" TYPE character varying USING "type"::text,
      ALTER COLUMN "isMainAsset" SET DEFAULT true
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "rooms"
      WHERE "type" NOT IN (
        'Living room', 'Dining room', 'Kitchen', 'Bathroom', 'Powder room', 'Wash room', 'Warehouse'
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "rooms"
      ALTER COLUMN "type" TYPE "rooms_type_enum" USING "type"::"rooms_type_enum",
      ALTER COLUMN "isMainAsset" SET DEFAULT false
    `);

    await queryRunner.query(`
      ALTER TABLE "rooms"
      DROP COLUMN IF EXISTS "leaseType",
      DROP COLUMN IF EXISTS "price",
      DROP COLUMN IF EXISTS "currency",
      DROP COLUMN IF EXISTS "status",
      DROP COLUMN IF EXISTS "tenantUserId",
      DROP COLUMN IF EXISTS "coverThumbnailId"
    `);
  }
}
