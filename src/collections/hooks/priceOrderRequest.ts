import { APIError, type CollectionBeforeValidateHook } from 'payload'

import { MAX_QUANTITY, orderTotal, unitPrice } from '@/lib/order/pricing'

type IncomingItem = {
  jersey?: unknown
  size?: unknown
  quantity?: unknown
  versaoJogador?: unknown
  mangaLonga?: unknown
  patch?: unknown
  personalizacaoNome?: unknown
  personalizacaoNumero?: unknown
}

function refuse(message: string): never {
  throw new APIError(message, 400, null, true)
}

/**
 * The storefront creates Order Requests anonymously, so nothing it sends about money is trusted:
 * each item's price comes from the Jersey plus the paid options, and the total is summed here.
 */
export const priceOrderRequest: CollectionBeforeValidateHook = async ({ data, operation, req }) => {
  if (operation !== 'create' || !data) return data

  const items = (Array.isArray(data.items) ? data.items : []) as IncomingItem[]
  if (items.length === 0) refuse('O pedido precisa de pelo menos uma camisa.')

  const priced = await Promise.all(
    items.map(async (item) => {
      if (!item || typeof item !== 'object') refuse('Um item do pedido veio vazio.')
      const jerseyId = Number(
        typeof item.jersey === 'object' ? (item.jersey as { id?: unknown })?.id : item.jersey,
      )
      if (!Number.isInteger(jerseyId)) refuse('Camisa inválida no pedido.')
      const jersey = await req.payload
        .findByID({ collection: 'jerseys', id: jerseyId, depth: 0, req })
        .catch(() => null)
      if (!jersey) refuse('Uma camisa do pedido não existe mais.')

      const size = typeof item.size === 'string' ? item.size.trim() : ''
      if (!size) refuse('Falta o tamanho de uma camisa.')
      if (jersey.sizes?.length && !jersey.sizes.includes(size as never)) {
        refuse(`O tamanho ${size} não existe para ${jersey.name}.`)
      }

      const quantity = Number(item.quantity)
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
        refuse(`A quantidade precisa ser de 1 a ${MAX_QUANTITY}.`)
      }

      const nome = typeof item.personalizacaoNome === 'string' ? item.personalizacaoNome.trim() : ''
      const numero =
        typeof item.personalizacaoNumero === 'string' ? item.personalizacaoNumero.trim() : ''
      const personalizacao = nome || numero ? { nome, numero } : null
      if (personalizacao) {
        if (!nome || nome.length > 15)
          refuse('O nome da personalização precisa ter de 1 a 15 letras.')
        if (!/^\d{1,2}$/.test(numero))
          refuse('O número da personalização precisa ter 1 ou 2 dígitos.')
      }

      const options = {
        versaoJogador: item.versaoJogador === true,
        mangaLonga: item.mangaLonga === true,
        patch: item.patch === true,
        personalizacao,
      }
      return {
        ...item,
        jersey: jersey.id,
        size,
        quantity,
        versaoJogador: options.versaoJogador,
        mangaLonga: options.mangaLonga,
        patch: options.patch,
        personalizacaoNome: nome || null,
        personalizacaoNumero: numero || null,
        priceAtOrder: unitPrice(jersey.price, options),
      }
    }),
  )

  return {
    ...data,
    items: priced,
    totalPrice: orderTotal(
      priced.map((i) => ({ unitPrice: i.priceAtOrder, quantity: i.quantity })),
    ),
    status: 'pending',
  }
}
