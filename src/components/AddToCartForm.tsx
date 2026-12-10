'use client'

import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import Button from '@mui/material/Button'
import Link from 'next/link'
import { useState } from 'react'

import { useCart } from '@/lib/cart-context'

import styles from './AddToCartForm.module.scss'

type Props = {
  jerseyId: string
  name: string
  clubName: string
  price: number
  sizes: string[]
  imageUrl?: string
  /** WhatsApp link for sizes and versions the site doesn't list. */
  specialUrl?: string | null
}

export function AddToCartForm({ jerseyId, name, clubName, price, sizes, imageUrl, specialUrl }: Props) {
  const { addItem } = useCart()
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : '')
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState<string | null>(null)
  const [missingSize, setMissingSize] = useState(false)

  function handleAddToCart() {
    if (!size) {
      setMissingSize(true)
      return
    }
    addItem({ jerseyId, name, clubName, size, quantity, unitPrice: price, imageUrl })
    setAdded(`${quantity} × ${size}`)
  }

  return (
    <div className={styles.form}>
      <fieldset className={styles.sizes} aria-describedby={missingSize ? 'erro-tamanho' : undefined}>
        <legend className={styles.label}>Tamanho</legend>
        <div className={styles.sizeRow}>
          {sizes.map((s) => (
            <label key={s} className={styles.size}>
              <input
                type="radio"
                name="tamanho"
                value={s}
                checked={size === s}
                onChange={() => {
                  setSize(s)
                  setMissingSize(false)
                  setAdded(null)
                }}
              />
              <span>{s}</span>
            </label>
          ))}
          {specialUrl && (
            <a className={styles.special} href={specialUrl} target="_blank" rel="noopener noreferrer">
              Tamanho especial (consultar)
            </a>
          )}
        </div>
        {missingSize && (
          <p id="erro-tamanho" className={styles.error} role="alert">
            Escolha um tamanho antes de pôr na sacola.
          </p>
        )}
      </fieldset>

      <div className={styles.row}>
        <div className={styles.qty}>
          <span className={styles.label} id="qtd-label">
            Quantidade
          </span>
          <div className={styles.stepper} role="group" aria-labelledby="qtd-label">
            <button
              type="button"
              aria-label="Diminuir quantidade"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
            >
              <RemoveIcon fontSize="small" />
            </button>
            <output aria-live="polite">{quantity}</output>
            <button type="button" aria-label="Aumentar quantidade" onClick={() => setQuantity((q) => q + 1)}>
              <AddIcon fontSize="small" />
            </button>
          </div>
        </div>

        <Button variant="contained" color="primary" size="large" onClick={handleAddToCart} className={styles.add}>
          Pôr na sacola
        </Button>
      </div>

      {added && (
        <p className={styles.added} role="status">
          Na sacola: {added}.{' '}
          <Link href="/carrinho">Ver sacola e fechar pedido</Link>
        </p>
      )}

      {specialUrl && (
        <p className={styles.note}>
          Versão jogador, manga longa, personalização ou patch? <a href={specialUrl} target="_blank" rel="noopener noreferrer">Pergunte no WhatsApp</a>.
        </p>
      )}
    </div>
  )
}
