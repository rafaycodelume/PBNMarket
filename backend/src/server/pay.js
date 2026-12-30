import { randomUUID } from 'node:crypto'
import { priceOrder, contactError, MAX_ORDER_CENTS, MAX_TARGETS } from '../lib/catalog.js'
import { dbReady } from './db.js'

const env = process.env
export const siteUrl = () => (env.SITE_URL || '').replace(/\/$/, '')
// Payments stay off without a database, so no paid order can go unrecorded.
export const stripeReady = () => dbReady() && Boolean(env.STRIPE_SECRET_KEY && siteUrl())
export const paypalReady = () => dbReady() && Boolean(env.PAYPAL_CLIENT_ID && env.PAYPAL_CLIENT_SECRET && siteUrl())
export const stripeTest = () => /^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY || '')
export const paypalTest = () => env.PAYPAL_ENV !== 'live'

export function readOrder(body) {
  const { lines, totalCents } = priceOrder(body?.items)
  if (totalCents > MAX_ORDER_CENTS) throw new Error('Orders above $50,000 need a manual invoice. Please contact us.')
  const c = body?.customer ?? {}
  const text = (v, max) => String(v ?? '').trim().slice(0, max)
  const channel = text(c.channel, 10)
  const contact = text(c.contact, 40)
  const customer = { channel, contact, name: text(c.name, 100), email: text(c.email, 150) }
  const rows = Array.isArray(c.targets) ? c.targets : []
  if (rows.length > MAX_TARGETS) throw new Error(`Add at most ${MAX_TARGETS} URLs per order.`)
  customer.targets = rows.map((t) => ({ url: text(t?.url, 400), keyword: text(t?.keyword, 80) })).filter((t) => t.url || t.keyword)
  if (customer.targets.some((t) => !t.url)) throw new Error('Every keyword needs its target URL.')
  if (!/^\S+@\S+\.\S+$/.test(customer.email) || !customer.targets.length) throw new Error('A valid email and a target URL are required.')
  const invalid = contactError(channel, contact)
  if (invalid) throw new Error(invalid)
  const ref = `PBN-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`
  return { lines, totalCents, customer, ref }
}

export async function stripeRequest(path, params) {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: params ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, ...(params && { 'Content-Type': 'application/x-www-form-urlencoded' }) },
    body: params,
  })
  const data = await res.json()
  if (!res.ok) { console.error('Stripe error', data.error?.type, data.error?.code); throw new Error('Stripe could not process the request.') }
  return data
}

const paypalBase = () => (paypalTest() ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com')

export async function paypalRequest(path, { method = 'GET', body } = {}) {
  const auth = Buffer.from(`${env.PAYPAL_CLIENT_ID}:${env.PAYPAL_CLIENT_SECRET}`).toString('base64')
  const tokenRes = await fetch(`${paypalBase()}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  })
  const token = await tokenRes.json()
  if (!tokenRes.ok) throw new Error('PayPal authentication failed.')
  const res = await fetch(`${paypalBase()}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token.access_token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { ok: res.ok, data: await res.json() }
}
