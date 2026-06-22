import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddActorNameToAuditLogs1719000000000 implements MigrationInterface {
  name = 'AddActorNameToAuditLogs1719000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "auditlogs" ADD COLUMN IF NOT EXISTS "actorname" VARCHAR(150) NOT NULL DEFAULT 'Sistema'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "auditlogs" DROP COLUMN IF EXISTS "actorname"`);
  }
}
