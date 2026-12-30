'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { priceOrder, type CartItem } from '@/lib/catalog'

export interface Config {
  stripe: { ready: boolean; test: boolean }
  paypal: { ready: boolean; test: boolean }
  database?: boolean
  email?: boolean
  admin?: boolean
}
const offline: Config = { stripe: { ready: false, test: false }, paypal: { ready: false, test: false } }

const KEY = 'pbnmarket-cart'
const keyOf = (i: CartItem) => i.id + (i.tier ? `:${i.tier}` : '')

function load(): CartItem[] {
  try {
    const saved: CartItem[] = JSON.parse(localStorage.getItem(KEY) || '[]')
    return saved.length ? priceOrder(saved).lines.map(({ id, tier, qty }) => ({ id, tier, qty })) : []
  } catch { return [] }
}

interface Store {
  items: CartItem[]
  ready: boolean
  config: Config
  setItem: (item: CartItem) => void
  remove: (key: string) => void
  clear: () => void
}
const Ctx = createContext<Store>(null!)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }: { children: ReactNode }) {
  // The saved cart only exists in the browser, so it is read after the server-rendered page mounts.
  const [items, setItems] = useState<CartItem[]>([])
  const [ready, setReady] = useState(false)
  const [config, setConfig] = useState<Config>(offline)

  useEffect(() => { setItems(load()); setReady(true) }, [])
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(items)) }, [items, ready])
  useEffect(() => {
    fetch('/api/config').then((r) => r.json()).then((c) => { if (c?.stripe) setConfig(c) }).catch(() => setConfig(offline))
  }, [])

  const setItem = (item: CartItem) =>
    setItems((list) => list.some((i) => keyOf(i) === keyOf(item)) ? list.map((i) => (keyOf(i) === keyOf(item) ? item : i)) : [...list, item])

  return (
    <Ctx.Provider value={{ items, ready, config, setItem, remove: (k) => setItems((l) => l.filter((i) => keyOf(i) !== k)), clear: () => setItems([]) }}>
      {children}
    </Ctx.Provider>
  )
}
