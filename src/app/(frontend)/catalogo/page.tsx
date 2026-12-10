import { redirect } from 'next/navigation'
import type { Where } from 'payload'

import { AskUs } from '@/components/AskUs'
import { CatalogFilters } from '@/components/CatalogFilters'
import { CatalogPagination } from '@/components/CatalogPagination'
import { JerseyCard } from '@/components/JerseyCard'
import { RisoText } from '@/components/RisoText'
import { toCardData } from '@/lib/format'
import { getPayloadClient } from '@/lib/payload'

import styles from './catalogo.module.scss'

const PAGE_SIZE = 24

type CatalogoPageProps = {
  searchParams: Promise<{
    club?: string
    fitLine?: string
    league?: string
    q?: string
    page?: string
  }>
}

export default async function CatalogoPage({ searchParams }: CatalogoPageProps) {
  const params = await searchParams
  const payload = await getPayloadClient()

  const { docs: allClubs } = await payload.find({
    collection: 'clubs',
    depth: 0,
    pagination: false,
    sort: 'name',
    select: { name: true, league: true },
  })

  const leagues = Array.from(new Set(allClubs.map((c) => c.league))).sort()

  const selectedFitLines = params.fitLine?.split(',').filter(Boolean) ?? []
  const selectedLeagues = params.league?.split(',').filter(Boolean) ?? []
  const selectedClubIds = params.club?.split(',').filter(Boolean) ?? []
  const q = params.q?.trim()
  const page = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1)

  let clubIdsInScope = allClubs.map((c) => String(c.id))
  if (selectedLeagues.length) {
    clubIdsInScope = allClubs
      .filter((c) => selectedLeagues.includes(c.league))
      .map((c) => String(c.id))
  }
  if (selectedClubIds.length) {
    clubIdsInScope = clubIdsInScope.filter((id) => selectedClubIds.includes(id))
  }

  const and: Where[] = [{ club: { in: clubIdsInScope } }]
  if (selectedFitLines.length) and.push({ fitLine: { in: selectedFitLines } })

  if (q) {
    const matchingClubIds = allClubs
      .filter((c) => c.name.toLowerCase().includes(q.toLowerCase()))
      .map((c) => String(c.id))
    and.push({
      or: [{ name: { contains: q } }, { club: { in: matchingClubIds } }],
    })
  }

  const result = await payload.find({
    collection: 'jerseys',
    where: { and },
    depth: 2,
    limit: PAGE_SIZE,
    page,
    // Newest season first, alphabetical inside it, so page 1 spans many clubs.
    sort: ['-season', 'name'],
  })

  if (result.totalDocs > 0 && page > result.totalPages) {
    // A stale shared link past the last page goes to the last page instead of an empty grid.
    const next = new URLSearchParams(
      Object.entries(params).filter((e): e is [string, string] => typeof e[1] === 'string'),
    )
    next.set('page', String(result.totalPages))
    redirect(`/catalogo?${next.toString()}`)
  }

  const cards = result.docs.map(toCardData)
  const filtered = Boolean(
    q || selectedFitLines.length || selectedLeagues.length || selectedClubIds.length,
  )
  const countLabel = `${result.totalDocs.toLocaleString('pt-BR')} ${result.totalDocs === 1 ? 'camisa' : 'camisas'}`

  return (
    <>
      <div className={styles.page}>
        <header className={styles.head}>
          <RisoText as="h1" className={styles.heading}>
            Catálogo
          </RisoText>
          <p className={styles.count} aria-live="polite">
            {filtered ? `${countLabel} com esses filtros` : countLabel}
            {result.totalPages > 1 && ` · página ${result.page} de ${result.totalPages}`}
          </p>
        </header>

        <div className={styles.layout}>
          <CatalogFilters
            leagues={leagues}
            clubs={allClubs.map((c) => ({ id: String(c.id), name: c.name, league: c.league }))}
          />

          <div className={styles.results}>
            {cards.length === 0 ? (
              <div className={styles.empty}>
                <p className={styles.emptyTitle}>Nenhuma camisa com esses filtros.</p>
                <p>
                  Tente tirar um filtro ou buscar por outro nome. Se não achar, chame a gente no
                  WhatsApp abaixo.
                </p>
              </div>
            ) : (
              <ul className={styles.grid}>
                {cards.map((jersey, i) => (
                  <li key={jersey.id}>
                    <JerseyCard jersey={jersey} priority={i < 4} />
                  </li>
                ))}
              </ul>
            )}

            {result.totalPages > 1 && (
              <CatalogPagination page={result.page ?? 1} totalPages={result.totalPages} />
            )}
          </div>
        </div>
      </div>
      <AskUs compact />
    </>
  )
}
