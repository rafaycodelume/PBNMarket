'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import { useNavigate } from '@/lib/router'
import { ArrowRight, Check, ChevronDown, Globe, Star, Clock, ShieldCheck, Newspaper, Link2, GraduationCap, Layers } from 'lucide-react'
import { formatUSD, MAX_QTY, type Pack } from '@/lib/catalog'
import { useStore } from '../lib/store'

function IndonesiaFlag({ size = 19 }: { size?: number }) {
  return (
    <svg width={size * 1.35} height={size * 0.9} viewBox="0 0 30 20" role="img" aria-label="Flag of Indonesia">
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="10" fill="#e70011" />
      <rect width="30" height="20" fill="none" stroke="#fff" strokeWidth="3" />
    </svg>
  )
}

export const looks = {
  outreach: { icon: Newspaper, tint: 'from-[#fff1e8]', color: '#e8590c' },
  pbn: { icon: Link2, tint: 'from-[#e8f7ee]', color: '#0a7d3f' },
  id: { icon: IndonesiaFlag, tint: 'from-[#ffecee]', color: '#d6000f' },
  hidden: { icon: Link2, tint: 'from-[#fff0e8]', color: '#c2410c' },
  edu: { icon: GraduationCap, tint: 'from-[#eaf1ff]', color: '#2563eb' },
  bundle: { icon: Layers, tint: 'from-[#f1edff]', color: '#6d45d9' },
}

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <label className="block min-w-0 text-[11px] font-bold text-muted">
      {label}
      <span className="relative mt-0.5 block">
        <select className="field cursor-pointer appearance-none !py-1.5 !pr-7 !pl-2.5 text-base font-semibold text-ink sm:text-[13px]" value={value} onChange={(e) => onChange(e.target.value)}>{children}</select>
        <ChevronDown size={15} className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted" />
      </span>
    </label>
  )
}

