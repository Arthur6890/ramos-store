import { describe, expect, it } from 'vitest'

import { orderTotal, unitPrice } from '@/lib/order/pricing'

describe('unitPrice', () => {
  it('é o preço da camisa quando não há opções', () => {
    expect(unitPrice(110, {})).toBe(110)
  })

  it('soma cada opção paga escolhida', () => {
    expect(unitPrice(110, { versaoJogador: true })).toBe(160)
    expect(unitPrice(110, { mangaLonga: true })).toBe(140)
    expect(unitPrice(110, { patch: true })).toBe(125)
    expect(unitPrice(110, { personalizacao: { nome: 'Arthur', numero: '10' } })).toBe(130)
  })

  it('soma todas as opções juntas sobre o preço da camisa', () => {
    expect(
      unitPrice(160, {
        versaoJogador: true,
        mangaLonga: true,
        patch: true,
        personalizacao: { nome: 'Ramos', numero: '9' },
      }),
    ).toBe(275)
  })
})

describe('orderTotal', () => {
  it('multiplica cada linha pela quantidade e soma', () => {
    expect(
      orderTotal([
        { unitPrice: 110, quantity: 2 },
        { unitPrice: 130, quantity: 1 },
      ]),
    ).toBe(350)
  })
})
