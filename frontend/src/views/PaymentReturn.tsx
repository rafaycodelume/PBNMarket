'use client'

import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from '@/lib/router'
import { AlertTriangle, Check, CheckCircle2, Clock3, Copy, Download, Loader2, Mail, RefreshCw } from 'lucide-react'
import { formatUSD } from '@/lib/catalog'
import { downloadReceipt, statusLabel, type OrderDetails, type Payment } from '@/lib/receipt'
import { channels, Logo } from '@/components/ContactWidget'
import { useStore } from '@/lib/store'

interface Result extends Payment { paid: boolean; order: OrderDetails | null }

const fulfilmentLabel: Record<string, string> = { new: 'Received, waiting to start', in_progress: 'In progress', completed: 'Completed' }

// Everything shown here comes from our server after it has asked Stripe or PayPal. The URL alone proves nothing.
export default function PaymentReturn() {
  const [params] = useSearchParams()
  const { clear, ready, config } = useStore()
  const [result, setResult] = useState<Result | null>(null)
  const [failed, setFailed] = useState(false)
  const [copied, setCopied] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (!ready || started.current) return // wait for the saved cart before possibly clearing it
    started.current = true
    const provider = params.get('provider')
    const request = provider === 'stripe'
      ? fetch(`/api/stripe?session_id=${encodeURIComponent(params.get('session_id') ?? '')}`)
      : provider === 'paypal'
        ? fetch('/api/paypal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'capture', orderId: params.get('token') }) })
        : Promise.reject()
    request.then(async (r) => {
      if (!r.ok) throw new Error()
      const data: Result = await r.json()
      setResult(data)
      if (data.paid) clear()
    }).catch(() => setFailed(true))
  }, [ready])

  if (!result && !failed) return (
    <div className="mx-auto max-w-lg px-4 py-28 text-center" role="status">
      <Loader2 className="mx-auto animate-spin text-primary" size={48} />
      <h1 className="mt-4 text-2xl font-bold">Checking your payment…</h1>
    </div>
  )

  const status = result?.status ?? 'failed'
  const paid = status === 'paid' || status === 'partially_refunded'
  const order = result?.order
  const [title, text, Icon, tone] = !result
    ? ['We could not verify a payment', 'This order is not confirmed as paid. Check your Stripe receipt or PayPal activity before trying again, to avoid paying twice.', AlertTriangle, 'bg-amber-500']
    : status === 'pending' ? ['Thank you. Your payment is not confirmed yet.', 'The payment provider has not confirmed the money. Your order is not marked as paid. Please do not pay again; check back shortly.', Clock3, 'bg-amber-500']
    : status === 'failed' ? ['Payment was not completed', 'This order has not been paid.', AlertTriangle, 'bg-primary']
    : status === 'refunded' ? ['This order was refunded', 'The payment provider reports a full refund.', AlertTriangle, 'bg-ink']
    : [result.test ? 'Thank you. Test order confirmed.' : 'Thank you for your order!', result.test ? 'This was a test payment. No real money moved and nothing will be delivered.' : 'Your payment is confirmed. Keep your order number for any questions.', CheckCircle2, 'bg-[#0b8a65]']

  return (
    <div className="hero-glow">
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-10 md:py-16">
        <div className="rounded-[2rem] border border-line bg-white p-6 text-center shadow-xl shadow-black/5 sm:p-10" role="status">
          <span className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-white ${tone}`}><Icon size={32} /></span>
          <h1 className="mt-4 text-2xl font-bold sm:text-4xl">{title}</h1>
          <p className="mx-auto mt-3 max-w-lg text-muted">{text}</p>
          {result?.ref && (
            <div className="mt-6 rounded-3xl bg-blush p-4">
              <p className="text-xs font-semibold text-muted">Order number</p>
              <p className="flex items-center justify-center gap-2 text-xl font-bold break-all sm:text-2xl">
                {result.ref}
                <button type="button" aria-label="Copy order number" className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full bg-white" onClick={() => navigator.clipboard.writeText(result.ref).then(() => setCopied(true))}>{copied ? <Check size={17} /> : <Copy size={17} />}</button>
              </p>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                <div><dt className="text-muted">Payment</dt><dd className="font-bold">{result.test && 'Test · '}{statusLabel[status]}</dd></div>
                <div><dt className="text-muted">Order status</dt><dd className="font-bold">{!paid ? 'Not confirmed' : order ? fulfilmentLabel[order.fulfilment] : 'Details not available'}</dd></div>
                <div><dt className="text-muted">{paid ? 'Amount paid' : 'Order amount'}</dt><dd className="font-bold">{formatUSD(result.totalCents)}</dd></div>
              </dl>
            </div>
          )}
          {paid && order && (order.emailSentAt
            ? <p className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-900">A confirmation email was sent to <b className="break-all">{order.email}</b>. Check your spam folder if you do not see it.</p>
            : <p className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"><b>Confirmation email pending.</b> {config.email ? 'It has not been sent yet.' : 'Our email service is not set up yet, so no email has been sent.'} Please download your receipt and keep your order number.</p>)}
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {paid && result && order && <button type="button" className="btn bg-primary text-white hover:bg-primary-dark" onClick={() => downloadReceipt(result, order)}><Download size={18} />Download receipt</button>}
            {status === 'pending' && <button type="button" className="btn bg-primary text-white" onClick={() => window.location.reload()}><RefreshCw size={18} />Check again</button>}
            <Link to={paid ? '/' : '/checkout'} className="btn border border-line bg-white">{paid ? 'Back to home' : 'Back to checkout'}</Link>
          </div>
          {paid && !order && <p className="mt-3 text-sm text-amber-900">Your payment is confirmed, but the order details could not be loaded for a receipt. Email us your order number.</p>}
          {paid && order && <p className="mt-3 text-xs text-muted">The receipt opens in your browser, where you can print it or save it as PDF.</p>}
        </div>

        {order && (
          <section className="rounded-3xl border border-line bg-white p-5 sm:p-8">
            <h2 className="text-xl font-bold">Order details</h2>
            <ul className="mt-3 divide-y divide-line">
              {order.lines.map((l) => <li key={l.key} className="flex justify-between gap-3 py-3"><span>{l.qty.toLocaleString('en-US')} × {l.name}</span><b>{formatUSD(l.totalCents)}</b></li>)}
            </ul>
            {order.targets?.length > 0 && (
              <ul className="mb-3 space-y-2 border-t border-line pt-3 text-sm">
                {order.targets.map((t, i) => <li key={i} className="rounded-xl bg-blush p-3"><span className="block font-semibold break-all">{t.url}</span><span className="text-muted">Keyword: {t.keyword || '—'}</span></li>)}
              </ul>
            )}
            <p className="border-t border-line pt-3 text-sm break-words text-muted">{[order.name, order.email, order.contact && `${order.channel === 'telegram' ? 'Telegram' : 'WhatsApp'}: ${order.contact}`].filter(Boolean).join(' · ')}</p>
          </section>
        )}

        <section className="rounded-3xl border border-line bg-white p-5 sm:p-8">
          <h2 className="text-xl font-bold">Contact us</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            <li><a href={`mailto:hello@pbnmarket.id?subject=${encodeURIComponent(`Order ${result?.ref ?? ''}`)}`} className="flex h-full items-center gap-3 rounded-2xl bg-blush p-3 hover:bg-line">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-white"><Mail size={20} /></span>
              <span className="min-w-0"><span className="block font-semibold">Email</span><span className="block text-sm break-all text-muted">hello@pbnmarket.id</span></span>
            </a></li>
            {channels.map((c) => {
              const row = (
                <>
                  <Logo path={c.icon.path} color={c.color} className="h-11 w-11" />
                  <span className="min-w-0"><span className="block font-semibold">{c.name}</span>
                    {c.href ? <span className="block truncate text-sm text-muted">{c.detail}</span> : <span className="inline-block rounded border border-dashed border-amber-500 bg-amber-50 px-1.5 text-xs font-medium text-amber-900">{c.placeholder}</span>}
                  </span>
                </>
              )
              return <li key={c.name}>{c.href ? <a href={c.href} target="_blank" rel="noopener noreferrer" className="flex h-full items-center gap-3 rounded-2xl bg-blush p-3 hover:bg-line">{row}</a> : <div className="flex h-full items-center gap-3 rounded-2xl bg-blush p-3">{row}</div>}</li>
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
