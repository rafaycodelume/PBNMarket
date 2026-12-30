import { readOrder, siteUrl, stripeReady, stripeRequest, stripeTest } from '../pay.js'
import { attachProviderId, createOrder, orderDetails, syncStripe, trySave } from '../orders.js'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (!stripeReady()) return res.status(503).json({ error: 'Stripe is not configured yet. No payment was taken.' })
  try {
    if (req.method === 'GET') {
      const id = String(req.query.session_id || '')
      if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) return res.status(400).json({ error: 'Invalid session.' })
      const sync = await syncStripe(id)
      await trySave(sync)
      return res.status(200).json({ ...sync.result, order: await orderDetails('stripe', id, sync.result.ref) })
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

    let order
    try { order = readOrder(req.body) } catch (e) { return res.status(400).json({ error: e.message }) }
    const { lines, customer, ref } = order
    const params = new URLSearchParams({
      mode: 'payment',
      client_reference_id: ref,
      customer_email: customer.email,
      success_url: `${siteUrl()}/payment/return?provider=stripe&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/checkout?cancelled=1`,
    })
    lines.forEach((l, i) => {
      params.set(`line_items[${i}][quantity]`, String(l.qty))
      params.set(`line_items[${i}][price_data][currency]`, 'usd')
      params.set(`line_items[${i}][price_data][unit_amount]`, String(l.unitCents))
      params.set(`line_items[${i}][price_data][product_data][name]`, l.name)
    })
    // The campaign brief is stored on the Stripe payment (metadata values max 500 characters).
    const meta = { ref, name: customer.name, [customer.channel]: customer.contact }
    customer.targets.forEach((t, i) => { meta[`target_${i + 1}`] = `${t.url} | ${t.keyword}`.slice(0, 500) })
    for (const [k, v] of Object.entries(meta)) if (v) {
      params.set(`metadata[${k}]`, v)
      params.set(`payment_intent_data[metadata][${k}]`, v)
    }
    await createOrder(order, 'stripe', stripeTest()) // saved first: if this fails, no payment starts
    const session = await stripeRequest('checkout/sessions', params)
    await attachProviderId(ref, session.id)
    res.status(200).json({ url: session.url })
  } catch (e) {
    console.error('Stripe checkout error', e.message)
    res.status(502).json({ error: 'Stripe checkout could not be completed. Please try again.' })
  }
}
