import { describe, expect, it } from 'vitest'

import { parseSupplierModel } from '@/lib/supplier-import/parse'
import { priceFor } from '@/lib/supplier-import/price'
import { planImport, toCsv, type JerseyPlan, type SupplierCatalog } from '@/lib/supplier-import/plan'

const ALTERNATIVOS = 'f1374d47-a28e-4e28-91d1-495d0672bb5b'

function model(id: string, name: string, teamId = 't-fla', extra: object = {}) {
  return { id, name, teamId, collectionId: '', image: `/api/escudos/${id}.jpg`, description: '', sizes: ['P'], price: 9999, active: true, ...extra }
}

type Team = SupplierCatalog['data']['teams'][number]
const dataOf = (j: JerseyPlan) => (j.action === 'skip' ? undefined : j.data)

function catalog(models: ReturnType<typeof model>[], teams: Team[] = []): SupplierCatalog {
  return {
    data: {
      leagues: [
        { id: 'br', name: 'Brasileirão' },
        { id: ALTERNATIVOS, name: 'Alternativos' },
      ],
      teams: [
        { id: 't-fla', name: 'Flamengo ', league: 'br', logo: 'https://media.api-sports.io/127.png', active: true },
        ...teams,
      ],
      models,
    },
  }
}

const empty = { clubs: [], jerseys: [] }

describe('planImport', () => {
  it('cria clube e camisa novos com preço da loja, tamanhos e imagem absoluta', () => {
    const plan = planImport(catalog([model('m1', 'Camisa Flamengo Home 2026/27 - Versão Torcedor')]), empty)

    expect(plan.clubs).toEqual([
      { action: 'create', name: 'Flamengo', league: 'Brasileirão', logoUrl: 'https://media.api-sports.io/127.png' },
    ])
    expect(plan.jerseys).toEqual([
      {
        action: 'create',
        supplierId: 'm1',
        club: 'Flamengo',
        reason: '',
        data: {
          name: 'Camisa Flamengo Home 2026/27',
          fitLine: 'mens',
          edition: 'home',
          season: '2026/27',
          price: 110,
          sizes: ['P', 'M', 'G', 'GG', 'XG'],
          description: '',
          imageUrl: 'https://catalogooesportivo.online/api/escudos/m1.jpg',
        },
      },
    ])
  })

  it('usa tamanhos por linha', () => {
    const plan = planImport(
      catalog([
        model('f', 'Camisa Flamengo Home 2026/27 Feminina'),
        model('k', 'Conjunto Infantil Flamengo Home 2026/27 - Short + Camisa'),
      ]),
      empty,
    )
    expect(plan.jerseys.map((j) => dataOf(j)?.sizes)).toEqual([['P', 'M', 'G', 'GG'], ['Infantil']])
    expect(dataOf(plan.jerseys[1])?.price).toBe(150)
  })

  it('importa times de Alternativos na liga Outros', () => {
    const plan = planImport(
      catalog([model('m1', 'Camisa Ajax Home 2026/27 - Versão Torcedor', 't-alt')], [
        { id: 't-alt', name: 'Ajax', league: ALTERNATIVOS, logo: '', active: true },
      ]),
      empty,
    )
    expect(plan.clubs[1]).toEqual({ action: 'create', name: 'Ajax', league: 'Outros', logoUrl: '' })
    expect(plan.jerseys[0]).toMatchObject({ action: 'create', club: 'Ajax' })
  })

  it('ignora times de liga desconhecida sem criar o clube', () => {
    const plan = planImport(
      catalog([model('m1', 'Camisa Lakers Home 2026', 't-x')], [
        { id: 't-x', name: 'Lakers', league: 'nba', logo: '', active: true },
      ]),
      empty,
    )
    expect(plan.clubs.map((c) => c.name)).toEqual(['Flamengo'])
    expect(plan.jerseys).toEqual([
      { action: 'skip', supplierId: 'm1', club: 'Lakers', name: 'Camisa Lakers Home 2026', reason: 'liga fora do escopo' },
    ])
  })

  it('registra o motivo de modelos ignorados pelo parser', () => {
    const plan = planImport(catalog([model('m1', 'Regata Flamengo 2026')]), empty)
    expect(plan.jerseys[0]).toMatchObject({ action: 'skip', reason: 'regata' })
  })

  it('ignora manga longa quando existe a versão de manga curta', () => {
    const plan = planImport(
      catalog([
        model('curta', 'Camisa Flamengo Home 2026/27 - Versão Torcedor'),
        model('longa', 'Camisa Flamengo Home Manga Longa 2026/27 - Versão Torcedor'),
        model('so-longa', 'Camisa Flamengo Away 2026/27 Manga Longa - Versão Torcedor'),
      ]),
      empty,
    )
    expect(plan.jerseys.map((j) => [j.supplierId, j.action, j.reason])).toEqual([
      ['curta', 'create', ''],
      ['longa', 'skip', 'manga longa (opção na página)'],
      ['so-longa', 'create', ''],
    ])
  })

  it('importa manga longa quando a de manga curta está inativa', () => {
    const plan = planImport(
      catalog([
        model('curta', 'Camisa Flamengo Home 2026/27', 't-fla', { active: false }),
        model('longa', 'Camisa Flamengo Home Manga Longa 2026/27'),
      ]),
      empty,
    )
    expect(plan.jerseys.map((j) => j.action)).toEqual(['skip', 'create'])
  })

  it('reaproveita clube existente pelo nome normalizado e corrige nomes do fornecedor', () => {
    const plan = planImport(
      catalog([], [{ id: 't-stu', name: 'Sttugart ', league: 'br', logo: '', active: true }]),
      { clubs: [{ id: 7, name: 'flamengo' }], jerseys: [] },
    )
    expect(plan.clubs).toEqual([
      { action: 'keep', name: 'flamengo', league: 'Brasileirão', logoUrl: 'https://media.api-sports.io/127.png', existingId: 7 },
      { action: 'create', name: 'Stuttgart', league: 'Brasileirão', logoUrl: '' },
    ])
  })

  it('atualiza camisa existente pelo supplierId', () => {
    const plan = planImport(catalog([model('m1', 'Camisa Flamengo Home 2026/27 - Retrô')]), {
      clubs: [{ id: 7, name: 'Flamengo' }],
      jerseys: [{ id: 50, supplierId: 'm1' }],
    })
    expect(plan.jerseys[0]).toMatchObject({ action: 'update', existingId: 50, data: { price: 160 } })
  })

  it('não mexe em camisa cadastrada à mão (sem supplierId), mesmo parecida', () => {
    const plan = planImport(catalog([model('a', 'Camisa Flamengo Home 2026/27 - Versão Torcedor')]), {
      clubs: [{ id: 7, name: 'Flamengo' }],
      jerseys: [{ id: 50, supplierId: null }],
    })
    expect(plan.jerseys[0]).toMatchObject({ action: 'create', supplierId: 'a' })
  })
})

