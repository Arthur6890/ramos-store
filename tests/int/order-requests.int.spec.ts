import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { Jersey } from '@/payload-types'

// Roda contra o banco do .env (local ou CI); cria pedidos de teste e apaga no fim.
let payload: Payload
let jersey: Jersey
const created: number[] = []

async function createOrder(items: Record<string, unknown>[], totalPrice = 0) {
  const doc = await payload.create({
    collection: 'order-requests',
    overrideAccess: false, // como o site: sem usuário logado
    data: { customerName: 'Teste automatizado', items, totalPrice } as never,
  })
  created.push(doc.id)
  return doc
}

describe('Order Request recalcula o pedido no servidor', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const { docs } = await payload.find({
      collection: 'jerseys',
      limit: 1,
      depth: 0,
      where: { sizes: { exists: true } },
    })
    jersey = docs[0]
    if (!jersey?.sizes?.length) throw new Error('O banco de teste precisa de pelo menos uma camisa com tamanhos.')
  })

  afterAll(async () => {
    if (created.length) {
      await payload.delete({ collection: 'order-requests', where: { id: { in: created } } })
    }
  })

  it('ignora preço e total do navegador e usa o preço da camisa', async () => {
    const order = await createOrder([{ jersey: jersey.id, size: jersey.sizes![0], quantity: 2, priceAtOrder: 1 }], 2)

    expect(order.items[0].priceAtOrder).toBe(jersey.price)
    expect(order.totalPrice).toBe(jersey.price * 2)
  })

  it('soma as opções pagas ao preço de cada item', async () => {
    const order = await createOrder([
      {
        jersey: jersey.id,
        size: jersey.sizes![0],
        quantity: 1,
        priceAtOrder: 0,
        versaoJogador: true,
        patch: true,
        personalizacaoNome: 'Ramos',
        personalizacaoNumero: '10',
      },
    ])

    expect(order.items[0].priceAtOrder).toBe(jersey.price + 50 + 15 + 20)
    expect(order.totalPrice).toBe(jersey.price + 85)
  })

  it('recusa um tamanho que a camisa não tem', async () => {
    await expect(
      createOrder([{ jersey: jersey.id, size: 'XXXXG', quantity: 1, priceAtOrder: 0 }]),
    ).rejects.toThrow(/tamanho/i)
  })

  it('recusa quantidade fora do intervalo', async () => {
    await expect(
      createOrder([{ jersey: jersey.id, size: jersey.sizes![0], quantity: 500, priceAtOrder: 0 }]),
    ).rejects.toThrow()
  })

  it('recusa personalização com número inválido', async () => {
    await expect(
      createOrder([
        {
          jersey: jersey.id,
          size: jersey.sizes![0],
          quantity: 1,
          priceAtOrder: 0,
          personalizacaoNome: 'Ramos',
          personalizacaoNumero: 'abc',
        },
      ]),
    ).rejects.toThrow()
  })
})
