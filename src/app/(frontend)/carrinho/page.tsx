'use client'

import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import RemoveIcon from '@mui/icons-material/Remove'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Link from 'next/link'
import { type FormEvent, useState } from 'react'

import { RisoText } from '@/components/RisoText'
import { useCart } from '@/lib/cart-context'
import { formatBRL } from '@/lib/format'
import { cartLineKey, describeOptions, MAX_QUANTITY } from '@/lib/order/pricing'
import { buildOrderMessage, buildWhatsAppUrl } from '@/lib/whatsapp'

import styles from './carrinho.module.scss'

export default function CarrinhoPage() {
  const { items, removeItem, updateQuantity, totalPrice, totalQuantity, clear } = useCart()
  const [customerName, setCustomerName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCompleteOrder(e: FormEvent) {
    e.preventDefault()
    if (!customerName.trim() || items.length === 0) return
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/pedido', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          items: items.map((item) => ({
            // The relationship field validates numeric ids; the cart stores them as strings.
            jersey: Number(item.jerseyId),
            size: item.size,
            quantity: item.quantity,
            versaoJogador: Boolean(item.options?.versaoJogador),
            mangaLonga: Boolean(item.options?.mangaLonga),
            patch: Boolean(item.options?.patch),
            personalizacaoNome: item.options?.personalizacao?.nome,
            personalizacaoNumero: item.options?.personalizacao?.numero,
          })),
        }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        console.error('Falha ao registrar o pedido:', res.status, body)
        // The server refused the cart itself, so retrying won't help.
        setError(
          body?.error ??
            'Não deu para registrar este pedido. Chame a gente no WhatsApp que a gente resolve.',
        )
        setSubmitting(false)
        return
      }

      const saved = (await res.json()) as { totalPrice: number; prices: number[] }
      const priced = items.map((item, i) => ({
        ...item,
        unitPrice: saved.prices[i] ?? item.unitPrice,
      }))
      const message = buildOrderMessage(customerName, priced, saved.totalPrice)
      const whatsappUrl = buildWhatsAppUrl(message)
      clear()
      window.location.href = whatsappUrl
    } catch (err) {
      console.error('Falha ao completar pedido:', err)
      setError('Não conseguimos registrar o pedido. Confira a conexão e tente de novo.')
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className={styles.page}>
        <RisoText as="h1" className={styles.heading}>
          Sacola
        </RisoText>
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Sua sacola está vazia.</p>
          <p>Escolha uma camisa no catálogo e ela aparece aqui.</p>
          <Button
            component={Link}
            href="/catalogo"
            variant="contained"
            color="primary"
            size="large"
          >
            Ver catálogo
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <RisoText as="h1" className={styles.heading}>
        Sacola
      </RisoText>

      <div className={styles.layout}>
        <ul className={styles.items}>
          {items.map((item) => {
            const key = cartLineKey(item)
            const extras = describeOptions(item.options ?? {})
            return (
              <li key={key} className={styles.item}>
                <Link
                  href={`/jerseys/${item.jerseyId}`}
                  className={styles.thumb}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl ?? '/jersey-placeholder.svg'}
                    alt=""
                    width={96}
                    height={96}
                  />
                </Link>
                <div className={styles.info}>
                  <p className={styles.club}>{item.clubName}</p>
                  <Link href={`/jerseys/${item.jerseyId}`} className={styles.name}>
                    {item.name}
                  </Link>
                  <p className={styles.meta}>
                    Tamanho {item.size} · {formatBRL(item.unitPrice)} cada
                  </p>
                  {extras.length > 0 && <p className={styles.extras}>{extras.join(' · ')}</p>}
                </div>
                <div className={styles.controls}>
                  <div
                    className={styles.stepper}
                    role="group"
                    aria-label={`Quantidade de ${item.name}, ${item.size}`}
                  >
                    <button
                      type="button"
                      aria-label="Diminuir"
                      disabled={item.quantity <= 1}
                      onClick={() => updateQuantity(key, item.quantity - 1)}
                    >
                      <RemoveIcon fontSize="small" />
                    </button>
                    <output>{item.quantity}</output>
                    <button
                      type="button"
                      aria-label="Aumentar"
                      disabled={item.quantity >= MAX_QUANTITY}
                      onClick={() => updateQuantity(key, item.quantity + 1)}
                    >
                      <AddIcon fontSize="small" />
                    </button>
                  </div>
                  <span className={styles.lineTotal}>
                    {formatBRL(item.unitPrice * item.quantity)}
                  </span>
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`Tirar ${item.name}, ${item.size}, da sacola`}
                    onClick={() => removeItem(key)}
                  >
                    <CloseIcon fontSize="small" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>

        <form className={styles.summary} onSubmit={handleCompleteOrder}>
          <div className={styles.total}>
            <span>
              Total · {totalQuantity} {totalQuantity === 1 ? 'camisa' : 'camisas'}
            </span>
            <strong>{formatBRL(totalPrice)}</strong>
          </div>
          <p className={styles.freight}>Frete combinado no WhatsApp, para todo o Brasil.</p>
          <TextField
            label="Seu nome"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            autoComplete="name"
            fullWidth
          />
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <Button
            type="submit"
            variant="contained"
            color="primary"
            size="large"
            disabled={submitting || !customerName.trim()}
            fullWidth
          >
            {submitting ? 'Abrindo o WhatsApp…' : 'Fechar pedido no WhatsApp'}
          </Button>
          <p className={styles.hint}>
            A sacola vira uma mensagem pronta para a gente confirmar disponibilidade e pagamento.
          </p>
        </form>
      </div>
    </div>
  )
}
