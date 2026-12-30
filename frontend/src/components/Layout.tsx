'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from '@/lib/router'
import { ArrowRight, ArrowUp, ChevronDown, Mail, Menu, ShoppingBag, X } from 'lucide-react'
import { PACKAGES, formatUSD, priceOrder } from '@/lib/catalog'
import { looks } from './PackageCard'
import { useStore } from '../lib/store'
import ContactWidget from './ContactWidget'
import { categories } from '../lib/categories'

function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`group flex items-center gap-2 text-xl font-bold tracking-tight ${light ? 'text-white' : ''}`}>
      <span className={`grid h-10 w-10 place-items-center rounded-2xl transition group-hover:-rotate-6 ${light ? 'bg-white' : 'bg-primary/10'}`}>
        <img src="/logo.svg" alt="" width="32" height="32" className="h-8 w-8" />
      </span>
      <span>PBN<span className={light ? 'text-[#ff6b72]' : 'text-primary'}>Market</span></span>
    </Link>
  )
}

const pages = [['How it works', '/#process'], ['FAQ', '/#faq'], ['About', '/about']]
const packCount = (id: string) => PACKAGES.filter((p) => p.group === id).length

/** Category rows shared by the desktop dropdown and the mobile menu. */
function CategoryLinks({ onPick }: { onPick: () => void }) {
  return categories.map((c) => {
    const { icon: Icon, color } = looks[c.id]
    return (
      <Link key={c.id} to={`/#cat-${c.id}`} onClick={onPick} className="group flex items-center gap-3 rounded-2xl p-2.5 hover:bg-blush">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: color }}><Icon size={18} /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{c.title}</span>
          <span className="block text-xs font-normal text-muted">{packCount(c.id)} package{packCount(c.id) > 1 && 's'}</span>
        </span>
        <ArrowRight size={16} className="shrink-0 text-muted transition group-hover:translate-x-1" />
      </Link>
    )
  })
}

