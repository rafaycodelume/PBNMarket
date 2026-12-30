'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { ChevronDown, LogOut, RefreshCw, Search } from 'lucide-react'
import { formatUSD, type Line, type Target } from '@/lib/catalog'

interface Order {
  ref: string; provider: 'stripe' | 'paypal'; provider_id: string | null; payment_id: string | null; test: boolean
  status: string; fulfilment: string; total_cents: number; refunded_cents: number; lines: Line[]
  customer: Record<'name' | 'email' | 'channel' | 'contact', string> & { targets?: Target[]; urls?: string; anchors?: string }
  created_at: string; paid_at: string | null; email_sent_at?: string | null
}
interface Data { orders: Order[]; total: number; pageSize: number; stats: { orders: number; revenue: number; customers: number; open: number } }
type State = { kind: 'loading' } | { kind: 'setup'; missing: string[] } | { kind: 'login' } | { kind: 'error'; message: string } | { kind: 'ready'; data: Data }

const views = [['orders', 'Real orders'], ['unpaid', 'Unpaid checkouts'], ['test', 'Test payments']] as const
const statusStyle: Record<string, string> = { paid: 'bg-green-100 text-green-800', pending: 'bg-amber-100 text-amber-900', refunded: 'bg-red-100 text-red-800', partially_refunded: 'bg-red-100 text-red-800' }
const when = (v: string | null) => (v ? new Date(v).toLocaleString() : '—')

const post = (body: object) => fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

