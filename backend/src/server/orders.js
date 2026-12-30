import { collections } from './db.js'
import { sendOrderEmail } from './email.js'
import { stripeRequest, paypalRequest } from './pay.js'

// An order document is written before the customer is sent to pay. It only counts as an order
// once Stripe or PayPal themselves report the money, via the functions below.
export async function createOrder({ ref, lines, totalCents, customer }, provider, test) {
  const { orders } = await collections()
  await orders.insertOne({
    ref, provider, provider_id: null, payment_id: null, test, status: 'pending', fulfilment: 'new',
    total_cents: totalCents, refunded_cents: 0, lines, customer, created_at: new Date(), paid_at: null,
  })
}

export async function attachProviderId(ref, id) {
  const { orders } = await collections()
  await orders.updateOne({ ref }, { $set: { provider_id: String(id) } })
}

export async function findOrder(provider, column, value) {
  if (!['provider_id', 'payment_id'].includes(column)) throw new Error('Bad column')
  const { orders } = await collections()
  // String() stops query operators such as {"$ne": null} arriving in a request body.
  return orders.findOne({ provider, [column]: String(value) })
}

async function markPaid(provider, providerId, { paymentId, test, refundedCents, totalCents }) {
  const { orders } = await collections()
  await orders.updateOne({ provider, provider_id: providerId, total_cents: totalCents }, [{ $set: {
    payment_id: { $literal: paymentId },
    test,
    refunded_cents: refundedCents,
    paid_at: { $ifNull: ['$paid_at', '$$NOW'] },
    status: { $cond: [{ $gte: [refundedCents, '$total_cents'] }, 'refunded', { $cond: [{ $gt: [refundedCents, 0] }, 'partially_refunded', 'paid'] }] },
  } }])
  const order = await orders.findOne({ provider, provider_id: providerId })
  if (order) await sendOrderEmail(order.ref)
}

const paidStatus = (refunded, total) => (refunded >= total ? 'refunded' : refunded > 0 ? 'partially_refunded' : 'paid')

/** What the buyer may see on the thank-you page and receipt. Null if it cannot be read. */
export async function orderDetails(provider, providerId, ref) {
  try {
    const o = await findOrder(provider, 'provider_id', providerId)
    if (!o || o.ref !== ref) return null
    return {
      name: o.customer.name, email: o.customer.email, channel: o.customer.channel ?? '', contact: o.customer.contact ?? '',
      provider, paymentId: o.payment_id, fulfilment: o.fulfilment, createdAt: o.created_at, paidAt: o.paid_at, refundedCents: o.refunded_cents, emailSentAt: o.email_sent_at ?? null, lines: o.lines, targets: o.customer.targets ?? [],
    }
  } catch (e) {
    console.error('Could not read order', ref, e.message)
    return null
  }
}

export async function syncStripe(sessionId) {
  const s = await stripeRequest(`checkout/sessions/${sessionId}?expand[]=payment_intent.latest_charge`)
  const paid = s.payment_status === 'paid'
  const status = paid ? paidStatus(s.payment_intent?.latest_charge?.amount_refunded ?? 0, s.amount_total) : s.status === 'expired' ? 'failed' : 'pending'
  const result = { paid, status, ref: s.client_reference_id, totalCents: s.amount_total, test: !s.livemode }
  const save = () => markPaid('stripe', sessionId, {
    paymentId: s.payment_intent?.id ?? null, test: result.test, totalCents: s.amount_total,
    refundedCents: s.payment_intent?.latest_charge?.amount_refunded ?? 0,
  })
  return { result, save: result.paid ? save : null }
}

const cents = (amount) => Math.round(Number(amount?.value || 0) * 100)

export async function syncPaypal(orderId, { capture = false, test }) {
  let r = capture
    ? await paypalRequest(`/v2/checkout/orders/${orderId}/capture`, { method: 'POST' })
    : await paypalRequest(`/v2/checkout/orders/${orderId}`)
  if (!r.ok && r.data.details?.[0]?.issue === 'ORDER_ALREADY_CAPTURED') r = await paypalRequest(`/v2/checkout/orders/${orderId}`)
  if (!r.ok) return null
  const unit = r.data.purchase_units?.[0]
  const payment = unit?.payments?.captures?.[0]
  const paid = r.data.status === 'COMPLETED' && ['COMPLETED', 'REFUNDED', 'PARTIALLY_REFUNDED'].includes(payment?.status)
  const refunded = (unit?.payments?.refunds ?? []).filter((x) => x.status === 'COMPLETED').reduce((sum, x) => sum + cents(x.amount), 0)
  const totalCents = cents(payment?.amount ?? unit?.amount)
  const refundedCents = payment?.status === 'REFUNDED' ? totalCents : refunded
  const status = paid ? paidStatus(refundedCents, totalCents) : ['DECLINED', 'FAILED'].includes(payment?.status) || r.data.status === 'VOIDED' ? 'failed' : 'pending'
  const result = { paid, status, ref: payment?.invoice_id || unit?.reference_id, totalCents, test }
  const save = () => markPaid('paypal', orderId, { paymentId: payment.id, test, totalCents, refundedCents })
  return { result, save: paid ? save : null }
}

/** Saves the result without hiding a successful payment from the buyer if the database is briefly down.
 *  The webhook and the dashboard's "Re-check payment" button repair the record later. */
export async function trySave(sync) {
  try { await sync.save?.() } catch (e) { console.error('Could not save payment status', sync.result.ref, e.message) }
}
