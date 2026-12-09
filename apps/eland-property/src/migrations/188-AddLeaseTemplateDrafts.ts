import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLeaseTemplateDrafts1880000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "lease_templates" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "ownerId" uuid NOT NULL,
        "createdByUserId" uuid NULL,
        "name" character varying(120) NOT NULL DEFAULT '',
        "jurisdiction" character varying(120) NOT NULL DEFAULT '',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_lease_templates_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_lease_templates_ownerId" UNIQUE ("ownerId")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_lease_templates_ownerId"
      ON "lease_templates" ("ownerId")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "lease_template_drafts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "templateId" uuid NOT NULL,
        "ownerId" uuid NOT NULL,
        "userId" uuid NULL,
        "schemaVersion" integer NOT NULL DEFAULT 1,
        "name" character varying(120) NOT NULL DEFAULT '',
        "jurisdiction" character varying(120) NOT NULL DEFAULT '',
        "baseVersion" integer NULL,
        "sections" jsonb NOT NULL DEFAULT '[]'::jsonb,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_lease_template_drafts_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_lease_template_drafts_templateId" UNIQUE ("templateId"),
        CONSTRAINT "FK_lease_template_drafts_templateId"
          FOREIGN KEY ("templateId") REFERENCES "lease_templates"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_lease_template_drafts_ownerId"
      ON "lease_template_drafts" ("ownerId")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "lease_template_versions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "templateId" uuid NOT NULL,
        "ownerId" uuid NOT NULL,
        "publishedByUserId" uuid NULL,
        "versionNumber" integer NOT NULL,
        "schemaVersion" integer NOT NULL DEFAULT 1,
        "name" character varying(120) NOT NULL DEFAULT '',
        "jurisdiction" character varying(120) NOT NULL DEFAULT '',
        "sections" jsonb NOT NULL DEFAULT '[]'::jsonb,
        "publishedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_lease_template_versions_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_lease_template_versions_template_version" UNIQUE ("templateId", "versionNumber"),
        CONSTRAINT "FK_lease_template_versions_templateId"
          FOREIGN KEY ("templateId") REFERENCES "lease_templates"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_lease_template_versions_ownerId"
      ON "lease_template_versions" ("ownerId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "lease_template_versions"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "lease_template_drafts"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "lease_templates"`);
  }
}
