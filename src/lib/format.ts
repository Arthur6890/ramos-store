import type { Club, Jersey, Media } from '@/payload-types'

import type { JerseyCardData } from '@/components/JerseyCard'

export function formatBRL(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
}

export const FIT_LINE_LABELS: Record<Jersey['fitLine'], string> = {
  mens: 'Masculina',
  womens: 'Feminina',
  kids: 'Infantil',
}

export const EDITION_LABELS: Record<Jersey['edition'], string> = {
  home: 'Titular',
  away: 'Reserva',
  third: 'Terceira',
  especial: 'Especial',
}

/** "Titular · 2009" — the facts that tell two jerseys of one club apart. */
export function jerseyFacts(jersey: Pick<Jersey, 'edition' | 'season' | 'fitLine'>) {
  return [
    EDITION_LABELS[jersey.edition],
    jersey.season || null,
    jersey.fitLine === 'mens' ? null : FIT_LINE_LABELS[jersey.fitLine],
  ]
    .filter(Boolean)
    .join(' · ')
}

export function toCardData(jersey: Jersey): JerseyCardData {
  const club = jersey.club as Club | undefined
  const firstImage = jersey.images?.[0]?.image as Media | undefined
  const logo = club?.logo as Media | undefined | null
  return {
    id: String(jersey.id),
    name: jersey.name,
    clubName: club?.name ?? '',
    clubLogoUrl: logo?.url ?? undefined,
    facts: jerseyFacts(jersey),
    price: jersey.price,
    imageUrl: firstImage?.url ?? undefined,
  }
}
