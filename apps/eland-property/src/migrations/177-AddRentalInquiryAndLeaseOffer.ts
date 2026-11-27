import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRentalInquiryAndLeaseOffer1770000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "rental_inquiries_status_enum" AS ENUM (
          'submitted', 'under_review', 'visit_scheduled', 'offer_pending',
          'converted', 'declined', 'withdrawn', 'expired'
        );
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END $$
    `);
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "lease_offers_status_enum" AS ENUM (
          'draft', 'offered', 'accepted', 'declined', 'expired', 'withdrawn'
        );
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END $$
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "rental_inquiries" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "assetId" uuid NOT NULL,
        "message" text,
        "status" "rental_inquiries_status_enum" NOT NULL DEFAULT 'submitted',
        "visitScheduledAt" TIMESTAMPTZ,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_rental_inquiries_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_rental_inquiries_asset" FOREIGN KEY ("assetId")
          REFERENCES "assets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_rental_inquiries_user_created"
      ON "rental_inquiries" ("userId", "created_at")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_rental_inquiries_asset_status"
      ON "rental_inquiries" ("assetId", "status")
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "lease_offers" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "inquiryId" uuid NOT NULL,
        "leaseId" uuid NOT NULL,
        "createdByUserId" uuid NOT NULL,
        "documentId" uuid,
        "status" "lease_offers_status_enum" NOT NULL DEFAULT 'draft',
        "offeredAt" TIMESTAMPTZ,
        "expiresAt" TIMESTAMPTZ,
        "respondedAt" TIMESTAMPTZ,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_lease_offers_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_lease_offers_inquiryId" UNIQUE ("inquiryId"),
        CONSTRAINT "UQ_lease_offers_leaseId" UNIQUE ("leaseId"),
        CONSTRAINT "FK_lease_offers_inquiry" FOREIGN KEY ("inquiryId")
          REFERENCES "rental_inquiries"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "FK_lease_offers_lease" FOREIGN KEY ("leaseId")
          REFERENCES "leases"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "lease_offers"');
    await queryRunner.query('DROP TABLE "rental_inquiries"');
    await queryRunner.query('DROP TYPE "lease_offers_status_enum"');
    await queryRunner.query('DROP TYPE "rental_inquiries_status_enum"');
  }
}