export default function Admin() {
  const [state, setState] = useState<State>({ kind: 'loading' })
  const [view, setView] = useState<string>('orders')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState('')
  const latest = useRef(0)

  const load = useCallback(async () => {
    const id = ++latest.current // ignore a slow reply for a tab that is no longer selected
    try {
      const res = await fetch(`/api/admin?${new URLSearchParams({ view, q: search, page: String(page) })}`, { cache: 'no-store' })
      const data = await res.json()
      if (id !== latest.current) return
      if (res.status === 503 && data.error === 'setup') setState({ kind: 'setup', missing: data.missing })
      else if (res.status === 401) setState({ kind: 'login' })
      else if (!res.ok) setState({ kind: 'error', message: data.error })
      else setState({ kind: 'ready', data })
    } catch {
      if (id === latest.current) setState({ kind: 'error', message: 'The admin server could not be reached.' })
    }
  }, [view, search, page])
  useEffect(() => { load() }, [load])

  async function signIn(e: FormEvent) {
    e.preventDefault(); setNotice('')
    const res = await post({ action: 'login', password }).catch(() => null)
    if (res?.ok) { setPassword(''); load() } else setNotice((await res?.json().catch(() => null))?.error ?? 'Sign-in failed.')
  }

  async function act(body: object) {
    setNotice('')
    const res = await post(body).catch(() => null)
    const data = await res?.json().catch(() => null)
    if (!res?.ok) setNotice(data?.error ?? 'That did not work.')
    else if (data.paid === false) setNotice('The provider still shows this checkout as unpaid.')
    load()
  }

  const card = 'rounded-3xl border border-line bg-white p-6 shadow-sm'

  if (state.kind !== 'ready') return (
    <main className="grid min-h-screen place-items-center bg-blush p-4">
      <div className={`${card} w-full max-w-md`}>
        <img src="/logo.svg" alt="" className="h-12 w-12" />
        <h1 className="mt-4 text-2xl font-bold">PBN Market admin</h1>
        {state.kind === 'loading' && <p className="mt-2 text-muted">Loading…</p>}
        {state.kind === 'error' && <><p role="alert" className="mt-2 text-muted">{state.message}</p><button className="btn mt-4 bg-ink text-white" onClick={load}>Try again</button></>}
        {state.kind === 'setup' && (
          <>
            <p className="mt-2 text-muted">The dashboard is locked until these are set in Vercel → Settings → Environment Variables, followed by a redeploy:</p>
            <ul className="mt-4 list-disc space-y-1 pl-5 font-semibold">{state.missing.map((m) => <li key={m} className="break-words">{m}</li>)}</ul>
          </>
        )}
        {state.kind === 'login' && (
          <form onSubmit={signIn} className="mt-4 space-y-3">
            <label className="block text-sm font-semibold">Admin password
              <input type="password" autoComplete="current-password" required autoFocus className="field mt-1.5" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            {notice && <p role="alert" className="text-sm text-primary">{notice}</p>}
            <button className="btn w-full bg-primary text-white">Sign in</button>
          </form>
        )}
      </div>
    </main>
  )

  const { data } = state
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize))
  return (
    <main className="min-h-screen bg-blush">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-site items-center justify-between gap-3 px-4 py-3">
          <h1 className="flex items-center gap-2 text-lg font-bold"><img src="/logo.svg" alt="" className="h-8 w-8" />Admin</h1>
          <div className="flex gap-2">
            <button className="btn border border-line !py-2 text-sm" onClick={load}><RefreshCw size={15} />Refresh</button>
            <button className="btn bg-ink !py-2 text-sm text-white" onClick={async () => { await post({ action: 'logout' }); setState({ kind: 'login' }) }}><LogOut size={15} />Sign out</button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-site px-4 py-6">
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[['Real paid orders', data.stats.orders], ['Net revenue', formatUSD(data.stats.revenue)], ['Customers', data.stats.customers], ['Awaiting delivery', data.stats.open]].map(([label, value]) => (
            <div key={label} className={`${card} !p-4 sm:!p-6`}><dt className="text-sm text-muted">{label}</dt><dd className="mt-1 text-2xl font-bold break-words sm:text-3xl">{value}</dd></div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-muted">These totals count only live payments confirmed by Stripe or PayPal. Test payments and unpaid checkouts are never included.</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2 overflow-x-auto">
            {views.map(([id, label]) => <button key={id} aria-pressed={view === id} onClick={() => { setView(id); setPage(0); setOpen(''); setNotice('') }} className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap ${view === id ? 'bg-ink text-white' : 'bg-white'}`}>{label}</button>)}
          </div>
          <form className="flex w-full gap-2 sm:w-auto" onSubmit={(e) => { e.preventDefault(); setSearch(query); setPage(0) }}>
            <input aria-label="Search orders" className="field !py-2 sm:!w-72" placeholder="Name, email or order ref" value={query} onChange={(e) => setQuery(e.target.value)} />
            <button className="btn bg-white !py-2" aria-label="Search"><Search size={17} /></button>
          </form>
        </div>
        {view === 'test' && <p className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Sandbox records. No real money moved. Do not deliver these.</p>}
        {view === 'unpaid' && <p className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">These customers started checkout but no payment is confirmed. They are not orders.</p>}
        {notice && <p role="alert" className="mt-3 rounded-2xl bg-white p-3 text-sm text-primary">{notice}</p>}

        <ul className="mt-4 space-y-3">
          {!data.orders.length && <li className={`${card} text-center text-muted`}>{search ? 'Nothing matches your search.' : view === 'orders' ? 'No real orders yet.' : 'Nothing here.'}</li>}
          {data.orders.map((o) => (
            <li key={o.ref} className="rounded-2xl border border-line bg-white">
              <button className="flex w-full cursor-pointer items-center gap-3 p-4 text-left" aria-expanded={open === o.ref} onClick={() => setOpen(open === o.ref ? '' : o.ref)}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{o.customer.name || o.customer.email}</span>
                  <span className="block truncate text-sm text-muted">{o.ref} · {when(o.created_at)}</span>
                </span>
                <span className="text-right">
                  <span className="block font-bold">{formatUSD(o.total_cents)}</span>
                  <span className={`inline-block rounded-full px-2 text-xs font-semibold ${statusStyle[o.status]}`}>{o.test ? 'test · ' : ''}{o.status.replace('_', ' ')}</span>
                </span>
                <ChevronDown size={18} className={`shrink-0 ${open === o.ref ? 'rotate-180' : ''}`} />
              </button>
              {open === o.ref && (
                <div className="grid gap-6 border-t border-line p-4 text-sm md:grid-cols-2">
                  {o.customer.targets && (
                    <div className="md:col-span-2">
                      <p className="text-muted">URL and keyword pairs ({o.customer.targets.length})</p>
                      <table className="mt-1 w-full table-fixed text-left">
                        <thead><tr className="border-b border-line text-xs text-muted"><th className="w-8 py-1">#</th><th className="w-3/5 py-1">Target URL</th><th className="py-1">Keyword</th></tr></thead>
                        <tbody>{o.customer.targets.map((t, i) => <tr key={i} className="border-b border-line align-top"><td className="py-1.5 text-muted">{i + 1}</td><td className="py-1.5 pr-2 font-medium break-all">{t.url}</td><td className="py-1.5 font-medium break-words">{t.keyword || '—'}</td></tr>)}</tbody>
                      </table>
                    </div>
                  )}
                  <dl className="space-y-2">
                    {[['Email', o.customer.email], [o.customer.channel === 'telegram' ? 'Telegram' : 'WhatsApp', o.customer.contact], ['Confirmation email', o.email_sent_at ? `Sent ${when(o.email_sent_at)}` : 'Not sent'], ...(o.customer.targets ? [] : [['Target URLs', o.customer.urls], ['Anchor text', o.customer.anchors]])].map(([k, v]) => (
                      <div key={k}><dt className="text-muted">{k}</dt><dd className="font-medium break-words whitespace-pre-wrap">{v || '—'}</dd></div>
                    ))}
                  </dl>
                  <div>
                    <ul className="divide-y divide-line border-y border-line">
                      {o.lines.map((l) => <li key={l.key} className="flex justify-between gap-3 py-2"><span>{l.qty.toLocaleString('en-US')} × {l.name}</span><b>{formatUSD(l.totalCents)}</b></li>)}
                    </ul>
                    <p className="mt-3 break-all text-muted">{o.status === 'pending' ? 'Started with' : 'Paid via'} {o.provider} · {when(o.paid_at)}<br />Payment ID: {o.payment_id ?? '—'}<br />Checkout ID: {o.provider_id ?? '—'}{o.refunded_cents > 0 && <><br />Refunded: {formatUSD(o.refunded_cents)}</>}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {o.status !== 'pending' && !o.test && (
                        <select aria-label="Delivery status" className="field !w-auto !py-2" value={o.fulfilment} onChange={(e) => act({ action: 'fulfilment', ref: o.ref, value: e.target.value })}>
                          <option value="new">New</option><option value="in_progress">In progress</option><option value="completed">Completed</option>
                        </select>
                      )}
                      <button className="btn border border-line !py-2" onClick={() => act({ action: 'sync', ref: o.ref })}><RefreshCw size={15} />Re-check payment</button>
                    </div>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
        {pages > 1 && (
          <div className="mt-4 flex items-center justify-center gap-3 text-sm">
            <button className="btn bg-white !py-2" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
            Page {page + 1} of {pages}
            <button className="btn bg-white !py-2" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        )}
      </div>
    </main>
  )
}
