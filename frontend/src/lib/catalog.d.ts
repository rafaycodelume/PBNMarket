export interface Tier { id: string; label: string; cents: number }
export interface Pack {
  id: string; group: 'outreach' | 'pbn' | 'id' | 'hidden' | 'edu' | 'bundle'; badge: string; ordered: string; name: string; type: string
  metric: string; price: number; unit: 'post' | 'link'; tlds: string; days: string; features: string[]
  quantities: number[]; defaultQty: number; tiers?: Tier[]
}
export interface CartItem { id: string; tier?: string; qty: number }
export interface Line extends CartItem { key: string; name: string; unit: string; unitCents: number; totalCents: number }
export const PACKAGES: Pack[]
export const MAX_QTY: number
export const MAX_ORDER_CENTS: number
export function formatUSD(cents: number): string
export function priceOrder(items: CartItem[]): { lines: Line[]; totalCents: number }
export function contactError(channel: string, value: string): string
export const MAX_TARGETS: number
export interface Target { url: string; keyword: string }
