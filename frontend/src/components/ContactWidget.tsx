'use client'

import { useEffect, useState } from 'react'
import { useLocation } from '@/lib/router'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { siTelegram, siWhatsapp } from 'simple-icons'
import { WHATSAPP_NUMBER, TELEGRAM_USERNAME, TEAMS_LINK } from '../lib/contact'
import { useStore } from '../lib/store'

export const Logo = ({ path, color, className }: { path: string; color: string; className: string }) => (
  <span className={`grid shrink-0 place-items-center rounded-full text-white ${className}`} style={{ background: color }}>
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-[58%] w-[58%]" aria-hidden="true"><path d={path} fillRule="evenodd" /></svg>
  </span>
)

// simple-icons has no Microsoft marks, so this is a simplified Teams glyph: a "T" tile with a team member behind it.
const teamsPath = 'M2 6h12v12H2zM4.8 8.8v1.8h2.3v5.2h1.8v-5.2h2.3V8.8zM18.500 4.500a2.300 2.300 0 1 0 0 4.600a2.300 2.300 0 1 0 0-4.600zM15.300 10.200h6.700v5.100a3.800 3.800 0 0 1-6.700 2.400z'

export const channels = [
  { name: 'WhatsApp', icon: siWhatsapp, color: '#25D366', href: WHATSAPP_NUMBER && `https://wa.me/${WHATSAPP_NUMBER}`, detail: WHATSAPP_NUMBER && `+${WHATSAPP_NUMBER}`, placeholder: '[WhatsApp number]' },
  { name: 'Telegram', icon: siTelegram, color: '#26A5E4', href: TELEGRAM_USERNAME && `https://t.me/${TELEGRAM_USERNAME}`, detail: TELEGRAM_USERNAME && `@${TELEGRAM_USERNAME}`, placeholder: '[Telegram username]' },
  { name: 'Microsoft Teams', icon: { path: teamsPath }, color: '#6264A7', href: TEAMS_LINK, detail: TEAMS_LINK && 'Open Teams chat', placeholder: '[Microsoft Teams link]' },
]

export default function ContactWidget() {
  const [open, setOpen] = useState(false)
  const { pathname, key } = useLocation()
  const { items } = useStore()
  useEffect(() => setOpen(false), [key])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  // Sit above the home page's sticky order bar when it is showing.
  const raised = pathname === '/' && items.length > 0

  return (
    <div className={`fixed right-4 z-40 flex flex-col items-end gap-3 ${raised ? 'bottom-24' : 'bottom-4'}`}>
      <AnimatePresence>
        {open && (
          <motion.div id="contact-panel" role="dialog" aria-label="Contact us" initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.96 }} className="w-[min(20rem,calc(100vw-2rem))] origin-bottom-right overflow-hidden rounded-3xl border border-line bg-white shadow-2xl">
            <div className="bg-ink px-5 py-4 text-white">
              <p className="font-bold">Contact PBN Market</p>
              <p className="text-sm text-white/65">Questions about packages or your order</p>
            </div>
            <ul className="space-y-2 p-3">
              {channels.map((c) => {
                const row = (
                  <>
                    <Logo path={c.icon.path} color={c.color} className="h-11 w-11" />
                    <span className="min-w-0">
                      <span className="block font-semibold">{c.name}</span>
                      {c.href ? <span className="block truncate text-sm text-muted">{c.detail}</span> : <span className="inline-block rounded border border-dashed border-amber-500 bg-amber-50 px-1.5 text-xs font-medium text-amber-900">{c.placeholder}</span>}
                    </span>
                  </>
                )
                return (
                  <li key={c.name}>
                    {c.href
                      ? <a href={c.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl bg-blush p-3 hover:bg-line">{row}</a>
                      : <div className="flex items-center gap-3 rounded-2xl bg-blush p-3">{row}</div>}
                  </li>
                )
              })}
            </ul>
            {channels.some((c) => !c.href) && <p className="px-5 pb-4 text-xs text-muted">Chat details are not available yet. Email <a className="font-semibold text-primary" href="mailto:hello@pbnmarket.id">hello@pbnmarket.id</a>.</p>}
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="contact-panel" aria-label={open ? 'Close contact options' : 'Contact us on WhatsApp, Telegram or Microsoft Teams'} className="flex h-11 min-w-11 sm:h-14 sm:min-w-14 cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-white px-1.5 sm:px-2.5 shadow-xl shadow-black/15 transition hover:scale-105">
        {open ? <X /> : <span className="flex -space-x-2.5">{channels.map((c) => <Logo key={c.name} path={c.icon.path} color={c.color} className="h-6 w-6 ring-2 ring-white sm:h-9 sm:w-9" />)}</span>}
      </button>
    </div>
  )
}
