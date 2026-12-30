import { readOrder, siteUrl, paypalReady, paypalRequest, paypalTest } from '../pay.js'
import { formatUSD } from '../../lib/catalog.js'
import { attachProviderId, createOrder, orderDetails, findOrder, syncPaypal, trySave } from '../orders.js'

const money = (cents) => ({ currency_code: 'USD', value: (cents / 100).toFixed(2) })

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (!paypalReady()) return res.status(503).json({ error: 'PayPal is not configured yet. No payment was taken.' })
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  try {
    if (req.body?.action === 'capture') {
      const id = String(req.body.orderId || '')
      if (!/^[A-Z0-9]{10,30}$/.test(id)) return res.status(400).json({ error: 'Invalid order.' })
      if (!(await findOrder('paypal', 'provider_id', id))) return res.status(404).json({ error: 'Unknown order.' })
      const sync = await syncPaypal(id, { capture: true, test: paypalTest() })
      if (!sync) return res.status(402).json({ error: 'PayPal did not complete this payment.' })
      await trySave(sync)
      return res.status(200).json({ ...sync.result, order: await orderDetails('paypal', id, sync.result.ref) })
    }

    let order
    try { order = readOrder(req.body) } catch (e) { return res.status(400).json({ error: e.message }) }
    const { lines, totalCents, ref } = order
    await createOrder(order, 'paypal', paypalTest()) // saved first: if this fails, no payment starts
    const r = await paypalRequest('/v2/checkout/orders', {
      method: 'POST',
      body: {
        intent: 'CAPTURE',
        purchase_units: [{
          reference_id: ref,
          invoice_id: ref,
          description: lines.map((l) => `${l.qty}x ${l.name} @ ${formatUSD(l.unitCents)}`).join('; ').slice(0, 127),
          amount: { ...money(totalCents), breakdown: { item_total: money(totalCents) } },
          items: lines.map((l) => ({ name: l.name.slice(0, 127), quantity: String(l.qty), unit_amount: money(l.unitCents), category: 'DIGITAL_GOODS' })),
        }],
        payment_source: { paypal: { experience_context: {
          brand_name: 'PBN Market', user_action: 'PAY_NOW', shipping_preference: 'NO_SHIPPING',
          return_url: `${siteUrl()}/payment/return?provider=paypal`,
          cancel_url: `${siteUrl()}/checkout?cancelled=1`,
        } } },
      },
    })
    const url = r.data.links?.find((l) => l.rel === 'payer-action' || l.rel === 'approve')?.href
    if (!r.ok || !url) return res.status(502).json({ error: 'PayPal could not create the order.' })
    await attachProviderId(ref, r.data.id)
    res.status(200).json({ url })
  } catch (e) {
    console.error('PayPal checkout error', e.message)
    res.status(502).json({ error: 'PayPal checkout could not be completed. Please try again.' })
  }
}
