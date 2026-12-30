'use client'

import { CheckCircle2, Clock3 } from 'lucide-react'
import { WHATSAPP_NUMBER, TELEGRAM_USERNAME, TEAMS_LINK } from '../lib/contact'
import { useStore } from '../lib/store'

export default function Setup() {
  const { config } = useStore()
  const live = (m: { ready: boolean; test: boolean }) => (!m.ready ? 'Pending' : m.test ? 'Test mode' : 'Connected')
  const rows = [
    ['Stripe card payments', live(config.stripe)],
    ['PayPal payments', live(config.paypal)],
    ['WhatsApp contact', WHATSAPP_NUMBER ? 'Connected' : 'Pending'],
    ['Telegram contact', TELEGRAM_USERNAME ? 'Connected' : 'Pending'],
    ['Microsoft Teams contact', TEAMS_LINK ? 'Connected' : 'Pending'],
    ['Order database', config.database ? 'Connected' : 'Pending'],
    ['Admin dashboard sign-in', config.admin ? 'Connected' : 'Pending'],
    ['Order confirmation emails', config.email ? 'Connected' : 'Pending'],
    ['PayPal webhook registered', 'Check manually'],
    ['Business details, refund terms and legal review of policy drafts', 'Pending'],
  ]
  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="text-4xl font-semibold">Launch status</h1>
      <p className="mt-2 text-muted">What is connected on this site and what is still waiting.</p>
      <ul className="mt-8 divide-y divide-line rounded-2xl border border-line bg-white px-5">
        {rows.map(([label, status]) => (
          <li key={label} className="flex items-center justify-between gap-4 py-4">
            <span className="font-semibold">{label}</span>
            <span className={`flex shrink-0 items-center gap-1.5 text-sm font-bold ${status === 'Connected' ? 'text-green-700' : 'text-primary'}`}>
              {status === 'Connected' ? <CheckCircle2 size={16} /> : <Clock3 size={16} />}{status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
