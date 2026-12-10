import { whatsAppContactUrl } from '@/lib/whatsapp'

import { RisoText } from './RisoText'
import styles from './AskUs.module.scss'

/** "Didn't find it?" — a solid pink sheet that sends the visitor to the seller. */
export function AskUs({ compact }: { compact?: boolean }) {
  const url = whatsAppContactUrl('Olá! Não achei a camisa que eu queria no site. Vocês conseguem?')
  if (!url) return null

  return (
    <section className={`${styles.section} ${compact ? styles.compact : ''}`}>
      <div className={styles.inner}>
        <RisoText as="h2" className={styles.heading}>
          {'Não achou o\nque queria?'}
        </RisoText>
        <div className={styles.copy}>
          <p>
            Fale com a gente e veja se está disponível. Dúvidas de tamanho e frete também se resolvem na conversa.
          </p>
          <a href={url} target="_blank" rel="noopener noreferrer" className={styles.action}>
            Chamar no WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
