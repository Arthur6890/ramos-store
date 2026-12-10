import { RisoText } from './RisoText'
import styles from './Testimonials.module.scss'

export type TestimonialData = {
  id: string
  quote: string
  customerName: string
}

// Only real quotes added by the seller; the section hides while there are none.
export function Testimonials({ testimonials }: { testimonials: TestimonialData[] }) {
  if (testimonials.length === 0) return null

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <RisoText as="h2" className={styles.heading}>
          Quem já comprou
        </RisoText>
        <div className={styles.grid}>
          {testimonials.map((testimonial) => (
            <figure className={styles.quote} key={testimonial.id}>
              <blockquote>{testimonial.quote}</blockquote>
              <figcaption>{testimonial.customerName}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
