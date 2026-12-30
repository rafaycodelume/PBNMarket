import { formatUSD } from '@/lib/catalog'

export interface OrderDetails {
  name: string; email: string; channel: string; contact: string; provider: 'stripe' | 'paypal'; paymentId: string | null
  emailSentAt: string | null; fulfilment: string; createdAt: string; paidAt: string | null; refundedCents: number
  targets: { url: string; keyword: string }[]
  lines: { key: string; name: string; qty: number; unit: string; unitCents: number; totalCents: number }[]
}
export interface Payment { ref: string; totalCents: number; test: boolean; status: 'paid' | 'pending' | 'failed' | 'refunded' | 'partially_refunded' }

export const statusLabel = { paid: 'Paid', pending: 'Not confirmed yet', failed: 'Not paid', refunded: 'Refunded', partially_refunded: 'Partly refunded' }
const escape = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** A self-contained file that opens in any browser and can be printed or saved as PDF. */
export function receiptHtml(p: Payment, o: OrderDetails) {
  const rows = o.lines.map((l) => `<tr><td>${escape(l.name)}</td><td>${l.qty.toLocaleString('en-US')} ${escape(l.unit)}</td><td>${formatUSD(l.unitCents)}</td><td>${formatUSD(l.totalCents)}</td></tr>`).join('')
  const meta = [
    ['Order number', p.ref], ['Payment status', statusLabel[p.status]], ['Paid on', o.paidAt ? new Date(o.paidAt).toUTCString() : '—'],
    ['Paid via', o.provider === 'stripe' ? 'Stripe' : 'PayPal'], ['Payment ID', o.paymentId ?? '—'],
    ['Customer', o.name || '—'], ['Email', o.email], ...(o.contact ? [[o.channel === 'telegram' ? 'Telegram' : 'WhatsApp', o.contact]] : []),
  ].map(([k, v]) => `<p><span>${k}</span><b>${escape(v)}</b></p>`).join('')
  const targets = (o.targets ?? []).map((t) => `<tr><td style="overflow-wrap:anywhere">${escape(t.url)}</td><td>${escape(t.keyword || '—')}</td></tr>`).join('')
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Receipt ${escape(p.ref)}</title>
<style>body{font:14px/1.5 system-ui,sans-serif;color:#1d1d1f;max-width:720px;margin:32px auto;padding:0 20px}h1{color:#d50f25;margin:0}
p{display:flex;justify-content:space-between;gap:16px;margin:4px 0}p span{color:#6e6e73}b{text-align:right;overflow-wrap:anywhere}
table{width:100%;border-collapse:collapse;margin:24px 0}th,td{text-align:left;padding:8px 4px;border-bottom:1px solid #e5e5ea}td:last-child,th:last-child{text-align:right}
.test{background:#fef3c7;padding:10px;border-radius:8px;font-weight:700}.total{font-size:20px}</style>
<h1>PBN Market</h1><h2>Payment receipt</h2>${p.test ? '<div class="test">TEST PAYMENT. No real money moved. This is not a valid receipt.</div>' : ''}
${meta}${targets ? `<table><tr><th>Target URL</th><th>Keyword</th></tr>${targets}</table>` : ''}<table><tr><th>Package</th><th>Quantity</th><th>Unit price</th><th>Amount</th></tr>${rows}</table>
<p class="total"><span>Total</span><b>${formatUSD(p.totalCents)} USD</b></p>${o.refundedCents ? `<p><span>Refunded</span><b>${formatUSD(o.refundedCents)}</b></p>` : ''}
<p style="margin-top:32px"><span>Questions</span><b>hello@pbnmarket.id</b></p></html>`
}

export function downloadReceipt(p: Payment, o: OrderDetails) {
  const url = URL.createObjectURL(new Blob([receiptHtml(p, o)], { type: 'text/html' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `PBN-Market-${p.test ? 'TEST-' : ''}receipt-${p.ref}.html` })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
