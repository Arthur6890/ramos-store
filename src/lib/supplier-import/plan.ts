import type { Jersey } from '@/payload-types'

import { parseSupplierModel, type Edition, type FitLine } from './parse'
import { priceFor } from './price'

export const SUPPLIER_ORIGIN = 'https://catalogooesportivo.online'

export type SupplierCatalog = {
  data: {
    leagues: { id: string; name: string }[]
    teams: { id: string; name: string; league: string; logo: string; active: boolean }[]
    models: {
      id: string
      name: string
      teamId: string
      image: string
      description: string
      active: boolean
    }[]
  }
}

type Id = number

export type ExistingData = {
  clubs: { id: Id; name: string }[]
  jerseys: {
    id: Id
    supplierId?: string | null
    club: string
    edition: string
    fitLine: string
    season: string
  }[]
}

export type ClubPlan = {
  action: 'create' | 'keep'
  name: string
  league: string
  logoUrl: string
  existingId?: Id
}

export type JerseyData = {
  name: string
  fitLine: FitLine
  edition: Edition
  season: string
  price: number
  sizes: NonNullable<Jersey['sizes']>
  description: string
  imageUrl: string
}

export type JerseyPlan =
  | { action: 'create' | 'update'; supplierId: string; club: string; reason: ''; data: JerseyData; existingId?: Id }
  | { action: 'skip'; supplierId: string; club: string; name: string; reason: string }

export type ImportPlan = { clubs: ClubPlan[]; jerseys: JerseyPlan[] }

// Erros de digitação no cadastro do fornecedor (chave: nome normalizado).
const CLUB_NAME_FIXES: Record<string, string> = {
  sttugart: 'Stuttgart',
  'notingham forest': 'Nottingham Forest',
  newcastle: 'Newcastle',
  'viroria guimaraes': 'Vitória Guimarães',
  'derby country': 'Derby County',
  'rayo valecano': 'Rayo Vallecano',
  'borussia monchegladach': 'Borussia Mönchengladbach',
  'newlls old boys': "Newell's Old Boys",
  'athletico - pr': 'Athletico-PR',
}

const SIZES: Record<FitLine, JerseyData['sizes']> = {
  mens: ['P', 'M', 'G', 'GG', 'XG'],
  womens: ['P', 'M', 'G', 'GG'],
  kids: ['Infantil'],
}

// "Alternativos" no fornecedor são clubes de ligas que ele não separa (Ajax, Celtic, Al-Nassr...).
const LEAGUE_RENAMES: Record<string, string> = { 'f1374d47-a28e-4e28-91d1-495d0672bb5b': 'Outros' }

export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()

const absolute = (url: string) => (url.startsWith('/') ? SUPPLIER_ORIGIN + url : url)

const withoutLongSleeve = (name: string) => normalize(name.replace(/Manga Longa/i, ''))

export function planImport(catalog: SupplierCatalog, existing: ExistingData): ImportPlan {
  const { leagues, teams, models } = catalog.data
  const leagueName = new Map(leagues.map((l) => [l.id, LEAGUE_RENAMES[l.id] ?? l.name]))
  const existingClubs = new Map(existing.clubs.map((c) => [normalize(c.name), c]))

  // Clubes: um por nome corrigido/normalizado (o fornecedor tem times duplicados).
  const clubs = new Map<string, ClubPlan>()
  const clubOfTeam = new Map<string, string>()
  const teamsInScope = new Set<string>()
  for (const team of teams) {
    const fixed = CLUB_NAME_FIXES[normalize(team.name)] ?? team.name.trim()
    const key = normalize(fixed)
    clubOfTeam.set(team.id, fixed)
    const league = leagueName.get(team.league)
    if (!league) continue
    teamsInScope.add(team.id)
    if (clubs.has(key)) continue
    const found = existingClubs.get(key)
    clubs.set(
      key,
      found
        ? { action: 'keep', name: found.name, league, logoUrl: absolute(team.logo), existingId: found.id }
        : { action: 'create', name: fixed, league, logoUrl: absolute(team.logo) },
    )
  }
  const shortSleeve = new Set(
    models.filter((m) => !/Manga Longa/i.test(m.name)).map((m) => `${m.teamId}|${normalize(m.name)}`),
  )

  const bySupplierId = new Map(existing.jerseys.filter((j) => j.supplierId).map((j) => [j.supplierId!, j]))
  const legacy = existing.jerseys.filter((j) => !j.supplierId)
  const claimed = new Set<Id>()

  const jerseys = models.map((m): JerseyPlan => {
    const clubName = clubOfTeam.get(m.teamId) ?? '?'
    const skip = (reason: string): JerseyPlan => ({
      action: 'skip',
      supplierId: m.id,
      club: clubName,
      name: m.name.trim(),
      reason,
    })

    if (!m.active) return skip('inativo')
    if (!teamsInScope.has(m.teamId)) return skip('liga fora do escopo')
    if (/Manga Longa/i.test(m.name) && shortSleeve.has(`${m.teamId}|${withoutLongSleeve(m.name)}`))
      return skip('manga longa (opção na página)')

    const parsed = parseSupplierModel(m.name)
    if (parsed.kind === 'skip') return skip(parsed.reason)

    const club = clubs.get(normalize(clubName))!
    const data: JerseyData = {
      name: parsed.name,
      fitLine: parsed.fitLine,
      edition: parsed.edition,
      season: parsed.season,
      price: priceFor(parsed),
      sizes: SIZES[parsed.fitLine],
      description: m.description.trim(),
      imageUrl: absolute(m.image),
    }

    const match =
      bySupplierId.get(m.id) ??
      legacy.find(
        (j) =>
          !claimed.has(j.id) &&
          normalize(j.club) === normalize(club.name) &&
          j.edition === data.edition &&
          j.fitLine === data.fitLine &&
          j.season === data.season,
      )
    if (match) {
      claimed.add(match.id)
      return { action: 'update', supplierId: m.id, club: club.name, reason: '', data, existingId: match.id }
    }
    return { action: 'create', supplierId: m.id, club: club.name, reason: '', data }
  })

  return { clubs: [...clubs.values()], jerseys }
}

const csvField = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

export function toCsv(plan: ImportPlan): string {
  const rows = [
    ['ação', 'clube', 'nome', 'motivo'],
    ...plan.clubs.map((c) => [`clube:${c.action}`, c.name, '', '']),
    ...plan.jerseys.map((j) => [j.action, j.club, j.action === 'skip' ? j.name : j.data.name, j.reason]),
  ]
  return rows.map((r) => r.map(csvField).join(',')).join('\n') + '\n'
}