describe('toCsv', () => {
  it('gera ação, clube, nome e motivo com escape', () => {
    const csv = toCsv({
      clubs: [],
      jerseys: [
        { action: 'skip', supplierId: 'x', club: 'Newell\'s', name: 'Camisa "A", B', reason: 'regata' },
      ],
    })
    expect(csv).toBe('ação,clube,nome,motivo\nskip,Newell\'s,"Camisa ""A"", B",regata\n')
  })
})

describe('priceFor', () => {
  it.each([
    [{ retro: false, fitLine: 'mens' }, 110],
    [{ retro: false, fitLine: 'womens' }, 110],
    [{ retro: true, fitLine: 'mens' }, 160],
    [{ retro: false, fitLine: 'kids' }, 150],
    [{ retro: true, fitLine: 'kids' }, 200],
  ] as const)('%o custa R$ %i', (jersey, expected) => {
    expect(priceFor(jersey)).toBe(expected)
  })
})

describe('parseSupplierModel', () => {
  it('reconhece camisa masculina de torcedor', () => {
    expect(parseSupplierModel('Camisa Real Madrid Home 2026/27 - Versão Torcedor')).toEqual({
      kind: 'jersey',
      name: 'Camisa Real Madrid Home 2026/27',
      fitLine: 'mens',
      edition: 'home',
      season: '2026/27',
      retro: false,
    })
  })

  it('marca retrô e edição especial quando não há Home/Away/Third', () => {
    expect(parseSupplierModel('Camisa Flamengo Centenário 1995 - Retrô')).toMatchObject({
      kind: 'jersey',
      fitLine: 'mens',
      edition: 'especial',
      season: '1995',
      retro: true,
    })
  })

  it('reconhece retrô no meio do nome', () => {
    expect(
      parseSupplierModel('Camisa Retrô Home Santos 2011/12 - Versão Torcedor'),
    ).toMatchObject({ retro: true, edition: 'home', season: '2011/12' })
  })

  it('reconhece feminina', () => {
    expect(parseSupplierModel('Camisa Palmeiras Away 2025/26 Feminina')).toMatchObject({
      fitLine: 'womens',
      edition: 'away',
    })
  })

  it('reconhece conjunto infantil como kids', () => {
    expect(
      parseSupplierModel('Conjunto Infantil Barcelona Third 2025/26 - Short + Camisa'),
    ).toMatchObject({ kind: 'jersey', fitLine: 'kids', edition: 'third', season: '2025/26' })
  })

  it('limpa espaços duplos e o sufixo de torcedor', () => {
    expect(
      parseSupplierModel('Camisa Inter Third 2025/26  - Versão Torcedor'),
    ).toMatchObject({ name: 'Camisa Inter Third 2025/26' })
  })

  it('aceita nome sem temporada', () => {
    expect(parseSupplierModel('Camisa Colo Colo Home - Versão Torcedor')).toMatchObject({
      kind: 'jersey',
      season: '',
    })
  })

  it.each([
    ['Conjunto Treino Flamengo 2025/26 - Meio Zíper', 'treino'],
    ['Regata Lakers Icon', 'regata'],
    ['Camisa Real Madrid EQT Regata 2025/26', 'regata'],
    ['Boné Flamengo', 'tipo desconhecido'],
  ])('ignora %s', (name, reason) => {
    expect(parseSupplierModel(name)).toEqual({ kind: 'skip', reason })
  })
})
