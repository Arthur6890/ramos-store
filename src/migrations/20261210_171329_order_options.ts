import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "order_requests_items" ADD COLUMN "versao_jogador" boolean DEFAULT false;
  ALTER TABLE "order_requests_items" ADD COLUMN "manga_longa" boolean DEFAULT false;
  ALTER TABLE "order_requests_items" ADD COLUMN "patch" boolean DEFAULT false;
  ALTER TABLE "order_requests_items" ADD COLUMN "personalizacao_nome" varchar;
  ALTER TABLE "order_requests_items" ADD COLUMN "personalizacao_numero" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "order_requests_items" DROP COLUMN "versao_jogador";
  ALTER TABLE "order_requests_items" DROP COLUMN "manga_longa";
  ALTER TABLE "order_requests_items" DROP COLUMN "patch";
  ALTER TABLE "order_requests_items" DROP COLUMN "personalizacao_nome";
  ALTER TABLE "order_requests_items" DROP COLUMN "personalizacao_numero";`)
}
