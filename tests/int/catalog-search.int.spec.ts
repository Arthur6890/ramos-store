import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { catalogSearchWhere, normalizeSearch } from '@/lib/catalog-search'
import config from '@/payload.config'

// Roda contra o banco do .env (local ou CI); cria clubes e camisas de teste e apaga no fim.
let payload: Payload
const clubIds: number[] = []
const jerseyIds: Record<string, number> = {}

async function createJersey(key: string, name: string, club: number, image: number) {
  const doc = await payload.create({
    collection: 'jerseys',
    data: { name, club, fitLine: 'mens', edition: 'home', price: 1, sizes: ['M'], images: [{ image }] },
  })
  jerseyIds[key] = doc.id
}

/** Busca como o catálogo, só dentro dos clubes criados aqui. */
async function search(q: string) {
  const { docs: clubs } = await payload.find({ collection: 'clubs', pagination: false, depth: 0 })
  const where = await catalogSearchWhere(payload, q, clubs)
  const { docs } = await payload.find({
    collection: 'jerseys',
    depth: 0,
    pagination: false,
    where: { and: [where, { club: { in: clubIds } }] },
  })
  return docs.map((d) => d.id).sort()
}

async function removeFixtures() {
  const fixtureClubs = { name: { like: 'Busca Teste' } }
  const { docs } = await payload.find({ collection: 'clubs', where: fixtureClubs, depth: 0, pagination: false })
  if (!docs.length) return
  await payload.delete({ collection: 'jerseys', where: { club: { in: docs.map((c) => c.id) } } })
  await payload.delete({ collection: 'clubs', where: fixtureClubs })
}

describe('busca do catálogo', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await removeFixtures() // sobras de uma execução interrompida
    const { docs: media } = await payload.find({ collection: 'media', limit: 1, depth: 0 })
    if (!media[0]) throw new Error('O banco de teste precisa de pelo menos uma imagem em media.')

    const cruzeiro = await payload.create({ collection: 'clubs', data: { name: 'Cruzeiro Busca Teste', league: 'Teste' } })
    const outro = await payload.create({ collection: 'clubs', data: { name: 'Outro Busca Teste', league: 'Teste' } })
    clubIds.push(cruzeiro.id, outro.id)

    await createJersey('cruzeiroRetro', 'Cruzeiro Busca Retrô 1993', cruzeiro.id, media[0].id)
    await createJersey('retroSemClubeNoNome', 'Camisa Azul RETRÔ', cruzeiro.id, media[0].id)
    await createJersey('cruzeiroAtual', 'Cruzeiro Busca Home 2025', cruzeiro.id, media[0].id)
    await createJersey('outroRetro', 'Outro Retrô 1970', outro.id, media[0].id)
    await createJersey('curinga', 'Camisa 100%_off', outro.id, media[0].id)
  }, 120_000)

  afterAll(() => removeFixtures(), 120_000)

  it('normaliza acento e maiúscula', () => {
    expect(normalizeSearch('Retrô São PAULO Ñ')).toBe('retro sao paulo n')
  })

  it('"retro" acha as camisas "Retrô", sem diferenciar maiúscula', async () => {
    expect(await search('retro')).toEqual(
      [jerseyIds.cruzeiroRetro, jerseyIds.retroSemClubeNoNome, jerseyIds.outroRetro].sort(),
    )
  })

  it('"cruzeiro retrô" acha as retrô do Cruzeiro, pelo nome da camisa ou do clube', async () => {
    expect(await search('cruzeiro retrô')).toEqual(
      [jerseyIds.cruzeiroRetro, jerseyIds.retroSemClubeNoNome].sort(),
    )
  })

  it('palavra que não aparece em lugar nenhum não acha nada', async () => {
    expect(await search('cruzeiro xyzinexistente')).toEqual([])
  })

  it('trata % e _ como texto, não como curinga', async () => {
    expect(await search('100%_')).toEqual([jerseyIds.curinga])
    expect(await search('%')).toEqual([jerseyIds.curinga])
  })
})
