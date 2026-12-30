'use client'

import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from '@/lib/router'
import { Anchor, Check, Link2, Lock, Mail, Minus, Plus, ShieldCheck, Trash2, User, type LucideIcon } from 'lucide-react'
import { PACKAGES, contactError, MAX_TARGETS, formatUSD, priceOrder, MAX_ORDER_CENTS, MAX_QTY } from '@/lib/catalog'
import { siPaypal } from 'simple-icons'
import { looks } from '@/components/PackageCard'
import { channels, Logo } from '@/components/ContactWidget'
import { useStore } from '@/lib/store'

const fields = { name: '', email: '', channel: 'whatsapp', contact: '' }

export default function Checkout() {
  const { items, ready: cartReady, config, setItem, remove } = useStore()
  const [params] = useSearchParams()
  const [form, setForm] = useState(fields)
  const [targets, setTargets] = useState([{ id: 0, url: '', keyword: '' }])
  const nextId = useRef(1)
  const editTarget = (id: number, key: 'url' | 'keyword', value: string) => setTargets((list) => list.map((t) => (t.id === id ? { ...t, [key]: value } : t)))
  const [method, setMethod] = useState<'paypal'>('paypal')
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!cartReady) return <div className="min-h-[60vh]" aria-busy="true" />

  if (!items.length) return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold">Your order is empty</h1>
      <p className="mt-2 text-muted">Choose a package to get started.</p>
      <Link to="/#packages" className="btn mt-6 bg-primary text-white">Browse packages</Link>
    </div>
  )

  const { lines, totalCents } = priceOrder(items)
  const tooBig = totalCents > MAX_ORDER_CENTS
  const active = method
  const ready = config[active].ready

  async function pay(e: FormEvent) {
    e.preventDefault()
    if (!ready || tooBig) return
    const invalid = contactError(form.channel, form.contact)
    if (invalid) return setError(invalid)
    setBusy(true); setError('')
    try {
      const res = await fetch(`/api/${active}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'create', items, customer: { ...form, targets: targets.map(({ url, keyword }) => ({ url, keyword })) } }) })
      const data = await res.json()
      if (!res.ok || !data.url) throw new Error(data.error || 'Payment could not be started.')
      window.location.assign(data.url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment could not be started.')
      setBusy(false)
    }
  }

  const control = 'field !bg-blush !py-2.5 !pl-10 font-normal transition focus:!border-primary focus:!bg-white focus:shadow-lg focus:shadow-primary/10'
  // Progress shown at the top; it follows what has actually been filled in.
  const progress = [
    ['Details', Boolean(/^\S+@\S+\.\S+$/.test(form.email) && targets.some((t) => t.url.trim()) && targets.every((t) => t.url.trim() || !t.keyword.trim()) && !contactError(form.channel, form.contact)), 'details'],
    ['Payment', ready, 'payment'],
    ['Confirm', agree, 'confirm'],
  ] as const

  const input = (key: keyof typeof fields, label: string, extra: { type?: string; required?: boolean; placeholder?: string; rows?: number; max: number; auto?: string; icon: LucideIcon }) => (
    <label className="block text-sm font-semibold">
      {label}{!extra.required && <span className="font-normal text-muted"> (optional)</span>}
      <span className="relative mt-1.5 block">
        <extra.icon size={17} aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 text-muted peer-focus:text-primary" />
        {extra.rows
          ? <textarea className={control} rows={extra.rows} maxLength={extra.max} required={extra.required} placeholder={extra.placeholder} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          : <input className={control} type={extra.type ?? 'text'} autoComplete={extra.auto} maxLength={extra.max} required={extra.required} placeholder={extra.placeholder} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
      </span>
    </label>
  )

  const step = (n: number, title: string, hint: string, children: ReactNode) => (
    <section id={progress[n - 1][2]} className="scroll-mt-20 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-8">
      <div className="flex items-center gap-3 border-b border-line pb-4">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-base font-bold text-white shadow-lg transition ${progress[n - 1][1] ? 'bg-[#0b8a65] shadow-[#0b8a65]/30' : 'bg-gradient-to-br from-primary to-[#ff5a36] shadow-primary/30'}`}>{progress[n - 1][1] ? <Check size={19} strokeWidth={3} /> : n}</span>
        <div>
          <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
          <p className="text-sm text-muted">{hint}</p>
        </div>
      </div>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  )

  const stepper = 'grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-white disabled:opacity-30'

  return (
    <div className="hero-glow">
      <div className="mx-auto max-w-site px-4 py-8 md:py-12">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#161114] p-5 text-white shadow-2xl shadow-primary/15 sm:p-8 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(50%_120%_at_0%_0%,rgb(213_15_37/0.6),transparent_70%),radial-gradient(40%_100%_at_100%_100%,rgb(255_106_61/0.3),transparent_70%)]" />
          <div>
            <h1 className="text-3xl font-bold md:text-5xl">Secure your order.</h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-white/70 sm:text-base"><ShieldCheck size={18} className="shrink-0 text-[#3ddc97]" />{ready ? 'Payment happens on PayPal’s own page.' : 'Online payment is not active yet.'}</p>
          </div>
          <ol aria-label="Checkout progress" className="mt-5 grid grid-cols-3 gap-2 lg:mt-0 lg:w-[26rem]">
            {progress.map(([label, done, id], i) => (
              <li key={id}>
                <a href={`#${id}`} className="block rounded-2xl border border-white/15 bg-white/5 p-2.5 hover:bg-white/10 sm:p-3">
                  <span className={`block h-1 rounded-full transition-colors duration-500 ${done ? 'bg-[#3ddc97]' : 'bg-white/20'}`} />
                  <span className="mt-2 flex items-center gap-1 text-xs font-semibold sm:text-sm">{done ? <Check size={13} strokeWidth={3} className="text-[#3ddc97]" /> : <span className="text-white/50">{i + 1}.</span>}{label}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
        {!config.stripe.ready && !config.paypal.ready && (
          <div role="status" className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <b>Online payments are not active yet.</b> You cannot pay or place an order here at the moment, and you will not be charged. To ask about your order, email <a href="mailto:hello@pbnmarket.id" className="font-semibold underline">hello@pbnmarket.id</a>.
          </div>
        )}
        {params.get('cancelled') && <p role="status" className="mt-4 rounded-2xl border border-primary/30 bg-white p-4 text-sm">Payment was cancelled. You were not charged, and your order is still here.</p>}

        <form onSubmit={pay} className="mt-8 grid items-start gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-8">
          <div className="min-w-0 space-y-6">
            {step(1, 'Your details and brief', 'Tell us who you are and what to promote.', <>
              <div className="grid gap-4 sm:grid-cols-2">
                {input('email', 'Email', { required: true, type: 'email', icon: Mail, max: 150, auto: 'email' })}
                {input('name', 'Full name', { icon: User, max: 100, auto: 'name' })}
              </div>
              <p className={`text-xs ${config.email ? 'text-muted' : 'rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-900'}`}>
                {config.email ? 'Your order confirmation is emailed to this address after payment is confirmed.' : <><b>Order confirmation email: pending setup.</b> The email service is not connected yet, so no email will be sent. You can download a receipt after payment.</>}
              </p>
              <fieldset>
                <legend className="text-sm font-semibold">Your WhatsApp or Telegram <span className="text-primary">(required)</span></legend>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <div className="grid shrink-0 grid-cols-2 gap-1 rounded-xl bg-blush p-1">
                    {channels.slice(0, 2).map((ch) => {
                      const id = ch.name.toLowerCase()
                      return (
                        <label key={id} className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold has-focus-visible:ring-2 has-focus-visible:ring-primary ${form.channel === id ? 'bg-white shadow' : 'text-muted'}`}>
                          <input type="radio" name="channel" className="sr-only" checked={form.channel === id} onChange={() => { setForm({ ...form, channel: id }); setError('') }} />
                          <Logo path={ch.icon.path} color={ch.color} className="h-6 w-6" />{ch.name}
                        </label>
                      )
                    })}
                  </div>
                  <input aria-label={form.channel === 'whatsapp' ? 'WhatsApp number' : 'Telegram username'} aria-describedby="contact-help" className="field min-w-0 !bg-blush focus:!bg-white" required maxLength={40}
                    inputMode={form.channel === 'whatsapp' ? 'tel' : 'text'} placeholder={form.channel === 'whatsapp' ? '+62 812 3456 7890' : '@yourusername'} value={form.contact} onChange={(e) => { setForm({ ...form, contact: e.target.value }); setError('') }} />
                </div>
                <p id="contact-help" className={`mt-1 text-xs ${form.contact && contactError(form.channel, form.contact) ? 'text-primary' : 'text-muted'}`}>{form.contact && contactError(form.channel, form.contact) || 'We use this to contact you about your order.'}</p>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-semibold">Target URLs and keywords</legend>
                <p className="mt-0.5 text-xs text-muted">Add each page with the keyword (anchor text) it should use. Keyword is optional.</p>
                <ol className="mt-2 space-y-3">
                  {targets.map((t, i) => (
                    <li key={t.id} className="rounded-2xl border border-line p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-muted">Link {i + 1}</span>
                        {targets.length > 1 && <button type="button" aria-label={`Remove link ${i + 1}`} className="-my-1 grid h-8 w-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-blush hover:text-primary" onClick={() => setTargets((list) => list.filter((x) => x.id !== t.id))}><Trash2 size={15} /></button>}
                      </div>
                      <div className="mt-1.5 grid gap-2 sm:grid-cols-[1.5fr_1fr]">
                        <span className="relative block">
                          <Link2 size={17} aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 text-muted" />
                          <input aria-label={`Target URL ${i + 1}`} className={control} maxLength={400} required={i === 0 || Boolean(t.keyword.trim())} autoFocus={i > 0} placeholder="https://yoursite.com/page" value={t.url} onChange={(e) => editTarget(t.id, 'url', e.target.value)} />
                        </span>
                        <span className="relative block">
                          <Anchor size={17} aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 text-muted" />
                          <input aria-label={`Keyword ${i + 1}`} className={control} maxLength={80} placeholder="Keyword" value={t.keyword} onChange={(e) => editTarget(t.id, 'keyword', e.target.value)} />
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
                <button type="button" disabled={targets.length >= MAX_TARGETS} className="btn mt-3 w-full border-2 border-dashed border-primary/40 text-sm text-primary hover:bg-primary/5" onClick={() => setTargets((list) => [...list, { id: nextId.current++, url: '', keyword: '' }])}>
                  <Plus size={17} />Add another URL and keyword
                </button>
                {targets.length >= MAX_TARGETS && <p className="mt-1 text-xs text-muted">Maximum {MAX_TARGETS} per order. Send more by email.</p>}
              </fieldset>
            </>)}

            {step(2, 'Payment method', 'You will pay on the provider’s hosted page.', <>
              <div className="grid gap-3 sm:grid-cols-2">
                {([['paypal', 'PayPal', siPaypal.path, '#003087']] as const).map(([id, label, mark, color]) => (
                  <label key={id} className={`relative flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition ${active === id ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10' : 'border-line hover:-translate-y-0.5 hover:border-ink/30'}`}>
                    <input type="radio" name="method" className="sr-only" checked={active === id} onChange={() => setMethod(id)} />
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white" style={{ background: color }}><svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden="true"><path d={mark} /></svg></span>
                    <span className="min-w-0 pr-5">
                      <span className="block font-bold">{label}</span>
                      <span className="text-xs text-muted">{!config[id].ready ? 'Pending setup' : config[id].test ? 'Test mode, no real money' : 'Secure hosted checkout'}</span>
                    </span>
                    {active === id && <span className="absolute top-3 right-3 grid h-5 w-5 place-items-center rounded-full bg-primary text-white"><Check size={13} /></span>}
                  </label>
                ))}
              </div>
              {!ready && <p className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">This payment method is not connected yet, so it cannot take a payment. Your order has <b>not</b> been placed or paid.</p>}
            </>)}

            {step(3, 'Confirm and pay', 'Check the total, then continue.', <>
              <label className="flex gap-3 text-sm">
                <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
                <span>I understand paid and PBN links can breach search engine guidelines and that rankings are not guaranteed, and I accept the <Link to="/terms" target="_blank" className="font-semibold text-primary underline">Terms</Link> and <Link to="/disclaimer" target="_blank" className="font-semibold text-primary underline">Disclaimer</Link>.</span>
              </label>
              {error && <p role="alert" className="rounded-2xl bg-primary/5 p-4 text-sm text-primary-dark">{error}</p>}
              <button type="submit" disabled={!ready || busy || tooBig} className="btn w-full bg-primary py-4 text-lg text-white shadow-lg shadow-primary/25 hover:bg-primary-dark">
                <Lock size={18} />{busy ? 'Redirecting…' : !ready ? 'Payment pending setup' : `Pay ${formatUSD(totalCents)}`}
              </button>
              <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-muted">
                {['Hosted payment page', 'Card numbers never stored here', 'Total shown in USD'].map((t) => <li key={t} className="flex items-center gap-1"><Check size={13} strokeWidth={3} className="text-[#0b8a65]" />{t}</li>)}
              </ul>
            </>)}
          </div>

          <aside className="order-first min-w-0 overflow-hidden rounded-3xl border border-line bg-white shadow-xl shadow-black/5 lg:sticky lg:top-24 lg:order-none lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            <div className="bg-[radial-gradient(80%_140%_at_100%_0%,rgb(213_15_37/0.65),transparent_70%)] bg-[#161114] p-5 text-white sm:p-7">
              <h2 className="text-sm font-semibold text-white/65">Order total · {lines.length} package{lines.length > 1 && 's'}</h2>
              <p className="mt-1 text-4xl font-bold break-words sm:text-5xl" aria-live="polite">{formatUSD(totalCents)}<span className="ml-2 text-base font-medium text-white/60">USD</span></p>
            </div>
            <ul className="space-y-3 p-4 sm:p-5">
              {lines.map((l) => {
                const group = PACKAGES.find((x) => x.id === l.id)!.group
                const { icon: Icon, color } = looks[group]
                return (
                <li key={l.key} className="rounded-2xl border border-line border-l-4 p-4 transition hover:shadow-lg hover:shadow-black/5" style={{ borderLeftColor: color }}>
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: color }}><Icon size={17} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{l.name}</p>
                      <p className="text-sm text-muted">{formatUSD(l.unitCents)} per {l.unit}</p>
                    </div>
                    <button type="button" aria-label={`Remove ${l.name}`} className="-mt-2 -mr-2 grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-muted hover:bg-blush hover:text-primary" onClick={() => remove(l.key)}><Trash2 size={17} /></button>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="flex items-center rounded-full bg-blush p-0.5">
                      <button type="button" aria-label={`Decrease ${l.name}`} className={stepper} disabled={l.qty <= 1} onClick={() => setItem({ id: l.id, tier: l.tier, qty: l.qty - 1 })}><Minus size={15} /></button>
                      <input aria-label={`Quantity for ${l.name}`} className="w-14 bg-transparent text-center text-base font-semibold" inputMode="numeric" key={l.qty} defaultValue={l.qty}
                        onBlur={(e) => {
                          const n = Math.min(Number(e.target.value.replace(/\D/g, '')), MAX_QTY)
                          if (n >= 1) setItem({ id: l.id, tier: l.tier, qty: n }); else e.target.value = String(l.qty)
                        }}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }} />
                      <button type="button" aria-label={`Increase ${l.name}`} className={stepper} disabled={l.qty >= MAX_QTY} onClick={() => setItem({ id: l.id, tier: l.tier, qty: l.qty + 1 })}><Plus size={15} /></button>
                    </div>
                    <span className="text-lg font-bold">{formatUSD(l.totalCents)}</span>
                  </div>
                </li>
                )
              })}
            </ul>
            <div className="px-5 pb-5">
              {tooBig && <p className="mb-2 text-sm text-primary">Orders above {formatUSD(MAX_ORDER_CENTS)} need a manual invoice. Please contact us.</p>}
              <Link to="/#packages" className="btn w-full border border-line text-sm hover:border-ink"><Plus size={16} />Add another package</Link>
            </div>
          </aside>
        </form>
      </div>
    </div>
  )
}
