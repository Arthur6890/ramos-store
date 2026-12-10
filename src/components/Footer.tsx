import Image from 'next/image'
import Link from 'next/link'

import { whatsAppContactUrl } from '@/lib/whatsapp'

import styles from './Footer.module.scss'

export function Footer() {
  const year = new Date().getFullYear()
  const whatsappUrl = whatsAppContactUrl()
  const instagramUrl = process.env.NEXT_PUBLIC_INSTAGRAM_URL

  return (
    // Dark ground is load-bearing: the Forge mark is white-only art (ADR-0004).
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Image src="/logo-oficial.png" alt="Ramos Store" width={72} height={72} />
          <p className={styles.line}>
            Camisas de time para todo o Brasil. O pedido fecha no WhatsApp, com frete combinado na conversa.
          </p>
        </div>

        <nav className={styles.links} aria-label="Rodapé">
          <Link className={styles.link} href="/catalogo">
            Catálogo
          </Link>
          <Link className={styles.link} href="/carrinho">
            Sacola
          </Link>
          {whatsappUrl && (
            <a className={styles.link} href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          )}
          {instagramUrl && (
            <a className={styles.link} href={instagramUrl} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
          )}
        </nav>

        <div className={styles.meta}>
          <p>© {year} Ramos Store</p>
          <a
            className={styles.credit}
            href="https://forgesoftwarebrasil.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image src="/forge-icon.png" alt="" width={16} height={16} />
            Powered by Forge Software
          </a>
        </div>
      </div>
    </footer>
  )
}
