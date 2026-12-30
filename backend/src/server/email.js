import { collections } from './db.js'
import { formatUSD } from '../lib/catalog.js'

// Sent through Resend's HTTP API. Both values are needed; without them no email is attempted or claimed.
export const emailReady = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)

const escape = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

function message(o) {
  const items = o.lines.map((l) => `<li>${l.qty.toLocaleString('en-US')} × ${escape(l.name)}: <b>${formatUSD(l.totalCents)}</b></li>`).join('')
  const targets = (o.customer.targets ?? []).map((t) => `<li style="word-break:break-all">${escape(t.url)}${t.keyword ? ` (keyword: ${escape(t.keyword)})` : ''}</li>`).join('')
  return `<div style="font-family:system-ui,sans-serif;max-width:600px;color:#1d1d1f">
<h1 style="color:#d50f25">Thank you for your order${o.customer.name ? `, ${escape(o.customer.name)}` : ''}</h1>
${o.test ? '<p style="background:#fef3c7;padding:10px"><b>TEST ORDER.</b> No real money moved and nothing will be delivered.</p>' : ''}
<p>Your payment has been confirmed.</p><p>Order number: <b>${escape(o.ref)}</b><br>Total paid: <b>${formatUSD(o.total_cents)} USD</b></p>
<h3>Items</h3><ul>${items}</ul>${targets ? `<h3>URLs and keywords</h3><ul>${targets}</ul>` : ''}
<p>Questions? Reply to this email or write to hello@pbnmarket.id.</p></div>`
}

/** Emails a paid order to the buyer once. Never throws: a mail problem must not affect the payment. */
export async function sendOrderEmail(ref) {
  if (!emailReady()) return
  try {
    const { orders } = await collections()
    // Claim first, so the return page and the webhook cannot both send it.
    const claim = await orders.updateOne(
      { ref, status: { $in: ['paid', 'partially_refunded'] }, email_sent_at: null, $or: [{ email_claimed_at: null }, { email_claimed_at: { $lt: new Date(Date.now() - 2 * 60_000) } }] },
      { $set: { email_claimed_at: new Date() } })
    if (!claim.modifiedCount) return
    const order = await orders.findOne({ ref })
    let id
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(8000),
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `order-${ref}` },
        body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [order.customer.email], reply_to: 'hello@pbnmarket.id', subject: `${order.test ? '[TEST] ' : ''}Your PBN Market order ${ref}`, html: message(order) }),
      })
      id = res.ok ? (await res.json()).id : undefined
      if (!id) console.error('Order email rejected', ref, res.status)
    } catch (e) {
      console.error('Order email failed', ref, e.message)
    }
    // Only an accepted message counts as sent. A failed one is released for the next retry.
    await orders.updateOne({ ref }, { $set: id ? { email_sent_at: new Date(), email_id: id } : { email_claimed_at: null } })
  } catch (e) {
    console.error('Order email failed', ref, e.message)
  }
}
