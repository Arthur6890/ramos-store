// Opções pagas que o cliente escolhe por camisa (docs/ROADMAP.md, Decisões > Fase 1 e 3).
// Este módulo é a única fonte dos valores: o navegador mostra, o servidor recalcula.
export const OPTION_PRICES = {
  versaoJogador: 50,
  mangaLonga: 30,
  personalizacao: 20,
  patch: 15,
} as const

export const OPTION_LABELS = {
  versaoJogador: 'Versão jogador',
  mangaLonga: 'Manga longa',
  personalizacao: 'Personalização',
  patch: 'Patch',
} as const

/** Most units of one line in an order; the cart and the server both enforce it. */
export const MAX_QUANTITY = 20

export type Personalizacao = { nome: string; numero: string }

export type ItemOptions = {
  versaoJogador?: boolean
  mangaLonga?: boolean
  patch?: boolean
  personalizacao?: Personalizacao | null
}

export function unitPrice(jerseyPrice: number, options: ItemOptions): number {
  return (
    jerseyPrice +
    (options.versaoJogador ? OPTION_PRICES.versaoJogador : 0) +
    (options.mangaLonga ? OPTION_PRICES.mangaLonga : 0) +
    (options.patch ? OPTION_PRICES.patch : 0) +
    (options.personalizacao ? OPTION_PRICES.personalizacao : 0)
  )
}

export function orderTotal(lines: { unitPrice: number; quantity: number }[]): number {
  return lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)
}

/** "Versão jogador", "Personalização: Ramos 9": what the seller reads in the order. */
export function describeOptions(options: ItemOptions): string[] {
  return [
    options.versaoJogador && OPTION_LABELS.versaoJogador,
    options.mangaLonga && OPTION_LABELS.mangaLonga,
    options.patch && OPTION_LABELS.patch,
    options.personalizacao &&
      `${OPTION_LABELS.personalizacao}: ${options.personalizacao.nome} ${options.personalizacao.numero}`,
  ].filter((label): label is string => Boolean(label))
}

/** One cart line per jersey, size and set of options. */
export function cartLineKey(item: { jerseyId: string; size: string; options?: ItemOptions }) {
  return [item.jerseyId, item.size, ...describeOptions(item.options ?? {})].join('::')
}
