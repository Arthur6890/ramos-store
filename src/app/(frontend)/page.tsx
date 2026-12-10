import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import Link from 'next/link'

import { AskUs } from '@/components/AskUs'
import { FeaturedJerseys } from '@/components/FeaturedJerseys'
import { HowItWorks } from '@/components/HowItWorks'
import { RisoText } from '@/components/RisoText'
import { Testimonials } from '@/components/Testimonials'
import { formatBRL, toCardData } from '@/lib/format'
import { getPayloadClient } from '@/lib/payload'
import { BASE_PRICE } from '@/lib/supplier-import/price'

import styles from './home.module.scss'

// Reads Jerseys/Testimonials straight from Payload; without this, Next.js
// statically freezes the homepage at build time and new content added via
// the admin never shows up until the next deploy.
export const dynamic = 'force-dynamic'

const HERO_CLUB = 'Cruzeiro'

export default async function HomePage() {
  const payload = await getPayloadClient()

  const [current, latest, clubs, testimonials] = await Promise.all([
    // The hero shows the newest Cruzeiro shirt (the store's own club), current home kit.
    payload.find({
      collection: 'jerseys',
      depth: 2,
      limit: 1,
      where: {
        and: [
          { 'club.name': { equals: HERO_CLUB } },
          { fitLine: { equals: 'mens' } },
          { edition: { equals: 'home' } },
          // Base price keeps retrô and long-sleeve variants out of the hero.
          { price: { equals: BASE_PRICE } },
        ],
      },
      sort: '-season',
    }),
    // Current season only ("2026", "2026/27"); imports land club by club, so scan ids and keep one per club.
    payload.find({
      collection: 'jerseys',
      depth: 0,
      pagination: false,
      where: { season: { like: String(new Date().getFullYear()) } },
      sort: '-createdAt',
      select: { club: true },
    }),
    payload.find({ collection: 'clubs', depth: 0, pagination: false, select: { league: true } }),
    payload.find({ collection: 'testimonials', pagination: false }),
  ])

  const heroDoc = current.docs[0]
  const seenClubs = new Set([heroDoc ? String((heroDoc.club as { id: number })?.id) : ''])
  const freshIds: number[] = []
  for (const doc of latest.docs) {
    const clubId = String(doc.club)
    if (seenClubs.has(clubId)) continue
    seenClubs.add(clubId)
    freshIds.push(doc.id)
    if (freshIds.length === (heroDoc ? 8 : 9)) break
  }
  const { docs: freshDocs } = await payload.find({
    collection: 'jerseys',
    depth: 2,
    pagination: false,
    where: { id: { in: freshIds } },
    sort: '-createdAt',
  })
  const fresh = freshDocs.map(toCardData)
  const hero = heroDoc ? toCardData(heroDoc) : (fresh.shift() ?? null)

  const leagueCounts = new Map<string, number>()
  for (const club of clubs.docs) leagueCounts.set(club.league, (leagueCounts.get(club.league) ?? 0) + 1)
  const leagues = [...leagueCounts.entries()].sort((a, b) => b[1] - a[1])

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.pitch}>
            <RisoText as="h1" top="pink" className={styles.headline}>
              {'Vista\no seu\ntime'}
            </RisoText>
            <p className={styles.lede}>
              {clubs.totalDocs} clubes e seleções, a partir de <strong>{formatBRL(BASE_PRICE)}</strong>. Escolha a
              camisa, ponha na sacola e feche o pedido com a gente no WhatsApp.
            </p>
            <form action="/catalogo" className={styles.search} role="search">
              <label htmlFor="busca-clube" className="visually-hidden">
                Buscar clube ou seleção
              </label>
              <input id="busca-clube" name="q" type="search" placeholder="Flamengo, Brasil…" />
              <button type="submit">Buscar</button>
            </form>
          </div>

          {hero && (
            <figure className={styles.print}>
              <span className={styles.inkCircle} aria-hidden="true" />
              <span className={styles.inkBlob} aria-hidden="true" />
              <Link href={`/jerseys/${hero.id}`} className={styles.printCard}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={hero.imageUrl ?? '/jersey-placeholder.svg'} alt={hero.name} width={600} height={600} />
                <figcaption className={styles.printCaption}>
                  <span className={styles.printClub}>{hero.clubName}</span>
                  <span className={styles.printFacts}>{hero.facts}</span>
                  <span className={styles.printPrice}>{formatBRL(hero.price)}</span>
                  <span className={styles.printAction}>
                    Escolher tamanho
                    <ArrowForwardIcon fontSize="small" aria-hidden="true" />
                  </span>
                </figcaption>
              </Link>
            </figure>
          )}
        </div>
      </section>

      <section className={styles.leagues}>
        <div className={styles.leaguesInner}>
          <RisoText as="h2" className={styles.sectionTitle}>
            Pela liga
          </RisoText>
          <ul className={styles.leagueList}>
            {leagues.map(([league, count]) => (
              <li key={league}>
                <Link href={`/catalogo?league=${encodeURIComponent(league)}`} className={styles.league}>
                  <span>{league}</span>
                  <span className={styles.leagueCount}>{count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FeaturedJerseys jerseys={fresh} />
      <HowItWorks />
      <Testimonials
        testimonials={testimonials.docs.map((testimonial) => ({
          id: String(testimonial.id),
          quote: testimonial.quote,
          customerName: testimonial.customerName,
        }))}
      />
      <AskUs />
    </>
  )
}
