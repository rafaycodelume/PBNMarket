'use client'

import { useEffect, useState } from 'react'
import { Link, useLocation } from '@/lib/router'
import { motion } from 'framer-motion'
import { ArrowRight, ShoppingBag, Plus, Check, Layers3, Grid2X2, CircleDollarSign, Clock3 } from 'lucide-react'
import { PACKAGES, formatUSD, priceOrder } from '@/lib/catalog'
import { categories } from '../lib/categories'
import HeroGraphic from '../components/HeroGraphic'
import PackageCard from '../components/PackageCard'
import { useStore } from '../lib/store'

const steps = [
  ['Pick a package', 'Choose quantity or enter your own. The total updates instantly.'],
  ['Share your brief', 'Add target URLs, anchor text and notes at checkout.'],
  ['Pay securely', 'Pay with PayPal on its hosted page.'],
  ['Publishing', 'Work is delivered within the turnaround listed on your package.'],
]
const faqs = [
  ['Is there any risk with PBN or paid links?', 'Yes. Google’s spam policies prohibit buying links to manipulate rankings. Such links may be ignored, or your site may receive a manual action. Decide with that risk in mind; we do not guarantee any ranking or position.'],
  ['What does “Rank on First Page” mean?', 'It is the name of our priority campaign package. It is not a guarantee of a first-page result.'],
  ['Can I order a quantity that is not listed?', 'Yes. Select “Custom” on any package. Orders above $50,000 are invoiced manually.'],
  ['What should I send with my order?', 'Your target URLs, preferred anchor text, niche, language and any drip-feed schedule.'],
]

