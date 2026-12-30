import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

const env = process.env
const HOURS = 8
export const adminConfigured = () => (env.ADMIN_PASSWORD || '').length >= 12 && (env.ADMIN_SESSION_SECRET || '').length >= 32

const hash = (v) => createHash('sha256').update(String(v)).digest()
const same = (a, b) => timingSafeEqual(hash(a), hash(b))
// The password is part of the signature, so changing it signs everyone out.
const sign = (expires) => createHmac('sha256', env.ADMIN_SESSION_SECRET).update(`${expires}.${hash(env.ADMIN_PASSWORD).toString('hex')}`).digest('hex')
const cookie = (value, maxAge) => `pbn_admin=${value}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`

export const checkPassword = (password) => adminConfigured() && same(password, env.ADMIN_PASSWORD)

export function startSession(res) {
  const expires = Date.now() + HOURS * 3600_000
  res.setHeader('Set-Cookie', cookie(`${expires}.${sign(expires)}`, HOURS * 3600))
}
export const endSession = (res) => res.setHeader('Set-Cookie', cookie('', 0))

export function signedIn(req) {
  if (!adminConfigured()) return false
  const match = /(?:^|;\s*)pbn_admin=(\d+)\.([a-f0-9]{64})/.exec(req.headers.cookie || '')
  return Boolean(match && Number(match[1]) > Date.now() && same(match[2], sign(match[1])))
}

export function sameOrigin(req) {
  const origin = req.headers.origin
  try { return !origin || new URL(origin).host === req.headers.host } catch { return false }
}