export default function Layout({ children }: { children: ReactNode }) {
  const { items, config } = useStore()
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 50)
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  const [menu, setMenu] = useState(false)
  const { key } = useLocation()
  const [drop, setDrop] = useState(false)
  useEffect(() => { setMenu(false); setDrop(false) }, [key])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); setDrop(false) } }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const total = items.length ? priceOrder(items).totalCents : 0
  const navLink = (to: string) => `rounded-full px-3.5 py-2 transition ${pathname === to ? 'bg-primary/10 text-primary' : 'hover:bg-blush'}`
  const testMode = (config.stripe.ready && config.stripe.test) || (config.paypal.ready && config.paypal.test)

  return (
    <div className="min-h-screen">
      {testMode && (
        <div className="bg-ink px-4 py-2 text-center text-xs font-medium text-white">A payment method is in TEST mode. Test transactions are not real payments.</div>
      )}
      <header className={`sticky top-0 z-30 border-b backdrop-blur-xl transition-shadow ${scrolled ? 'border-line bg-white/90 shadow-lg shadow-black/5' : 'border-transparent bg-white/80'}`}>
        <div className="mx-auto flex h-16 max-w-site items-center justify-between gap-2 px-4">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 text-sm font-semibold md:flex">
            <div className="relative" onMouseEnter={() => setDrop(true)} onMouseLeave={() => setDrop(false)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setDrop(false)}>
              <button type="button" aria-expanded={drop} onClick={() => setDrop(true)} className="flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-2 hover:bg-blush">
                Packages <ChevronDown size={15} className={`transition ${drop ? 'rotate-180' : ''}`} />
              </button>
              {drop && (
                <div className="absolute top-full left-0 w-80 pt-3">
                  <div className="rounded-3xl border border-line bg-white p-2 shadow-2xl shadow-black/10">
                    <CategoryLinks onPick={() => setDrop(false)} />
                    <Link to="/#packages" onClick={() => setDrop(false)} className="btn mt-1 w-full bg-ink !py-2.5 text-white">View all packages</Link>
                  </div>
                </div>
              )}
            </div>
            {pages.map(([label, to]) => <Link key={to} to={to} className={navLink(to)}>{label}</Link>)}
          </nav>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Link to="/checkout" className="btn relative bg-gradient-to-r from-primary to-[#f0442e] !px-3.5 !py-2.5 text-white shadow-md shadow-primary/30 hover:brightness-110 sm:!px-5">
              <ShoppingBag size={17} />
              <span className="max-sm:sr-only">{items.length ? formatUSD(total) : 'Order'}</span>
              <span className="rounded-full bg-white px-2 text-xs font-bold text-primary">{items.length}</span>
            </Link>
            <button className="grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-blush md:hidden" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>
              {menu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menu && (
          <nav aria-label="Mobile menu" className="absolute inset-x-0 top-full max-h-[75vh] overflow-y-auto rounded-b-3xl border-b border-line bg-white px-3 pt-2 pb-4 text-sm shadow-2xl md:hidden">
            <CategoryLinks onPick={() => setMenu(false)} />
            <div className="mt-2 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center font-semibold">
              {pages.map(([label, to]) => <Link key={to} to={to} onClick={() => setMenu(false)} className="rounded-xl bg-blush px-1 py-3">{label}</Link>)}
            </div>
            <Link to="/#packages" onClick={() => setMenu(false)} className="btn mt-2 w-full bg-ink text-white">View all packages</Link>
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="relative isolate mt-24 overflow-hidden bg-[#161114] text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(45%_60%_at_0%_0%,rgb(213_15_37/0.35),transparent_70%),radial-gradient(35%_50%_at_100%_100%,rgb(255_106_61/0.18),transparent_70%)]" />
        <div className="h-1 bg-gradient-to-r from-primary via-[#ff8a5c] to-primary" />
        <div className="mx-auto max-w-site px-4">
          <div className="flex flex-col items-start justify-between gap-5 border-b border-white/10 py-10 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-bold md:text-3xl">Find the right link package.</h2>
              <p className="mt-1 text-sm text-white/65">Clear per-unit pricing and listed turnaround.</p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link to="/#packages" className="btn bg-primary px-7 text-white hover:bg-primary-dark">Browse packages <ArrowRight size={17} /></Link>
              <a href="mailto:hello@pbnmarket.id" className="btn border border-white/25 hover:bg-white/10"><Mail size={17} />Email us</a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 py-10 text-sm sm:gap-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
            <div className="col-span-2 lg:col-span-1">
              <Logo light />
              <p className="mt-4 max-w-xs text-white/65">PBN, guest post and SEO link-building packages. Prices in USD.</p>
              <a href="mailto:hello@pbnmarket.id" className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-semibold hover:border-white/40"><Mail size={15} className="text-[#ff6b72]" />hello@pbnmarket.id</a>
            </div>
            {[
              ['Packages', categories.map((c) => [c.label, `/#cat-${c.id}`])],
              ['Company', [['About', '/about'], ['How it works', '/#process'], ['FAQ', '/#faq'], ['Launch status', '/setup']]],
              ['Legal', [['Privacy Policy', '/privacy'], ['Terms of Service', '/terms'], ['Disclaimer', '/disclaimer']]],
            ].map(([title, links]) => (
              <nav key={title as string} aria-label={title as string}>
                <h2 className="text-base font-bold">{title as string}</h2>
                <ul className="mt-3">
                  {(links as string[][]).map(([label, to]) => <li key={to}><Link to={to} className="group inline-flex items-center gap-1.5 py-1.5 text-white/65 transition hover:text-white">{label}<ArrowRight size={13} className="opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" /></Link></li>)}
                </ul>
              </nav>
            ))}
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-5 pb-24">
            <p className="text-xs text-white/55">© {new Date().getFullYear()} PBN Market. Search rankings are never guaranteed.</p>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold hover:bg-white/10">Back to top <ArrowUp size={14} /></button>
          </div>
        </div>
      </footer>
      <ContactWidget />
    </div>
  )
}
