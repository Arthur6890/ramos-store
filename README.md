# Ramos Store

Catálogo online de camisas de time (single-seller, B2C, Brasil). Sem checkout online: o
carrinho vira um Order Request e uma mensagem pré-preenchida de WhatsApp — veja
[CONTEXT.md](./CONTEXT.md) e [docs/adr/](./docs/adr/) para o domínio e as decisões de arquitetura.

Stack: Next.js + TypeScript, Payload CMS 3 (embutido no mesmo app Next), Postgres, MUI +
SASS Modules. Detalhes em [ADR-0002](./docs/adr/0002-payload-embedded-in-nextjs-on-vercel.md)
e [ADR-0003](./docs/adr/0003-mui-with-sass-modules-for-bespoke-ui.md).

## Setup local

1. `cp .env.example .env` e preencha:
   - `DATABASE_URL`: uma connection string Postgres. Duas opções:
     - **Docker**: `docker compose up -d postgres`, então use
       `postgres://postgres:postgres@127.0.0.1:5432/ramos-store` (já é o valor padrão).
     - **Neon**: crie um projeto em [neon.tech](https://neon.tech) e cole a connection string
       fornecida.
   - `PAYLOAD_SECRET`: qualquer string aleatória (já vem preenchida para dev).
   - `NEXT_PUBLIC_SELLER_WHATSAPP_NUMBER`: número do vendedor em E.164 sem "+" (ex:
     `5531999999999`). Usado para montar o link de "Completar pedido".
   - `BLOB_READ_WRITE_TOKEN`: deixe em branco em dev — uploads de imagem caem para disco local.
     Só é necessário em produção na Vercel (ver ADR-0002).
2. `npm install`
3. `npm run dev`
4. Acesse `http://localhost:3000/admin` para criar o primeiro usuário admin, e
   `http://localhost:3000` para a loja.

## Coleções (Payload)

- **Users**: autenticação do admin (só o vendedor, sem contas de cliente).
- **Media**: imagens das Jerseys.
- **Clubs**: nome + `league` (Serie A, Premier League, etc.) — ver [CONTEXT.md](./CONTEXT.md#language).
- **Jerseys**: catálogo — Club, Fit Line, edição, temporada, tamanhos, preço, imagens.
- **OrderRequests** (`order-requests`): snapshot do Cart + status (Pending → Contacted →
  Completed/Cancelled). A sacola cria o pedido por `POST /api/pedido` (com Vercel BotID), que
  recalcula preços e total no servidor; o create público do REST/GraphQL do Payload fica
  fechado. Só o admin lê/atualiza.

## Estrutura do frontend

- `/` — home
- `/catalogo` — catálogo filtrável por Club, Fit Line e League, e busca por texto, tudo via
  query params na mesma rota (ver ADR de filtragem discutido na sessão de grilling).
- `/jerseys/[id]` — página de produto, escolha de tamanho/quantidade.
- `/carrinho` — carrinho (estado client-side/localStorage), cria o Order Request e
  redireciona para o WhatsApp do vendedor.

## Testes e CI

- `npm run test:int`: Vitest (regras de preço, mensagem do WhatsApp, busca, pedido e controle
  de acesso). Os testes que usam o banco rodam contra o `DATABASE_URL` do `.env`.
- `npm run test:e2e`: Playwright, home e compra completa (catálogo → sacola → WhatsApp) e o
  admin. Num Postgres vazio, rode antes `npm run payload -- migrate` e `npm run seed:test`
  (uma camisa de teste; recusa bancos do Neon).
- O CI (`.github/workflows/ci.yml`) roda lint, typecheck, build, `seed:test`, `test:int` e
  `test:e2e` em todo PR e push na `main`, com um Postgres temporário no próprio job.

## Migrations

O projeto usa migrations do Payload (`src/migrations/`) em vez de deixar o schema ser
sincronizado automaticamente — isso é obrigatório em produção (o Postgres da Vercel/Neon não
faz "push" de schema sozinho) e, a partir do momento em que existe uma migration, o modo dev
local também para de fazer push automático.

Depois de mudar um campo/coleção do Payload:

```bash
npm run payload -- migrate:create <nome-da-migration>
npm run payload -- migrate
```

Isso aplica a migration no Postgres local (`DATABASE_URL` do `.env`). Pra aplicar em produção,
repita o `migrate` apontando `DATABASE_URL` pra connection string do Neon (ex: via
`vercel env pull .env.vercel-prod --environment=production` e um `DATABASE_URL=... npm run
payload -- migrate`), ou rode como parte do processo de deploy.

## Importar o catálogo do fornecedor

Clubes, escudos e camisas vêm do catálogo do fornecedor (catalogooesportivo.online). O comando
copia tudo pro nosso banco e Blob: o site nunca consulta o fornecedor.

1. Salve o JSON do catálogo (`{ "data": { leagues, teams, models, ... } }`) em `data/catalog.json`
   (a pasta `data/` é ignorada pelo git). O Cloudflare do fornecedor bloqueia script: pegue pelo navegador.
2. Simule e revise o relatório `data/import-report.csv` (ação, clube, nome, motivo):
   ```bash
   npm run seed:supplier -- --file data/catalog.json --dry-run
   ```
3. Importe. Em banco remoto o comando pede pra digitar `IMPORTAR`:
   ```bash
   npm run seed:supplier -- --file data/catalog.json
   ```

Regras (detalhes em `docs/ROADMAP.md`, Fase 1):

- Preço sempre pela regra da loja (`src/lib/supplier-import/price.ts`), nunca o do fornecedor.
- Ficam de fora: conjuntos de treino, regatas, modelos inativos e a manga longa que tem versão de manga curta.
- Times de "Alternativos" entram na liga "Outros".
- Re-executável: casa camisas pelo `supplierId`. Modelo novo é criado; existente tem nome, edição,
  temporada, tamanhos, preço e descrição atualizados (a foto não). Edições feitas no admin nesses
  campos são sobrescritas. Camisas cadastradas à mão (sem `supplierId`) nunca são tocadas, e
  modelos que saíram do catálogo continuam na loja.
- Com `BLOB_READ_WRITE_TOKEN` as imagens vão pro Vercel Blob; sem ele, pra `media/` local. Pra
  testar numa branch do Neon sem sujar o Blob de produção: `BLOB_READ_WRITE_TOKEN= npm run seed:supplier ...`.
- Falhas (imagem 404 etc.) são listadas no fim; rodar de novo tenta o que faltou, inclusive escudos.
- Desde 2026-12-10 o fornecedor responde 401 pras imagens que hospeda em `/api/escudos/` (as do
  Shopify seguem abertas). `--images-dir media` usa a cópia local de mesmo nome quando o download
  falha (ex.: a pasta `media/` de uma importação de teste feita sem `BLOB_READ_WRITE_TOKEN`).

## Deploy (Vercel)

O banco de produção é um Neon provisionado via Vercel Marketplace (`vercel integration add
neon`), que já injeta `DATABASE_URL` e as demais variáveis `POSTGRES_*`/`PG*` automaticamente —
não copie a `DATABASE_URL` do `.env` local pro painel da Vercel. `PAYLOAD_SECRET` e
`BLOB_READ_WRITE_TOKEN` (Vercel Blob) precisam ser configurados manualmente nas Environment
Variables do projeto. Depois de mudar variáveis de ambiente, é preciso um novo deploy
(`vercel --prod`) para elas valerem — Functions já publicadas não recarregam env vars sozinhas.
