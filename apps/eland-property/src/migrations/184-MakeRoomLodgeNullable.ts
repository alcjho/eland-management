import type { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeRoomLodgeNullable1840000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "rooms"
      ALTER COLUMN "lodge_id" DROP NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "rooms" AS room
      SET "lodge_id" = (
        SELECT lodge.id
        FROM "lodges" AS lodge
        WHERE lodge."propertyId" = room."propertyId"
        LIMIT 1
      )
      WHERE room."lodge_id" IS NULL
    `);

    await queryRunner.query(`
      DELETE FROM "rooms"
      WHERE "lodge_id" IS NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "rooms"
      ALTER COLUMN "lodge_id" SET NOT NULL
    `);
  }
}
