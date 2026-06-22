import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialMigration1680000000000 implements MigrationInterface {
  name = 'InitialMigration1680000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "clients" (
      "id" BIGSERIAL PRIMARY KEY,
      "name" VARCHAR(255) NOT NULL,
      "document" VARCHAR(30) NOT NULL,
      "status" VARCHAR(20) NOT NULL,
      "createdat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);

    await queryRunner.query(`CREATE TABLE "transporttypes" (
      "id" BIGSERIAL PRIMARY KEY,
      "description" VARCHAR(255) NOT NULL,
      "status" VARCHAR(20) NOT NULL,
      "createdat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);

    await queryRunner.query(`CREATE TABLE "clienttransporttypes" (
      "clientid" BIGINT NOT NULL,
      "transporttypeid" BIGINT NOT NULL,
      PRIMARY KEY ("clientid", "transporttypeid"),
      CONSTRAINT "fk_ctt_client" FOREIGN KEY ("clientid") REFERENCES "clients"("id"),
      CONSTRAINT "fk_ctt_transporttype" FOREIGN KEY ("transporttypeid") REFERENCES "transporttypes"("id")
    )`);

    await queryRunner.query(`CREATE TABLE "items" (
      "id" BIGSERIAL PRIMARY KEY,
      "sku" VARCHAR(100) NOT NULL UNIQUE,
      "description" VARCHAR(255) NOT NULL,
      "unit" INTEGER NOT NULL,
      "status" VARCHAR(20) NOT NULL,
      "createdat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);

    await queryRunner.query(`CREATE TABLE "salesorders" (
      "id" BIGSERIAL PRIMARY KEY,
      "clientid" BIGINT NOT NULL,
      "transporttypeid" BIGINT NOT NULL,
      "status" VARCHAR(20) NOT NULL,
      "observation" TEXT,
      "createdat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "fk_salesorder_client" FOREIGN KEY ("clientid") REFERENCES "clients"("id"),
      CONSTRAINT "fk_salesorder_transporttype" FOREIGN KEY ("transporttypeid") REFERENCES "transporttypes"("id")
    )`);

    await queryRunner.query(`CREATE TABLE "salesorderitems" (
      "id" BIGSERIAL PRIMARY KEY,
      "salesorderid" BIGINT NOT NULL,
      "itemid" BIGINT NOT NULL,
      "quantity" NUMERIC(18,2) NOT NULL,
      "createdat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "fk_soi_salesorder" FOREIGN KEY ("salesorderid") REFERENCES "salesorders"("id"),
      CONSTRAINT "fk_soi_item" FOREIGN KEY ("itemid") REFERENCES "items"("id")
    )`);

    await queryRunner.query(`CREATE TABLE "deliveryschedules" (
      "id" BIGSERIAL PRIMARY KEY,
      "salesorderid" BIGINT NOT NULL,
      "deliverydate" DATE NOT NULL,
      "windowsstart" TIME NOT NULL,
      "windowend" TIME NOT NULL,
      "confirmed" BOOLEAN NOT NULL DEFAULT FALSE,
      "createdat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "fk_delivery_salesorder" FOREIGN KEY ("salesorderid") REFERENCES "salesorders"("id")
    )`);

    await queryRunner.query(`CREATE TABLE "auditlogs" (
      "id" BIGSERIAL PRIMARY KEY,
      "entityname" VARCHAR(100) NOT NULL,
      "entityid" BIGINT NOT NULL,
      "action" VARCHAR(50) NOT NULL,
      "oldvalue" JSONB,
      "newvalue" JSONB,
      "createdat" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);

    await queryRunner.query(`CREATE INDEX "idx_clients_document" ON "clients"("document")`);
    await queryRunner.query(`CREATE INDEX "idx_salesorders_client" ON "salesorders"("clientid")`);
    await queryRunner.query(`CREATE INDEX "idx_salesorders_transporttype" ON "salesorders"("transporttypeid")`);
    await queryRunner.query(`CREATE INDEX "idx_salesorderitems_salesorder" ON "salesorderitems"("salesorderid")`);
    await queryRunner.query(`CREATE INDEX "idx_salesorderitems_item" ON "salesorderitems"("itemid")`);
    await queryRunner.query(`CREATE INDEX "idx_deliveryschedules_salesorder" ON "deliveryschedules"("salesorderid")`);
    await queryRunner.query(`CREATE INDEX "idx_deliveryschedules_deliverydate" ON "deliveryschedules"("deliverydate")`);
    await queryRunner.query(`CREATE INDEX "idx_auditlogs_entity" ON "auditlogs"("entityname","entityid")`);
    await queryRunner.query(`CREATE INDEX "idx_auditlogs_createdat" ON "auditlogs"("createdat")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_auditlogs_createdat"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_auditlogs_entity"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_deliveryschedules_deliverydate"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_deliveryschedules_salesorder"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_salesorderitems_item"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_salesorderitems_salesorder"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_salesorders_transporttype"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_salesorders_client"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_clients_document"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "auditlogs"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "deliveryschedules"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "salesorderitems"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "salesorders"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "items"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "clienttransporttypes"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "transporttypes"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "clients"`);
  }
}
