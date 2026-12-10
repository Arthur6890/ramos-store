/**
 * Importa clubes, escudos e camisas do catálogo do fornecedor para o Payload.
 *
 *   npm run seed:supplier -- --file data/catalog.json --dry-run   # só gera o relatório CSV
 *   npm run seed:supplier -- --file data/catalog.json             # grava no banco do DATABASE_URL
 *   ... --images-dir media   # se o download falhar, usa a cópia local de mesmo nome
 *
 * Upsert pelo supplierId; camisas cadastradas à mão (sem supplierId) não são tocadas.
 * Imagens e escudos só são enviados na criação.
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { createInterface } from 'node:readline/promises'
import { parseArgs } from 'node:util'

import type { Payload } from 'payload'

import {
  planImport,
  toCsv,
  type ExistingData,
  type JerseyPlan,
  type SupplierCatalog,
} from '@/lib/supplier-import/plan'

const MAX_IMAGE_BYTES = 10 * 1024 * 1024
const BATCH = 5

const { values: args } = parseArgs({
  options: {
    file: { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
    out: { type: 'string', default: 'data/import-report.csv' },
    'images-dir': { type: 'string' },
  },
})

function readCatalog(raw: string): SupplierCatalog {
  const parsed = JSON.parse(raw) as SupplierCatalog
  const d = parsed?.data
  if (!d || !Array.isArray(d.leagues) || !Array.isArray(d.teams) || !Array.isArray(d.models))
    throw new Error('Catálogo inválido: esperado { data: { leagues, teams, models } }')
  return parsed
}

async function confirmRemoteDatabase() {
  const host = new URL(process.env.DATABASE_URL!).hostname
  if (['localhost', '127.0.0.1', '[::1]'].includes(host)) return
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await rl.question(`Banco remoto (${host}). Digite IMPORTAR para gravar: `)
  rl.close()
  if (answer.trim() !== 'IMPORTAR') throw new Error('Importação cancelada.')
}

const LOCAL_MIMETYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
}

async function download(url: string): Promise<{ data: Buffer; mimetype: string }> {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) })
  if (!res.ok) throw new Error(`HTTP ${res.status} ao baixar ${url}`)
  const mimetype = res.headers.get('content-type')?.split(';')[0] ?? ''
  if (!mimetype.startsWith('image/')) throw new Error(`Não é imagem (${mimetype}): ${url}`)
  return { data: Buffer.from(await res.arrayBuffer()), mimetype }
}

// Cópia baixada numa importação anterior (ex.: pasta media/ de um teste local).
async function localCopy(base: string): Promise<{ data: Buffer; mimetype: string } | undefined> {
  const mimetype = LOCAL_MIMETYPES[path.extname(base).toLowerCase()]
  if (!args['images-dir'] || !mimetype) return undefined
  const data = await fs.readFile(path.join(args['images-dir'], base)).catch(() => undefined)
  return data && { data, mimetype }
}

async function uploadImage(payload: Payload, url: string, alt: string): Promise<number> {
  const base = path.basename(new URL(url).pathname).replace(/[^\w.-]/g, '_') || 'imagem'
  let image: { data: Buffer; mimetype: string }
  try {
    image = await download(url)
  } catch (e) {
    const copy = await localCopy(base)
    if (!copy) throw e
    image = copy
  }
  const { data, mimetype } = image
  if (data.length > MAX_IMAGE_BYTES) throw new Error(`Imagem maior que 10 MB: ${url}`)

  const media = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype, name: base, size: data.length },
  })
  return media.id
}

async function loadExisting(payload: Payload): Promise<ExistingData & { clubsWithoutLogo: Set<number> }> {
  const clubs = await payload.find({ collection: 'clubs', pagination: false, depth: 0 })
  const jerseys = await payload.find({ collection: 'jerseys', pagination: false, depth: 0 })
  return {
    clubs: clubs.docs.map((c) => ({ id: c.id, name: c.name })),
    clubsWithoutLogo: new Set(clubs.docs.filter((c) => !c.logo).map((c) => c.id)),
    jerseys: jerseys.docs.map((j) => ({ id: j.id, supplierId: j.supplierId })),
  }
}

async function main() {
  if (!args.file) throw new Error('Informe o catálogo: --file data/catalog.json')
  try {
    process.loadEnvFile()
  } catch {
    // sem .env: usa as variáveis já exportadas
  }
  if (!process.env.DATABASE_URL) throw new Error('Defina DATABASE_URL (no .env ou no ambiente).')

  const catalog = readCatalog(await fs.readFile(args.file, 'utf8'))
  // Import dinâmico: o config lê process.env ao ser avaliado, depois do loadEnvFile.
  const { getPayload } = await import('payload')
  const { default: config } = await import('@/payload.config')
  const payload = await getPayload({ config: await config })
  // O pooler do Neon encerra conexões ociosas; sem este listener o pg derruba o processo.
  ;(payload.db as unknown as { pool: import('pg').Pool }).pool.on('error', (e) =>
    console.error('conexão do banco encerrada (o pool reconecta):', e.message),
  )

  const existing = await loadExisting(payload)
  const plan = planImport(catalog, existing)
  await fs.mkdir(path.dirname(args.out), { recursive: true })
  await fs.writeFile(args.out, toCsv(plan), 'utf8')

  const count = (a: string) => plan.jerseys.filter((j) => j.action === a).length
  console.log(
    `Clubes: ${plan.clubs.filter((c) => c.action === 'create').length} novos. ` +
      `Camisas: ${count('create')} novas, ${count('update')} atualizadas, ${count('skip')} ignoradas. ` +
      `Relatório: ${args.out}`,
  )
  if (args['dry-run']) return

  await confirmRemoteDatabase()
  const failures: string[] = []

  const clubIds = new Map<string, number>()
  for (const club of plan.clubs) {
    const needsLogo = club.action === 'create' || existing.clubsWithoutLogo.has(club.existingId!)
    let logo: number | undefined
    if (needsLogo && club.logoUrl) {
      try {
        logo = await uploadImage(payload, club.logoUrl, `Escudo ${club.name}`)
      } catch (e) {
        failures.push(`escudo ${club.name}: ${(e as Error).message}`)
      }
    }
    try {
      if (club.action === 'keep') {
        if (logo) await payload.update({ collection: 'clubs', id: club.existingId!, data: { logo } })
        clubIds.set(club.name, club.existingId!)
      } else {
        const created = await payload.create({
          collection: 'clubs',
          data: { name: club.name, league: club.league, logo },
        })
        clubIds.set(club.name, created.id)
      }
    } catch (e) {
      failures.push(`clube ${club.name}: ${(e as Error).message}`)
    }
  }

  const work = plan.jerseys.filter(
    (j): j is Exclude<JerseyPlan, { action: 'skip' }> => j.action !== 'skip',
  )
  for (let i = 0; i < work.length; i += BATCH) {
    await Promise.all(
      work.slice(i, i + BATCH).map(async (j) => {
        const { imageUrl, description, ...fields } = j.data
        const club = clubIds.get(j.club)
        if (!club) return failures.push(`${j.supplierId} ${fields.name}: clube ${j.club} não foi criado`)
        const data = {
          ...fields,
          ...(description ? { description } : {}),
          supplierId: j.supplierId,
          club,
        }
        let image: number | undefined
        try {
          if (j.action === 'update') {
            await payload.update({ collection: 'jerseys', id: j.existingId!, data })
          } else {
            image = await uploadImage(payload, imageUrl, fields.name)
            await payload.create({ collection: 'jerseys', data: { ...data, images: [{ image }] } })
          }
        } catch (e) {
          failures.push(`${j.supplierId} ${fields.name}: ${(e as Error).message}`)
          // Sem isso a imagem fica órfã e é reenviada a cada nova execução.
          if (image) await payload.delete({ collection: 'media', id: image }).catch(() => {})
        }
      }),
    )
    console.log(`${Math.min(i + BATCH, work.length)}/${work.length}`)
  }

  if (failures.length) {
    console.error(`${failures.length} falhas (rode de novo: o upsert continua de onde parou):`)
    failures.forEach((f) => console.error(' -', f))
    process.exitCode = 1
  }
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e)
    process.exitCode = 1
  })
  .finally(() => setTimeout(() => process.exit(), 100))
