import { dbReady } from '../db.js'
import { findOrder, syncStripe, syncPaypal } from '../orders.js'
import { stripeReady, paypalReady, paypalTest } from '../pay.js'

// The notification body is never trusted. It is only used to learn which order changed;
// the real status is then fetched from Stripe or PayPal with our own secret key.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const provider = req.query.provider
  if (!dbReady() || !(provider === 'stripe' ? stripeReady() : provider === 'paypal' && paypalReady())) return res.status(503).json({ error: 'Not configured' })
  try {
    const event = req.body ?? {}
    const object = (provider === 'stripe' ? event.data?.object : event.resource) ?? {}
    if (provider === 'stripe') {
      const order = String(object.id).startsWith('cs_')
        ? await findOrder('stripe', 'provider_id', object.id)
        : await findOrder('stripe', 'payment_id', String(object.payment_intent ?? ''))
      if (order) await (await syncStripe(order.provider_id)).save?.()
    } else {
      const captureId = event.event_type === 'PAYMENT.CAPTURE.REFUNDED'
        ? object.links?.find((l) => l.rel === 'up')?.href?.split('/').pop()
        : object.id
      const orderId = event.event_type === 'CHECKOUT.ORDER.APPROVED' ? object.id : object.supplementary_data?.related_ids?.order_id
      const order = (orderId && await findOrder('paypal', 'provider_id', orderId)) || await findOrder('paypal', 'payment_id', String(captureId ?? ''))
      if (order) {
        // An approved order means the buyer pressed Pay but may not have returned, so capture it here.
        const sync = await syncPaypal(order.provider_id, { capture: event.event_type === 'CHECKOUT.ORDER.APPROVED', test: paypalTest() })
        if (!sync) throw new Error('PayPal lookup failed')
        await sync.save?.()
      }
    }
    res.status(200).json({ received: true })
  } catch (e) {
    console.error('Webhook failed', e.message)
    res.status(500).json({ error: 'Retry later' }) // the provider will send it again
  }
}
