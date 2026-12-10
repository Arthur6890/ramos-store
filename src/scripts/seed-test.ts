/**
 * Dados mínimos para os testes (CI ou um Postgres local vazio): um clube e uma camisa da
 * temporada atual, com tamanhos e imagem. Rodar de novo não duplica nada.
 *
 *   npm run seed:test
 *
 * Recusa bancos do Neon: produção e o branch de teste já têm o catálogo real.
 */
import path from 'node:path'

export const TEST_CLUB = 'Clube Teste'
export const TEST_SUPPLIER_ID = 'seed-test-home'

async function main() {
  try {
    process.loadEnvFile()
  } catch {
    // sem .env: usa as variáveis já exportadas (CI)
  }
  const url = process.env.DATABASE_URL ?? ''
  if (!url) throw new Error('Defina DATABASE_URL.')
  if (/neon\.tech/.test(url)) throw new Error('seed:test só roda em Postgres local ou de CI, nunca no Neon.')

  // Import dinâmico: o config lê process.env ao ser avaliado, depois do loadEnvFile.
  const { getPayload } = await import('payload')
  const { default: config } = await import('@/payload.config')
  const payload = await getPayload({ config: await config })

  const year = new Date().getFullYear()
  const season = `${year}/${String(year + 1).slice(2)}`

  const club =
    (await payload.find({ collection: 'clubs', where: { name: { equals: TEST_CLUB } }, limit: 1 })).docs[0] ??
    (await payload.create({ collection: 'clubs', data: { name: TEST_CLUB, league: 'Brasileirão' } }))

  const existing = await payload.find({
    collection: 'jerseys',
    where: { supplierId: { equals: TEST_SUPPLIER_ID } },
    limit: 1,
  })
  if (existing.docs.length) {
    console.log(`seed:test: já existe (camisa ${existing.docs[0].id}).`)
    return
  }

  const image = await payload.create({
    collection: 'media',
    data: { alt: `Camisa ${TEST_CLUB}` },
    filePath: path.resolve(process.cwd(), 'public/logo-oficial.png'),
  })
  const jersey = await payload.create({
    collection: 'jerseys',
    data: {
      name: `Camisa ${TEST_CLUB} Home ${season}`,
      club: club.id,
      fitLine: 'mens',
      edition: 'home',
      season,
      price: 110,
      sizes: ['P', 'M', 'G'],
      images: [{ image: image.id }],
      supplierId: TEST_SUPPLIER_ID,
    },
  })
  console.log(`seed:test: clube ${club.id}, camisa ${jersey.id}.`)
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e)
    process.exitCode = 1
  })
  .finally(() => setTimeout(() => process.exit(), 100))
