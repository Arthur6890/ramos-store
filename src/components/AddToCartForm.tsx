'use client'

import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import Button from '@mui/material/Button'
import Link from 'next/link'
import { useState } from 'react'

import { useCart } from '@/lib/cart-context'
import { formatBRL } from '@/lib/format'
import {
  describeOptions,
  type ItemOptions,
  MAX_QUANTITY,
  OPTION_LABELS,
  OPTION_PRICES,
  unitPrice,
} from '@/lib/order/pricing'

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

type Toggle = 'versaoJogador' | 'mangaLonga' | 'patch'

export function AddToCartForm({
  jerseyId,
  name,
  clubName,
  price,
  sizes,
  imageUrl,
  specialUrl,
}: Props) {
  const { addItem } = useCart()
  // Jerseys without listed sizes (kids kits) settle the size in the WhatsApp chat.
  const [size, setSize] = useState(
    sizes.length === 0 ? 'A combinar' : sizes.length === 1 ? sizes[0] : '',
  )
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState<string | null>(null)
  const [missingSize, setMissingSize] = useState(false)
  const [toggles, setToggles] = useState<Record<Toggle, boolean>>({
    versaoJogador: false,
    mangaLonga: false,
    patch: false,
  })
  const [personalizar, setPersonalizar] = useState(false)
  const [nome, setNome] = useState('')
  const [numero, setNumero] = useState('')
  const [personalizacaoError, setPersonalizacaoError] = useState<string | null>(null)

  // A long-sleeve product already is one; offering the option would charge it twice.
  const toggleList: Toggle[] = /manga longa/i.test(name)
    ? ['versaoJogador', 'patch']
    : ['versaoJogador', 'mangaLonga', 'patch']

  const options: ItemOptions = {
    ...toggles,
    personalizacao: personalizar ? { nome: nome.trim(), numero: numero.trim() } : null,
  }
  const each = unitPrice(price, options)

  function handleAddToCart() {
    if (!size) {
      setMissingSize(true)
      return
    }
    if (personalizar) {
      if (!nome.trim()) return setPersonalizacaoError('Escreva o nome da personalização.')
      if (!/^\d{1,2}$/.test(numero.trim()))
        return setPersonalizacaoError('O número precisa ter 1 ou 2 dígitos.')
    }
    setPersonalizacaoError(null)
    addItem({ jerseyId, name, clubName, size, quantity, unitPrice: each, imageUrl, options })
    const extras = describeOptions(options)
    setAdded(`${quantity} × ${size}${extras.length ? ` (${extras.join(', ')})` : ''}`)
  }

  return (
    <div className={styles.form}>
      <fieldset
        className={styles.sizes}
        aria-describedby={missingSize ? 'erro-tamanho' : undefined}
      >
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
            <a
              className={styles.special}
              href={specialUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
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

      <fieldset className={styles.sizes}>
        <legend className={styles.label}>Opções</legend>
        <div className={styles.options}>
          {toggleList.map((key) => (
            <label key={key} className={styles.option}>
              <input
                type="checkbox"
                checked={toggles[key]}
                onChange={(e) => {
                  setToggles((t) => ({ ...t, [key]: e.target.checked }))
                  setAdded(null)
                }}
              />
              <span>
                {OPTION_LABELS[key]} <em>+{formatBRL(OPTION_PRICES[key])}</em>
              </span>
            </label>
          ))}
          <label className={styles.option}>
            <input
              type="checkbox"
              checked={personalizar}
              aria-controls="personalizacao"
              onChange={(e) => {
                setPersonalizar(e.target.checked)
                setPersonalizacaoError(null)
                setAdded(null)
              }}
            />
            <span>
              {OPTION_LABELS.personalizacao} <em>+{formatBRL(OPTION_PRICES.personalizacao)}</em>
            </span>
          </label>
        </div>
        {personalizar && (
          <div id="personalizacao" className={styles.custom}>
            <label>
              Nome
              <input
                value={nome}
                maxLength={15}
                autoComplete="off"
                onChange={(e) => setNome(e.target.value)}
                aria-invalid={Boolean(personalizacaoError) && !nome.trim()}
              />
            </label>
            <label>
              Número
              <input
                value={numero}
                inputMode="numeric"
                pattern="\d{1,2}"
                autoComplete="off"
                onChange={(e) => setNumero(e.target.value.replace(/\D/g, '').slice(0, 2))}
                aria-invalid={Boolean(personalizacaoError) && !/^\d{1,2}$/.test(numero)}
              />
            </label>
            {personalizacaoError && (
              <p className={styles.error} role="alert">
                {personalizacaoError}
              </p>
            )}
          </div>
        )}
        {each !== price && (
          <p className={styles.each} aria-live="polite">
            Com as opções: <strong>{formatBRL(each)}</strong> cada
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
            <button
              type="button"
              aria-label="Aumentar quantidade"
              onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
              disabled={quantity >= MAX_QUANTITY}
            >
              <AddIcon fontSize="small" />
            </button>
          </div>
        </div>

        <Button
          variant="contained"
          color="primary"
          size="large"
          onClick={handleAddToCart}
          className={styles.add}
        >
          Pôr na sacola
        </Button>
      </div>

      {added && (
        <p className={styles.added} role="status">
          Na sacola: {added}. <Link href="/carrinho">Ver sacola e fechar pedido</Link>
        </p>
      )}
    </div>
  )
}