export default function Home() {
  const [group, setGroup] = useState('all')
  const { items } = useStore()
  const total = items.length ? priceOrder(items).totalCents : 0
  const { hash, key } = useLocation()
  // On phones the filter bar is sticky, so bring the chosen list back into view.
  const pick = (id: string) => {
    setGroup(id)
    if (window.innerWidth < 768) setTimeout(() => document.getElementById(id === 'all' ? 'packages' : `cat-${id}`)?.scrollIntoView(), 50)
  }
  // A link to a category or package must work even while another category is filtered.
  useEffect(() => {
    if (!hash.startsWith('#cat-') && !PACKAGES.some((p) => `#${p.id}` === hash)) return
    setGroup('all')
    setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 80)
  }, [hash, key])

  return (
    <>
      <section className="hero-glow overflow-hidden border-b border-line">
        <div className="mx-auto grid max-w-site items-center gap-9 px-4 lg:gap-14 pt-6 pb-10 md:pt-10 md:pb-24 lg:grid-cols-[1.15fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-sm font-medium shadow-sm"><img src="/logo.png" alt="" className="h-5 w-5" />PBN and SEO link services</p>
            <h1 className="mt-6 text-[2.75rem] leading-[1.06] font-bold sm:text-5xl md:text-7xl xl:text-8xl">Authority links.<br /><span className="bg-gradient-to-r from-primary to-[#ff6a3d] bg-clip-text text-transparent">Clear pricing.</span></h1>
            <p className="mt-4 max-w-xl text-base text-muted sm:mt-6 sm:text-lg md:text-xl">PBN posts, editorial guest posts, .ID, hidden link and EDU placements, with listed turnaround and a live total before you pay.</p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap">
              <Link to="/#packages" className="btn bg-primary px-8 py-3.5 text-white shadow-lg shadow-primary/30 hover:bg-primary-dark">View packages <ArrowRight size={18} /></Link>
              <Link to="/#process" className="btn border border-line bg-white px-7 hover:border-ink">How it works</Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
              {['Custom quantities', 'Turnaround listed upfront', 'From $1 per link'].map((t) => <li key={t} className="flex items-center gap-1.5"><Check size={16} className="text-primary" />{t}</li>)}
            </ul>
          </motion.div>

          <HeroGraphic />
        </div>
      </section>

      <section aria-label="At a glance" className="bg-ink text-white">
        <dl className="mx-auto grid max-w-site grid-cols-2 px-4 py-7 sm:py-9 lg:grid-cols-4 lg:py-10">
          {[
            [String(PACKAGES.length), 'Packages available', Layers3],
            [String(categories.length), 'Service categories', Grid2X2],
            ['$1', 'Starting price per link', CircleDollarSign],
            ['1–3', 'Days delivery time', Clock3],
          ].map(([value, label, Icon], index) => (
            <div key={label as string} className={`group flex min-h-24 items-center justify-center gap-3 px-2 py-4 text-center transition-colors hover:bg-white/[0.035] sm:min-h-28 sm:gap-4 lg:px-5 ${index % 2 === 1 ? 'border-l border-white/10 lg:border-l-0' : ''} ${index > 1 ? 'border-t border-white/10 lg:border-t-0' : ''} ${index > 0 ? 'lg:border-l lg:border-white/10' : ''}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-[#ff7777] transition-colors group-hover:bg-primary/20 sm:h-12 sm:w-12">
                <Icon size={21} strokeWidth={1.8} />
              </span>
              <div className="text-left">
                <dd className="text-3xl font-bold tracking-tight sm:text-4xl">{value as string}{index === 3 && <span className="ml-1 text-xl text-white/60">days</span>}</dd>
                <dt className="mt-0.5 text-xs leading-snug text-white/60 sm:text-sm">{label as string}</dt>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section id="packages" className="mx-auto max-w-site scroll-mt-16 px-4 pt-14 md:pt-24">
        <h2 className="text-center text-4xl font-bold md:text-6xl">Choose your package.</h2>
        <p className="mt-4 text-center text-lg text-muted">All prices in USD. Pick a traffic tier or quantity to see your total.</p>
        <div className="sticky top-16 z-20 -mx-4 mt-6 flex gap-2 overflow-x-auto bg-white px-4 py-3 md:static md:mx-0 md:mt-10 md:px-0 lg:justify-center">
          {[{ id: 'all', label: 'All packages' }, ...categories].map(({ id, label }) => (
            <button key={id} aria-pressed={group === id} onClick={() => pick(id)} className={`cursor-pointer rounded-full border px-5 py-2.5 text-sm font-semibold whitespace-nowrap ${group === id ? 'border-ink bg-ink text-white' : 'border-transparent bg-blush hover:bg-line'}`}>{label}</button>
          ))}
        </div>
        {/* Categories stay mounted while filtering so quantity choices are kept. */}
        {categories.map((c) => {
          const packs = PACKAGES.filter((p) => p.group === c.id)
          return (
            <div key={c.id} id={`cat-${c.id}`} className={`scroll-mt-32 pt-8 md:scroll-mt-20 md:pt-16 ${group === 'all' || group === c.id ? '' : 'hidden'}`}>
              <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-4">
                <div>
                  <h3 className="text-3xl font-bold">{c.title}</h3>
                  <p className="mt-1 text-muted">{c.text}</p>
                </div>
                <span className="rounded-full bg-blush px-3 py-1 text-sm font-semibold">{packs.length} package{packs.length > 1 && 's'}</span>
              </div>
              {packs.length > 1 && <p className="mt-4 text-sm text-muted md:hidden">Swipe sideways to see all {packs.length} →</p>}
              <div role="group" aria-label={`${c.title} packages`} className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-contain px-4 pt-4 pb-6 md:mx-0 md:mt-4 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3">
                {packs.map((p) => <div key={p.id} id={p.id} className={`grid min-w-0 shrink-0 snap-start scroll-mt-24 md:w-auto ${packs.length > 1 ? 'w-[86%] sm:w-[60%]' : 'w-full md:col-span-2 lg:col-span-3'}`}><PackageCard pack={p} wide={packs.length === 1} /></div>)}
              </div>
            </div>
          )
        })}
      </section>

      <section id="process" className="mx-auto max-w-site scroll-mt-20 px-4 pt-20">
        <h2 className="text-4xl font-semibold">How it works</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="border-t border-line pt-4">
              <span className="font-mono text-primary">{i + 1}</span>
              <h3 className="mt-1 text-xl font-bold">{t}</h3>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pt-20">
        <h2 className="text-4xl font-semibold">Questions</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {faqs.map(([q, a]) => (
            <details key={q} className="group py-4">
              <summary className="flex cursor-pointer list-none justify-between gap-4 font-semibold">{q}<Plus className="shrink-0 text-primary transition group-open:rotate-45" /></summary>
              <p className="mt-2 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-site px-4 pt-24">
        <div className="rounded-[2.5rem] bg-ink px-6 py-16 text-center text-white md:py-20">
          <h2 className="text-4xl font-bold md:text-5xl">Ready to plan your campaign?</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/70">Choose a package, set your quantity and review the total before you pay.</p>
          <Link to="/#packages" className="btn mt-8 bg-primary px-8 py-3.5 text-white hover:bg-primary-dark">Browse packages <ArrowRight size={18} /></Link>
        </div>
      </section>

      {items.length > 0 && (
        <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 24 }} className="sticky bottom-3 z-20 mx-auto mt-8 max-w-2xl px-3 sm:bottom-5">
          {/* The 1px padding over a gradient draws the glowing border. */}
          <div className="rounded-[1.75rem] bg-gradient-to-r from-primary via-[#ff8a5c] to-primary p-px shadow-2xl shadow-primary/30">
            <Link to="/checkout" className="group relative flex items-center gap-3 overflow-hidden rounded-[calc(1.75rem-1px)] bg-[#161114] p-2.5 text-white sm:gap-4 sm:p-3">
              <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(45%_140%_at_0%_50%,rgb(213_15_37/0.45),transparent_70%)]" />
              <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/10 sm:h-14 sm:w-14">
                <ShoppingBag size={22} />
                <motion.span key={items.length} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] font-bold text-primary">{items.length}</motion.span>
              </span>
              <span className="relative min-w-0 flex-1 whitespace-nowrap">
                <span className="block text-[11px] font-medium text-white/60 sm:text-xs">{items.length} package{items.length > 1 && 's'}<span className="hidden sm:inline"> in your order</span></span>
                <motion.span key={total} initial={{ opacity: 0.3, y: 6 }} animate={{ opacity: 1, y: 0 }} className="block text-xl font-bold tracking-tight sm:text-3xl">{formatUSD(total)}</motion.span>
              </span>
              <span className="relative flex shrink-0 items-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-[#ff5a36] px-4 py-3.5 text-sm font-bold shadow-lg shadow-primary/40 transition group-hover:brightness-110 sm:px-7 sm:py-4 sm:text-base">
                Checkout <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </span>
            </Link>
          </div>
        </motion.div>
      )}
    </>
  )
}
