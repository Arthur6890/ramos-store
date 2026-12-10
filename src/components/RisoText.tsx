import React from 'react'

import styles from './RisoText.module.scss'

type Props = {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
  children: string
  /** Which ink prints on top; the other is the misregistered plate. */
  top?: 'pink' | 'ink'
  className?: string
}

/**
 * Display text printed in two inks: the top ink plus a blue plate a hair out of
 * register, multiplied so the overlap blooms violet. The plate is decorative
 * and hidden from assistive tech; the heading reads once.
 */
export function RisoText({ as: Tag = 'h2', children, top = 'ink', className }: Props) {
  return (
    <Tag className={`display ${styles.riso} ${styles[top]} ${className ?? ''}`}>
      <span className={styles.plate} aria-hidden="true">
        {children}
      </span>
      <span className={styles.top}>{children}</span>
    </Tag>
  )
}
