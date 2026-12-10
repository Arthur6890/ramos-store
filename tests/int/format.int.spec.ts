import { describe, expect, it } from 'vitest'

import { formatBRL, jerseyFacts } from '@/lib/format'

describe('formatBRL', () => {
  it('mostra o preço em reais sem centavos', () => {
    expect(formatBRL(110).replace(/\s/g, ' ')).toBe('R$ 110')
  })
})

describe('jerseyFacts', () => {
  it('traduz a edição e mostra a temporada', () => {
    expect(jerseyFacts({ edition: 'home', season: '2009', fitLine: 'mens' })).toBe('Titular · 2009')
  })

  it('omite a linha masculina e a temporada vazia', () => {
    expect(jerseyFacts({ edition: 'especial', season: '', fitLine: 'mens' })).toBe('Especial')
  })

  it('mostra a linha feminina ou infantil', () => {
    expect(jerseyFacts({ edition: 'third', season: '2026/27', fitLine: 'womens' })).toBe(
      'Terceira · 2026/27 · Feminina',
    )
  })
})