// `wide` is for a package that has its category to itself: it spans the whole row.
export default function PackageCard({ pack, wide = false }: { pack: Pack; wide?: boolean }) {
  const { setItem, items } = useStore()
  const navigate = useNavigate()
  const [tierId, setTier] = useState(pack.tiers?.[0].id)
  const [preset, setPreset] = useState(String(pack.defaultQty))
  const [custom, setCustom] = useState('')

  const tier = pack.tiers?.find((t) => t.id === tierId)
  const unit = tier?.cents ?? pack.price
  const qty = Number(preset === 'custom' ? custom : preset)
  const valid = Number.isInteger(qty) && qty >= 1 && qty <= MAX_QTY
  const inOrder = items.find((i) => i.id === pack.id && i.tier === tierId)
  const add = () => setItem({ id: pack.id, tier: tierId, qty })
  const featured = !!pack.ordered
  const { icon: Icon, tint, color } = looks[pack.group]
  const indonesian = pack.group === 'id' || pack.group === 'hidden'
  // .ID and PBN cards have solid category-coloured headers
  const solid = indonesian ? 'from-[#e70011] to-[#a3000b]' : pack.group === 'pbn' ? 'from-[#0a8a45] to-[#05572b]' : ''
  const onDark = featured || Boolean(solid) // white header text

  const quantitySelect = (
    <Select label="Quantity" value={preset} onChange={setPreset}>
      {pack.quantities.map((q) => <option key={q} value={q}>{q.toLocaleString('en-US')} {pack.unit}{q > 1 && 's'} · {formatUSD(unit * q)}</option>)}
      <option value="custom">Custom quantity…</option>
    </Select>
  )
  const customInput = preset === 'custom' && (
            <>
              <input autoFocus className="field mt-2 !py-1.5 text-base sm:text-[13px]" inputMode="numeric" aria-label={`Custom quantity for ${pack.name}`} placeholder={`Enter number of ${pack.unit}s`} value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, '').slice(0, 6))} />
              {custom && !valid && <p className="mt-1 text-xs text-primary">Enter 1 to {MAX_QTY.toLocaleString('en-US')}.</p>}
            </>
  )
  const total = valid ? formatUSD(unit * qty) : '—'
  const orderNow = () => { add(); navigate('/checkout') }
  const addLabel = inOrder ? (inOrder.qty === qty ? <><Check size={15} /> Added</> : 'Update') : 'Add to order'

  if (wide) return (
    <article className="relative isolate overflow-hidden rounded-[2rem] bg-[#161114] text-white shadow-2xl shadow-primary/20 ring-1 ring-black/5">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(55%_80%_at_0%_0%,rgb(213_15_37/0.55),transparent_70%),radial-gradient(40%_70%_at_70%_110%,rgb(255_106_61/0.28),transparent_70%)]" />
      <div className="grid lg:grid-cols-[1.65fr_1fr]">
        <div className="p-4 sm:p-7 lg:p-9">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold sm:text-xs">
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-ink"><Star size={13} className="fill-primary text-primary" />{pack.badge}</span>
            <span className="rounded-full border border-white/25 px-3 py-1">{pack.ordered}</span>
          </div>
          <h3 className="mt-3 text-2xl leading-tight font-bold sm:mt-4 sm:text-4xl">{pack.name}</h3>
          <p className="mt-1 text-sm text-white/70 sm:text-base">{pack.type}</p>

          {pack.tiers && (
            <div className="mt-3 sm:mt-6">
              <p className="text-[11px] font-semibold text-white/60 sm:text-xs">Choose monthly organic traffic · price per {pack.unit}</p>
              <div role="group" aria-label="Monthly organic traffic" className="mt-2 grid grid-cols-4 gap-1.5 sm:gap-3">
                {pack.tiers.map((t) => (
                  <button key={t.id} type="button" aria-pressed={t.id === tierId} onClick={() => setTier(t.id)} className={`cursor-pointer rounded-xl border py-2 text-center transition sm:rounded-2xl sm:py-3 ${t.id === tierId ? 'border-white bg-white text-ink shadow-xl shadow-black/30' : 'border-white/15 bg-white/5 hover:border-white/50 hover:bg-white/10'}`}>
                    <span className={`block text-[11px] font-semibold sm:text-xs ${t.id === tierId ? 'text-primary' : 'text-white/65'}`}>{t.label}</span>
                    <span className="block text-lg font-bold sm:text-2xl">{formatUSD(t.cents)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-xs sm:mt-6 sm:grid-cols-2 sm:gap-y-3 sm:text-sm">
            {pack.features.map((f) => <li key={f} className="flex items-start gap-2"><span className="mt-px grid h-4 w-4 shrink-0 place-items-center rounded-full bg-primary"><Check size={11} /></span>{f}</li>)}
          </ul>
          <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-white/15 pt-3 text-[11px] sm:mt-6 sm:pt-5 sm:text-sm">
            {[['Authority', pack.metric], ['Domains', pack.tlds], ['Delivery', pack.days]].map(([k, v]) => <div key={k}><dt className="text-white/55">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
        </div>

        <div className="m-2 flex flex-col justify-center rounded-3xl bg-white p-4 text-ink sm:m-3 sm:p-7">
          <p className="hidden text-lg font-bold sm:block">Your order</p>
          <div className="space-y-2 sm:mt-3 sm:space-y-3">
            {pack.tiers && (
              <Select label="Monthly traffic" value={tierId!} onChange={setTier}>
                {pack.tiers.map((t) => <option key={t.id} value={t.id}>{t.label} traffic · {formatUSD(t.cents)} / {pack.unit}</option>)}
              </Select>
            )}
            {quantitySelect}
          </div>
          {customInput}
          <div className="my-3 rounded-2xl bg-blush px-4 py-2.5 sm:my-4 sm:py-4">
            <p className="text-xs text-muted">{valid ? `${qty.toLocaleString('en-US')} ${pack.unit}${qty > 1 ? 's' : ''} × ${formatUSD(unit)} · ${tier?.label} traffic` : 'Enter a quantity'}</p>
            <p className="flex items-baseline justify-between gap-2"><span className="text-sm font-semibold">Total price</span><span className="text-3xl font-bold tracking-tight sm:text-5xl" aria-live="polite">{total}</span></p>
          </div>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            <button disabled={!valid} className="btn bg-primary !px-2 !py-2.5 text-sm text-white shadow-lg shadow-primary/30 hover:bg-primary-dark sm:!py-3.5 sm:text-base" onClick={orderNow}>Order now <ArrowRight size={16} /></button>
            <button disabled={!valid} className="btn border border-line !gap-1 !px-2 !py-2.5 text-sm hover:border-ink" onClick={add}>{addLabel}</button>
          </div>
        </div>
      </div>
    </article>
  )

  return (
    <article style={{ '--accent': color } as CSSProperties} className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-white transition duration-300 hover:-translate-y-1 hover:border-(--accent) hover:shadow-2xl hover:shadow-black/10 ${inOrder ? 'border-(--accent) ring-2 ring-(--accent)/30' : 'border-line shadow-sm'}`}>
      <div aria-hidden="true" className="h-1.5 bg-(--accent)" />
      <header className={`relative isolate px-4 pt-3 pb-3 ${solid ? `bg-gradient-to-br ${solid} text-white` : featured ? 'bg-[#161114] text-white' : `bg-gradient-to-br ${tint} to-white`}`}>
        {featured && !solid && <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-55" style={{ background: `radial-gradient(70% 120% at 100% 0%, ${color}, transparent 70%)` }} />}
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
          <span className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 ${featured ? 'bg-white text-ink' : 'bg-white text-(--accent) shadow-sm'}`}>{featured && <Star size={11} className="fill-(--accent) text-(--accent)" />}{pack.badge}</span>
          {featured && <span className="text-white/80">{pack.ordered}</span>}
        </div>
        <div className="mt-2.5 flex items-center gap-3">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-white shadow-lg transition group-hover:scale-110 group-hover:-rotate-6 ${solid ? 'bg-white/20 ring-1 ring-white/60' : 'bg-(--accent)'}`}><Icon size={19} /></span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[17px] leading-tight font-bold">{pack.name}</h3>
            <p className={`text-xs ${onDark ? 'text-white/80' : 'text-muted'}`}>{pack.type}</p>
          </div>
          <p className="shrink-0 text-right leading-none"><span className="block text-3xl font-bold tracking-tight">{formatUSD(unit)}</span><span className={`text-[11px] ${onDark ? 'text-white/80' : 'text-muted'}`}>per {pack.unit}</span></p>
        </div>
      </header>

      <div className="flex flex-1 flex-col px-4 pt-3 pb-4">
        <dl className="grid grid-cols-2 gap-2 text-xs">
          {([['Authority', pack.metric, ShieldCheck], ['Delivery', pack.days, Clock]] as const).map(([k, v, I]) => (
            <div key={k} className="rounded-xl bg-blush px-3 py-1.5"><dt className="flex items-center gap-1 text-[11px] text-muted"><I size={12} className="text-(--accent)" />{k}</dt><dd className="font-bold">{v}</dd></div>
          ))}
        </dl>
        <div className="mt-2 flex flex-wrap items-center gap-1" aria-label="Domains">
          <Globe size={13} className="mr-0.5 text-(--accent)" aria-hidden="true" />
          {pack.tlds.split(' / ').map((d) => <span key={d} className="rounded-md border border-line px-1.5 py-px text-[11px] font-semibold">{d}</span>)}
        </div>
        <ul className="my-2.5 space-y-1 text-xs leading-snug">
          {pack.features.map((f) => <li key={f} className="flex gap-1.5"><Check size={13} strokeWidth={3} className="mt-0.5 shrink-0 text-(--accent)" />{f}</li>)}
        </ul>

        <div className="mt-auto rounded-2xl border border-line bg-blush/60 p-2.5">
          <div className={`grid gap-2 ${pack.tiers ? 'sm:grid-cols-2' : ''}`}>
            {pack.tiers && (
              <Select label="Monthly traffic" value={tierId!} onChange={setTier}>
                {pack.tiers.map((t) => <option key={t.id} value={t.id}>{t.label} · {formatUSD(t.cents)}</option>)}
              </Select>
            )}
            {quantitySelect}
          </div>
          {customInput}
          <div className="my-2 flex items-end justify-between gap-2 px-0.5">
            <span className="text-[11px] text-muted"><b className="block text-xs text-ink">Total price</b>{valid ? `${qty.toLocaleString('en-US')} × ${formatUSD(unit)}` : 'Enter quantity'}</span>
            <span className="text-2xl font-bold tracking-tight" aria-live="polite">{total}</span>
          </div>
          <div className="grid grid-cols-[1.3fr_1fr] gap-2">
            <button disabled={!valid} className="btn bg-(--accent) !px-2 !py-2 text-sm text-white hover:brightness-90" onClick={orderNow}>Order now <ArrowRight size={15} className="transition group-hover:translate-x-1" /></button>
            <button disabled={!valid} className="btn border border-line bg-white !gap-1 !px-2 !py-2 text-sm hover:border-(--accent)" onClick={add}>{addLabel}</button>
          </div>
        </div>
      </div>
    </article>
  )
}
