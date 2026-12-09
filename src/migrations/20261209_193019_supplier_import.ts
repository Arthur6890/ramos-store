import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_jerseys_sizes" ADD VALUE 'Infantil';
  ALTER TYPE "public"."enum_jerseys_edition" ADD VALUE 'especial';
  ALTER TABLE "jerseys" ALTER COLUMN "season" DROP NOT NULL;
  ALTER TABLE "jerseys" ADD COLUMN "supplier_id" varchar;
  CREATE UNIQUE INDEX "jerseys_supplier_id_idx" ON "jerseys" USING btree ("supplier_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "jerseys_sizes" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_jerseys_sizes";
  CREATE TYPE "public"."enum_jerseys_sizes" AS ENUM('PP', 'P', 'M', 'G', 'GG', 'XG');
  ALTER TABLE "jerseys_sizes" ALTER COLUMN "value" SET DATA TYPE "public"."enum_jerseys_sizes" USING "value"::"public"."enum_jerseys_sizes";
  ALTER TABLE "jerseys" ALTER COLUMN "edition" SET DATA TYPE text;
  DROP TYPE "public"."enum_jerseys_edition";
  CREATE TYPE "public"."enum_jerseys_edition" AS ENUM('home', 'away', 'third');
  ALTER TABLE "jerseys" ALTER COLUMN "edition" SET DATA TYPE "public"."enum_jerseys_edition" USING "edition"::"public"."enum_jerseys_edition";
  DROP INDEX "jerseys_supplier_id_idx";
  ALTER TABLE "jerseys" ALTER COLUMN "season" SET NOT NULL;
  ALTER TABLE "jerseys" DROP COLUMN "supplier_id";`)
}
