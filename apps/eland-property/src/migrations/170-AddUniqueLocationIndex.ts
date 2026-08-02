import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueLocationIndex170 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Clean up potential existing duplicates before creating constraint
    await queryRunner.query(`
      DELETE FROM locations a USING locations b
      WHERE a.id < b.id 
        AND LOWER(a."streetNo") = LOWER(b."streetNo") 
        AND LOWER(a."streetName") = LOWER(b."streetName") 
        AND a.zipcode = b.zipcode;
    `);

    // 2. Drop old index if it exists
    await queryRunner.query(`
      DROP INDEX IF EXISTS unique_physical_location;
    `);

    // 3. Create the robust unique index using COALESCE
    await queryRunner.query(`
      CREATE UNIQUE INDEX unique_physical_location ON locations (
        LOWER("streetNo"),
        LOWER("streetName"),
        zipcode,
        "cityId",
        COALESCE(LOWER("aptNo"), ''),
        COALESCE(LOWER("unitNo"), ''),
        COALESCE(LOWER("suiteNo"), '')
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Rollback logic
    await queryRunner.query(`
      DROP INDEX IF EXISTS unique_physical_location;
    `);
  }
}