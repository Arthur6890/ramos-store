'use client'

import Pagination from '@mui/material/Pagination'
import PaginationItem from '@mui/material/PaginationItem'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'

import styles from './CatalogPagination.module.scss'

/** Real links per page, so each page is shareable and works without JS. */
export function CatalogPagination({ page, totalPages }: { page: number; totalPages: number }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function hrefFor(target: number | null) {
    const params = new URLSearchParams(searchParams.toString())
    if (!target || target <= 1) params.delete('page')
    else params.set('page', String(target))
    const query = params.toString()
    return query ? `${pathname}?${query}` : pathname
  }

  return (
    <nav className={styles.nav} aria-label="Páginas do catálogo">
      <Pagination
        page={page}
        count={totalPages}
        siblingCount={0}
        boundaryCount={1}
        size="large"
        getItemAriaLabel={(type, p, selected) =>
          type === 'page'
            ? `${selected ? 'Página atual, ' : 'Ir para a página '}${p}`
            : type === 'next'
              ? 'Próxima página'
              : type === 'previous'
                ? 'Página anterior'
                : type === 'first'
                  ? 'Primeira página'
                  : 'Última página'
        }
        renderItem={(item) => <PaginationItem component={Link} href={hrefFor(item.page)} {...item} />}
      />
    </nav>
  )
}
