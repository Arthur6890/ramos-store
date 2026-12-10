import type { ItemOptions } from './order/pricing'

export type CartItem = {
  jerseyId: string
  name: string
  clubName: string
  size: string
  quantity: number
  unitPrice: number
  imageUrl?: string
  /** Paid options; unitPrice already includes them. */
  options?: ItemOptions
}
