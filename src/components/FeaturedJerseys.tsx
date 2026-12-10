import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import Link from 'next/link'

import { JerseyCard, type JerseyCardData } from './JerseyCard'
import { RisoText } from './RisoText'
import styles from './FeaturedJerseys.module.scss'

export function FeaturedJerseys({ jerseys }: { jerseys: JerseyCardData[] }) {
  if (jerseys.length === 0) return null

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.head}>
          <RisoText as="h2" className={styles.heading}>
            Chegaram agora
          </RisoText>
          <Link href="/catalogo" className={styles.all}>
            Ver o catálogo inteiro
            <ArrowForwardIcon fontSize="small" aria-hidden="true" />
          </Link>
        </div>
        <div className={styles.grid}>
          {jerseys.map((jersey) => (
            <JerseyCard key={jersey.id} jersey={jersey} />
          ))}
        </div>
      </div>
    </section>
  )
}
