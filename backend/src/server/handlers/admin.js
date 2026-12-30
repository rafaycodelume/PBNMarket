import { adminConfigured, checkPassword, endSession, sameOrigin, signedIn, startSession } from '../auth.js'
import { collections, dbReady } from '../db.js'
import { findOrder, syncStripe, syncPaypal } from '../orders.js'
import { paypalTest, stripeTest } from '../pay.js'

const PAGE = 25
// "orders" is strictly real money: live mode and confirmed by the provider.
const VIEWS = {
  orders: { test: false, status: { $ne: 'pending' } },
  unpaid: { test: false, status: 'pending' },
  test: { test: true },
}

async function login(req, res) {
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim()
  const { failures } = await collections()
  await failures.deleteMany({ at: { $lt: new Date(Date.now() - 15 * 60_000) } })
  // Record the attempt before checking it, so parallel guesses cannot slip past the limit.
  await failures.insertOne({ ip, at: new Date() })
  const n = { mine: await failures.countDocuments({ ip }), total: await failures.countDocuments({}) }
  if (n.mine > 5 || n.total > 100) return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' })
  if (!checkPassword(req.body?.password)) return res.status(401).json({ error: 'Wrong password.' })
  await failures.deleteMany({ ip })
  startSession(res)
  res.status(200).json({ ok: true })
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (!adminConfigured() || !dbReady()) {
    return res.status(503).json({ error: 'setup', missing: [
      !dbReady() && 'MONGODB_URI',
      (process.env.ADMIN_PASSWORD || '').length < 12 && 'ADMIN_PASSWORD (at least 12 characters)',
      (process.env.ADMIN_SESSION_SECRET || '').length < 32 && 'ADMIN_SESSION_SECRET (at least 32 random characters)',
    ].filter(Boolean) })
  }
  try {
    if (req.method === 'POST') {
      if (!sameOrigin(req) || !String(req.headers['content-type']).startsWith('application/json')) return res.status(403).json({ error: 'Request blocked.' })
      const { action, value } = req.body ?? {}
      const ref = String(req.body?.ref ?? '')
      if (action === 'login') return await login(req, res)
      if (action === 'logout') { endSession(res); return res.status(200).json({ ok: true }) }
      if (!signedIn(req)) return res.status(401).json({ error: 'Please sign in.' })
      if (action === 'fulfilment' && ['new', 'in_progress', 'completed'].includes(value)) {
        const { orders } = await collections()
        await orders.updateOne({ ref }, { $set: { fulfilment: value } })
        return res.status(200).json({ ok: true })
      }
      if (action === 'sync') {
        const { orders } = await collections()
        const order = await orders.findOne({ ref })
        if (!order?.provider_id || !(await findOrder(order.provider, 'provider_id', order.provider_id))) return res.status(404).json({ error: 'This checkout never reached the payment provider.' })
        // A test record can only be checked with test keys, and a live record with live keys.
        if (order.test !== (order.provider === 'stripe' ? stripeTest() : paypalTest())) return res.status(409).json({ error: 'This order was made in a different payment mode than the current keys.' })
        const sync = order.provider === 'stripe' ? await syncStripe(order.provider_id) : await syncPaypal(order.provider_id, { test: order.test })
        if (!sync) return res.status(502).json({ error: 'The provider could not find this payment.' })
        await sync.save?.()
        return res.status(200).json({ ok: true, paid: sync.result.paid })
      }
      return res.status(400).json({ error: 'Unknown action.' })
    }

    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
    if (!signedIn(req)) return res.status(401).json({ error: 'Please sign in.' })
    const view = Object.hasOwn(VIEWS, req.query.view) ? VIEWS[req.query.view] : VIEWS.orders
    const search = String(req.query.q || '').trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const page = Math.max(0, Math.min(10000, parseInt(req.query.page, 10) || 0))
    const match = { $regex: search, $options: 'i' }
    const filter = search ? { ...view, $or: [{ ref: match }, { 'customer.name': match }, { 'customer.email': match }] } : view
    const { orders } = await collections()
    const [list, total, [stats]] = await Promise.all([
      orders.find(filter, { projection: { _id: 0 } }).sort({ created_at: -1 }).skip(page * PAGE).limit(PAGE).toArray(),
      orders.countDocuments(filter),
      orders.aggregate([
        { $match: VIEWS.orders },
        { $group: {
          _id: null,
          orders: { $sum: 1 },
          revenue: { $sum: { $subtract: ['$total_cents', '$refunded_cents'] } },
          emails: { $addToSet: { $toLower: '$customer.email' } },
          open: { $sum: { $cond: [{ $and: [{ $ne: ['$fulfilment', 'completed'] }, { $ne: ['$status', 'refunded'] }] }, 1, 0] } },
        } },
      ]).toArray(),
    ])
    res.status(200).json({ orders: list, total, pageSize: PAGE, stats: { orders: stats?.orders ?? 0, revenue: stats?.revenue ?? 0, customers: stats?.emails.length ?? 0, open: stats?.open ?? 0 } })
  } catch (e) {
    console.error('Admin API error', e.message)
    res.status(500).json({ error: 'The database could not be reached. Check MONGODB_URI.' })
  }
}
