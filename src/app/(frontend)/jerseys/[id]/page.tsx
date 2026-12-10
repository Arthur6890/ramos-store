import Link from 'next/link'
import { notFound } from 'next/navigation'

import { AddToCartForm } from '@/components/AddToCartForm'
import { JerseyCard } from '@/components/JerseyCard'
import { RisoText } from '@/components/RisoText'
import { formatBRL, jerseyFacts, toCardData } from '@/lib/format'
import { getPayloadClient } from '@/lib/payload'
import { whatsAppContactUrl } from '@/lib/whatsapp'
import type { Club, Media } from '@/payload-types'

import styles from './jersey.module.scss'

// Without this, each jersey ID gets rendered once on first visit and Next.js
// caches that render indefinitely — later edits in the admin (price,
// description, images) would never show up on an already-visited page.
export const dynamic = 'force-dynamic'

export default async function JerseyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayloadClient()

  const jersey = await payload.findByID({ collection: 'jerseys', id, depth: 2 }).catch(() => null)
  if (!jersey) notFound()

  const club = jersey.club as Club
  const logo = club?.logo as Media | null | undefined
  const images = (jersey.images ?? [])
    .map((entry) => entry.image as Media | undefined)
    .filter((m): m is Media => Boolean(m?.url))
  const firstImage = images[0]

  const siblings = club?.id
    ? (
        await payload.find({
          collection: 'jerseys',
          depth: 2,
          limit: 4,
          where: { and: [{ club: { equals: club?.id } }, { id: { not_equals: jersey.id } }] },
          sort: '-createdAt',
        })
      ).docs
    : []

  const specialUrl = whatsAppContactUrl(
    `Olá! Tenho interesse na ${jersey.name}. Queria saber de outro tamanho ou de versão jogador, manga longa, personalização ou patch.`,
  )

  return (
    <>
      <article className={styles.page}>
        <nav className={styles.crumbs} aria-label="Você está em">
          <Link href="/catalogo">Catálogo</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/catalogo?club=${club?.id}`}>{club?.name}</Link>
        </nav>

        <div className={styles.layout}>
          <div className={styles.gallery}>
            <div className={styles.photo}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={firstImage?.url ?? '/jersey-placeholder.svg'}
                alt={firstImage?.alt || jersey.name}
                width={firstImage?.width ?? 1000}
                height={firstImage?.height ?? 1000}
              />
            </div>
            {images.length > 1 && (
              <ul className={styles.thumbs}>
                {images.slice(1).map((image) => (
                  <li key={image.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image.url ?? ''} alt={image.alt || jersey.name} loading="lazy" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={styles.details}>
            <p className={styles.club}>
              {logo?.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo.url} alt="" width={36} height={36} />
              )}
              {club?.name}
            </p>
            <h1 className={styles.name}>{jersey.name}</h1>
            <p className={styles.facts}>{jerseyFacts(jersey)}</p>
            <RisoText as="p" top="pink" className={styles.price}>
              {formatBRL(jersey.price)}
            </RisoText>
            {jersey.description && <p className={styles.description}>{jersey.description}</p>}

            <AddToCartForm
              jerseyId={String(jersey.id)}
              name={jersey.name}
              clubName={club?.name ?? ''}
              price={jersey.price}
              sizes={jersey.sizes ?? []}
              imageUrl={firstImage?.url ?? undefined}
              specialUrl={specialUrl}
            />
          </div>
        </div>
      </article>

      {siblings.length > 0 && (
        <section className={styles.more}>
          <div className={styles.moreInner}>
            <RisoText as="h2" className={styles.moreTitle}>
              {`Mais do ${club?.name ?? 'clube'}`}
            </RisoText>
            <div className={styles.moreGrid}>
              {siblings.map((s) => (
                <JerseyCard key={s.id} jersey={toCardData(s)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
