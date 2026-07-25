import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1784964212140 implements MigrationInterface {
    name = 'InitialMigration1784964212140'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."submission_status_enum" AS ENUM('PENDING', 'APPROVED', 'REJECTED')`);
        await queryRunner.query(`CREATE TYPE "public"."submission_decision_enum" AS ENUM('ACCEPTED', 'REJECTED', 'WAITLISTED', 'PENDING')`);
        await queryRunner.query(`CREATE TABLE "submission" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "link" character varying, "fileName" character varying, "timeTaken" character varying, "notes" character varying, "challenges" character varying, "status" "public"."submission_status_enum" NOT NULL DEFAULT 'PENDING', "score" integer, "submissionDate" TIMESTAMP, "decision" "public"."submission_decision_enum" NOT NULL DEFAULT 'PENDING', "reviewNote" character varying, "candidateId" uuid NOT NULL, "briefId" uuid NOT NULL, CONSTRAINT "PK_7faa571d0e4a7076e85890c9bd0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "candidate" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "email" character varying NOT NULL, "briefId" uuid NOT NULL, CONSTRAINT "UQ_80e766f22573be71b86b2f05371" UNIQUE ("email"), CONSTRAINT "PK_b0ddec158a9a60fbc785281581b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "brief" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "content" text NOT NULL, "city" character varying NOT NULL, "role" character varying NOT NULL, CONSTRAINT "PK_127657d07cd4734cff26bad2f02" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "audit_logs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "action" character varying NOT NULL, "performedBy" character varying NOT NULL, "performedByType" character varying NOT NULL, "submissionId" character varying, "metadata" jsonb, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_1bb179d048bbc581caa3b013439" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "recruiter" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "name" character varying NOT NULL, "password" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_ec6610f232573009dfecae5bdf3" UNIQUE ("email"), CONSTRAINT "PK_e10c71ef86a9be2a6aead8eadfa" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "submission" ADD CONSTRAINT "FK_5ce8849f113570049a684b7e899" FOREIGN KEY ("candidateId") REFERENCES "candidate"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "submission" ADD CONSTRAINT "FK_818e8459cab557fec4fff0e5d7d" FOREIGN KEY ("briefId") REFERENCES "brief"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "candidate" ADD CONSTRAINT "FK_ec8446272184df09b0597ef0f7a" FOREIGN KEY ("briefId") REFERENCES "brief"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "candidate" DROP CONSTRAINT "FK_ec8446272184df09b0597ef0f7a"`);
        await queryRunner.query(`ALTER TABLE "submission" DROP CONSTRAINT "FK_818e8459cab557fec4fff0e5d7d"`);
        await queryRunner.query(`ALTER TABLE "submission" DROP CONSTRAINT "FK_5ce8849f113570049a684b7e899"`);
        await queryRunner.query(`DROP TABLE "recruiter"`);
        await queryRunner.query(`DROP TABLE "audit_logs"`);
        await queryRunner.query(`DROP TABLE "brief"`);
        await queryRunner.query(`DROP TABLE "candidate"`);
        await queryRunner.query(`DROP TABLE "submission"`);
        await queryRunner.query(`DROP TYPE "public"."submission_decision_enum"`);
        await queryRunner.query(`DROP TYPE "public"."submission_status_enum"`);
    }

}
