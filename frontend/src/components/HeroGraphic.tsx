'use client'

import { useEffect, useState } from 'react'
import { Link } from '@/lib/router'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Search, Link2, Newspaper, MapPin, GraduationCap, ArrowUp } from 'lucide-react'
import { PACKAGES, formatUSD } from '@/lib/catalog'

const links = [
  { label: 'Guest post', id: 'flagship-outreach', cat: 'outreach', icon: Newspaper, color: '#e8590c' },
  { label: 'PBN', id: 'homepage-pbn', cat: 'pbn', icon: Link2, color: '#d50f25' },
  { label: '.ID', id: 'id-homepage', cat: 'id', icon: MapPin, color: '#0b8a65' },
  { label: 'EDU', id: 'edu-post', cat: 'edu', icon: GraduationCap, color: '#2563eb' },
]
const ROW = 62 // row height plus gap, in px
const QUERY = 'your target keyword'

// A looping story: each link type lands on "your site", and it moves up an illustrative results page.
export default function HeroGraphic() {
  // The server cannot know the motion preference, so apply it after mounting.
  const reduced = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const still = mounted && Boolean(reduced)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (still) return
    const timer = setInterval(() => setTick((t) => (t + 1) % 7), 1500)
    return () => clearInterval(timer)
  }, [still])

  const step = still ? 4 : Math.min(tick, 4) // 0 = no links yet, 4 = all four placed
  const position = 4 - step // zero-based row of "your site"
  const active = links[step - 1]
  const others = [0, 1, 2, 3, 4].filter((i) => i !== position)

  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <div className="overflow-hidden rounded-[2rem] border border-line bg-white shadow-2xl shadow-black/10">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <span className="flex gap-1.5" aria-hidden="true">{['#ff5f57', '#febc2e', '#28c840'].map((c) => <i key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />)}</span>
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-blush px-4 py-2 text-sm">
            <Search size={15} className="shrink-0 text-muted" />
            <motion.span className="overflow-hidden whitespace-nowrap" initial={still ? false : { width: 0 }} animate={{ width: 'auto' }} transition={{ duration: 1.4, ease: 'linear' }}>{QUERY}</motion.span>
            <motion.span aria-hidden="true" className="-ml-1.5 h-4 w-px bg-primary" animate={still ? {} : { opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.9 }} />
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="relative">
            <div className="relative" style={{ height: ROW * 5 - 8 }} aria-hidden="true">
              {others.map((slot, i) => (
                <motion.div key={i} className="absolute inset-x-0 flex h-[54px] items-center gap-3 rounded-2xl border border-line px-3" initial={false} animate={{ top: slot * ROW }} transition={{ type: 'spring', stiffness: 180, damping: 22 }}>
                  <span className="w-7 text-sm font-semibold text-muted">#{slot + 1}</span>
                  <span className="h-8 w-8 rounded-full bg-blush" />
                  <span className="flex-1 space-y-2"><span className="block h-2 rounded bg-line" style={{ width: `${70 - i * 9}%` }} /><span className="block h-2 rounded bg-blush" style={{ width: `${90 - i * 6}%` }} /></span>
                </motion.div>
              ))}
              <motion.div className="absolute -inset-x-1.5 z-10 flex h-[54px] items-center gap-2 rounded-2xl bg-ink px-3 text-white sm:gap-3 sm:px-4 shadow-xl shadow-black/25" initial={false} animate={{ top: position * ROW, scale: step === 4 ? 1.03 : 1 }} transition={{ type: 'spring', stiffness: 180, damping: 20 }}>
                <span className="w-6 shrink-0 text-sm font-bold text-[#ff8a80] sm:w-7">#{position + 1}</span>
                <span className="hidden h-8 w-8 shrink-0 place-items-center rounded-full bg-primary sm:grid text-xs font-bold">Y</span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">yoursite.com</span>
                <span className="flex -space-x-1.5">
                  {links.slice(0, step).map((l) => <motion.span key={l.id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: still ? 0 : 0.5 }} className="grid h-6 w-6 place-items-center rounded-full border-2 border-ink" style={{ background: l.color }}><l.icon size={11} /></motion.span>)}
                </span>
                <motion.span animate={still ? {} : { y: [2, -3, 2] }} transition={{ repeat: Infinity, duration: 1 }}><ArrowUp size={18} className="text-[#3ddc97]" /></motion.span>
              </motion.div>
            </div>

            {/* The newly bought link flies from its tile into the site's row. */}
            <AnimatePresence>
              {!still && active && tick <= 4 && (
                <motion.span key={step} aria-hidden="true" className="pointer-events-none absolute z-20 -mt-5 -ml-5 grid h-10 w-10 place-items-center rounded-full text-white shadow-lg" style={{ background: active.color }}
                  initial={{ left: `${12.5 + 25 * (step - 1)}%`, top: ROW * 5 + 40, scale: 0.6, opacity: 1 }}
                  animate={{ left: '75%', top: position * ROW + 27, scale: [0.6, 1.3, 0.5], opacity: [1, 1, 0] }}
                  exit={{ opacity: 0 }} transition={{ duration: 0.75, ease: 'easeInOut' }}>
                  <active.icon size={18} />
                </motion.span>
              )}
            </AnimatePresence>

            <div className="mt-5 grid grid-cols-4 gap-1.5 sm:gap-2">
              {links.map((l, i) => {
                const on = i < step
                const pack = PACKAGES.find((p) => p.id === l.id)!
                return (
                  <Link key={l.id} to={`/#cat-${l.cat}`} className="relative overflow-hidden rounded-2xl border-2 bg-white px-0 py-3 text-center transition-all duration-500" style={{ borderColor: on ? l.color : 'var(--color-line)', transform: i === step - 1 && !still ? 'translateY(-6px)' : undefined }}>
                    <l.icon size={20} className="mx-auto" style={{ color: l.color }} />
                    <span className="mt-1 block text-[10px] font-semibold whitespace-nowrap min-[360px]:text-[11px] sm:text-xs">{l.label}</span>
                    <span className="block text-[11px] text-muted">{formatUSD(pack.price)}/{pack.unit}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-muted">Illustration only. Rankings are never guaranteed.</p>
    </div>
  )
}
