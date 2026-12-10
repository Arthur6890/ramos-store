'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { useCart } from '@/lib/cart-context'

import styles from './Header.module.scss'

export function Header() {
  const { totalQuantity } = useCart()
  const pathname = usePathname()

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label="Ramos Store, página inicial">
          <Image src="/logo-oficial.png" alt="" width={44} height={44} priority />
          <span className={styles.wordmark}>Ramos Store</span>
        </Link>
        <nav className={styles.nav} aria-label="Principal">
          <Link
            href="/catalogo"
            className={styles.link}
            aria-current={pathname?.startsWith('/catalogo') ? 'page' : undefined}
          >
            Catálogo
          </Link>
          <Link
            href="/carrinho"
            className={styles.bag}
            aria-current={pathname === '/carrinho' ? 'page' : undefined}
            aria-label={`Sacola, ${totalQuantity} ${totalQuantity === 1 ? 'camisa' : 'camisas'}`}
          >
            Sacola
            <span className={styles.count} data-empty={totalQuantity === 0 || undefined}>
              {totalQuantity}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
