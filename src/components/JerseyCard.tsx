import Link from 'next/link'

import { formatBRL } from '@/lib/format'

import styles from './JerseyCard.module.scss'

export type JerseyCardData = {
  id: string
  name: string
  clubName: string
  clubLogoUrl?: string
  facts?: string
  price: number
  imageUrl?: string
}

/** One jersey as a printed card: the photo in full colour, a ruled caption under it. */
export function JerseyCard({ jersey, priority }: { jersey: JerseyCardData; priority?: boolean }) {
  return (
    <Link href={`/jerseys/${jersey.id}`} className={styles.card}>
      <div className={styles.media}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={jersey.imageUrl ?? '/jersey-placeholder.svg'}
          alt=""
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          width={600}
          height={600}
        />
      </div>
      <div className={styles.caption}>
        <div className={styles.club}>
          {jersey.clubLogoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={jersey.clubLogoUrl} alt="" width={22} height={22} loading="lazy" />
          )}
          <span>{jersey.clubName}</span>
        </div>
        <h3 className={styles.name}>{jersey.name}</h3>
        <div className={styles.foot}>
          {jersey.facts && <span className={styles.facts}>{jersey.facts}</span>}
          <span className={styles.price}>{formatBRL(jersey.price)}</span>
        </div>
      </div>
    </Link>
  )
}
