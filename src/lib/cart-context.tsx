'use client'

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

import { cartLineKey, MAX_QUANTITY } from './order/pricing'
import type { CartItem } from './types'

const STORAGE_KEY = 'ramos-store-cart'

type CartContextValue = {
  items: CartItem[]
  addItem: (item: CartItem) => void
  /** Lines are keyed by cartLineKey: same jersey and size with other options is another line. */
  removeItem: (key: string) => void
  updateQuantity: (key: string, quantity: number) => void
  clear: () => void
  totalPrice: number
  totalQuantity: number
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      // localStorage só existe após o mount; ler no render causaria hydration mismatch.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setItems(JSON.parse(raw))
    } catch {
      // ignore malformed/blocked storage, cart just starts empty
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // storage unavailable (private mode, quota) — cart still works for this session
    }
  }, [items, hydrated])

  const addItem = (item: CartItem) => {
    setItems((current) => {
      const key = cartLineKey(item)
      const existing = current.find((i) => cartLineKey(i) === key)
      if (existing) {
        return current.map((i) =>
          cartLineKey(i) === key ? { ...i, quantity: Math.min(MAX_QUANTITY, i.quantity + item.quantity) } : i,
        )
      }
      return [...current, item]
    })
  }

  const removeItem = (key: string) => {
    setItems((current) => current.filter((i) => cartLineKey(i) !== key))
  }

  const updateQuantity = (key: string, quantity: number) => {
    const clamped = Math.min(MAX_QUANTITY, Math.max(1, quantity))
    setItems((current) => current.map((i) => (cartLineKey(i) === key ? { ...i, quantity: clamped } : i)))
  }

  const clear = () => setItems([])

  const { totalPrice, totalQuantity } = useMemo(
    () =>
      items.reduce(
        (acc, item) => ({
          totalPrice: acc.totalPrice + item.unitPrice * item.quantity,
          totalQuantity: acc.totalQuantity + item.quantity,
        }),
        { totalPrice: 0, totalQuantity: 0 },
      ),
    [items],
  )

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, clear, totalPrice, totalQuantity }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within a CartProvider')
  return ctx
}
