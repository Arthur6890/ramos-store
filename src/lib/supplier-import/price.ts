import type { FitLine } from './parse'

// Regra da loja (docs/ROADMAP.md, Fase 1): o preço do fornecedor nunca é usado.
export const BASE_PRICE = 110
export const RETRO_SURCHARGE = 50
export const KIDS_KIT_SURCHARGE = 40

export function priceFor({ retro, fitLine }: { retro: boolean; fitLine: FitLine }): number {
  return BASE_PRICE + (retro ? RETRO_SURCHARGE : 0) + (fitLine === 'kids' ? KIDS_KIT_SURCHARGE : 0)
}
