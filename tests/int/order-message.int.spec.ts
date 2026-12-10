import { describe, expect, it, vi } from 'vitest'

import { cartLineKey, describeOptions } from '@/lib/order/pricing'
import type { CartItem } from '@/lib/types'
import { buildOrderMessage, buildWhatsAppUrl } from '@/lib/whatsapp'

const base: CartItem = {
  jerseyId: '10',
  name: 'Camisa Cruzeiro Home 2026/27',
  clubName: 'Cruzeiro',
  size: 'M',
  quantity: 1,
  unitPrice: 110,
}

describe('describeOptions', () => {
  it('lista as opções escolhidas em português', () => {
    expect(
      describeOptions({ versaoJogador: true, patch: true, personalizacao: { nome: 'Ramos', numero: '9' } }),
    ).toEqual(['Versão jogador', 'Patch', 'Personalização: Ramos 9'])
  })

  it('fica vazia sem opções', () => {
    expect(describeOptions({})).toEqual([])
  })
})

describe('cartLineKey', () => {
  it('separa a mesma camisa e tamanho com opções diferentes', () => {
    expect(cartLineKey(base)).not.toBe(cartLineKey({ ...base, options: { patch: true } }))
  })

  it('junta itens iguais, mesmo com opções desligadas explícitas', () => {
    expect(cartLineKey(base)).toBe(cartLineKey({ ...base, options: { patch: false, personalizacao: null } }))
  })
})

describe('buildOrderMessage', () => {
  it('mostra quantidade, nome, tamanho, opções e total', () => {
    const message = buildOrderMessage(
      'Arthur',
      [
        { ...base, quantity: 2 },
        { ...base, size: 'G', unitPrice: 155, options: { mangaLonga: true, patch: true } },
      ],
      375,
    )

    // Intl puts a non-breaking space after "R$".
    expect(message.replace(/\u00a0/g, " ")).toBe(
      [
        'Olá! Gostaria de confirmar meu pedido, Arthur:',
        '- 2x Camisa Cruzeiro Home 2026/27 (M) - R$ 220,00',
        '- 1x Camisa Cruzeiro Home 2026/27 (G) + Manga longa, Patch - R$ 155,00',
        'Total: R$ 375,00',
      ].join('\n'),
    )
  })
})

describe('buildWhatsAppUrl', () => {
  it('abre o número do vendedor com a mensagem codificada', () => {
    vi.stubEnv('NEXT_PUBLIC_SELLER_WHATSAPP_NUMBER', '5531999999999')
    expect(buildWhatsAppUrl('Olá! 2x camisa & patch')).toBe(
      'https://wa.me/5531999999999?text=Ol%C3%A1!%202x%20camisa%20%26%20patch',
    )
    vi.unstubAllEnvs()
  })

  it('falha sem o número configurado', () => {
    vi.stubEnv('NEXT_PUBLIC_SELLER_WHATSAPP_NUMBER', '')
    expect(() => buildWhatsAppUrl('oi')).toThrow(/NEXT_PUBLIC_SELLER_WHATSAPP_NUMBER/)
    vi.unstubAllEnvs()
  })
})
