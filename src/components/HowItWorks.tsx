import { RisoText } from './RisoText'
import styles from './HowItWorks.module.scss'

// The order matters to the reader (the WhatsApp step is where payment happens),
// so the steps keep their numbers.
const steps = [
  {
    title: 'Escolha a camisa',
    body: 'Busque pelo clube ou navegue pelas ligas e veja o preço de cada modelo.',
  },
  {
    title: 'Ponha na sacola',
    body: 'Escolha o tamanho e a quantidade. Dá para juntar várias camisas num pedido só.',
  },
  {
    title: 'Feche no WhatsApp',
    body: 'A sacola vira uma mensagem pronta. A gente confirma disponibilidade, frete e pagamento na conversa.',
  },
]

export function HowItWorks() {
  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <RisoText as="h2" className={styles.heading}>
          Como funciona
        </RisoText>
        <ol className={styles.steps}>
          {steps.map(({ title, body }, i) => (
            <li className={styles.step} key={title}>
              <span className={styles.number} aria-hidden="true">
                {i + 1}
              </span>
              <h3 className={styles.title}>{title}</h3>
              <p className={styles.body}>{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
