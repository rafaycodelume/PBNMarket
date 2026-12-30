'use client'

import type { ReactNode } from 'react'
import { Link } from '@/lib/router'

// Highlighted blanks for details the business has not supplied yet.
const Ph = ({ children }: { children: string }) => <mark className="rounded border border-dashed border-amber-500 bg-amber-50 px-1.5 font-medium text-amber-900">[{children}]</mark>

type Section = [string, ReactNode]

function Page({ title, intro, sections, draft }: { title: string; intro: string; sections: Section[]; draft?: boolean }) {
  return (
    <>
      <div className="hero-glow border-b border-line">
        <div className="mx-auto max-w-3xl px-4 py-16 md:py-20">
          <h1 className="text-4xl font-bold md:text-6xl">{title}</h1>
          <p className="mt-4 text-lg text-muted">{intro}</p>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 py-12">
        <p className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Highlighted [placeholders] are details still to be provided.{draft && ' This page is a draft and should be reviewed by a qualified lawyer before payments go live.'}
        </p>
        {sections.map(([heading, body]) => (
          <section key={heading} className="mt-10">
            <h2 className="text-2xl font-bold">{heading}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-muted">{body}</div>
          </section>
        ))}
      </div>
    </>
  )
}

export const About = () => (
  <Page title="About PBN Market" intro="PBN, guest post and SEO link-building packages with per-unit pricing."
    sections={[
      ['What we offer', <p>Editorial guest posts, PBN links, Indonesian .ID placements, EDU links and campaign bundles. Each package lists its price, domain types and turnaround. <Link to="/#packages" className="font-semibold text-primary">See all packages</Link>.</p>],
      ['Our story', <p><Ph>How and when the business started</Ph></p>],
      ['Who we are', <><p>Business name: <Ph>Registered business name</Ph></p><p>Owner or team: <Ph>Names and roles</Ph></p><p>Location: <Ph>Registered address and country</Ph></p><p>Registration: <Ph>Company registration or tax number</Ph></p></>],
      ['Contact', <p>Email: <a href="mailto:hello@pbnmarket.id" className="font-semibold text-primary hover:underline">hello@pbnmarket.id</a> · Support hours: <Ph>Hours and time zone</Ph></p>],
    ]} />
)

export const Privacy = () => (
  <Page draft title="Privacy Policy" intro="What information this website handles and why."
    sections={[
      ['Who is responsible', <p><Ph>Registered business name</Ph>, <Ph>Registered address</Ph>. Privacy contact: <Ph>Privacy email</Ph>. Effective date: <Ph>Date</Ph>.</p>],
      ['Information you give us', <p>At checkout you enter your name, email, WhatsApp number or Telegram username, target URLs and keywords, to start a payment and fulfil your order.</p>],
      ['Payments', <p>Card payments are made on Stripe's hosted page and PayPal payments on PayPal's. This site does not collect or store card numbers. With Stripe, your campaign brief is attached to the payment record. With PayPal, order items and a reference are sent to PayPal. Both providers apply their own privacy policies. When email is enabled, order confirmations are sent to your address through our email provider, Resend.</p>],
      ['Storage and third parties', <p>Your selected packages are saved in your browser's local storage. The site is hosted on Vercel, loads fonts from Google Fonts, and its publishing platform records page views. When you start a payment, your details, brief and order are saved in our order database, even if you do not finish paying. Only our administrator can view them. <Ph>Any other analytics, email or CRM tools</Ph></p>],
      ['Retention and your rights', <p>We keep order records for <Ph>Retention period</Ph>. To ask for access, correction or deletion, write to <Ph>Privacy email</Ph>. <Ph>Rights under applicable law</Ph></p>],
    ]} />
)

export const Terms = () => (
  <Page draft title="Terms of Service" intro="The terms that apply when you order from PBN Market."
    sections={[
      ['The parties', <p>These terms are between you and <Ph>Registered business name</Ph>. Effective date: <Ph>Date</Ph>.</p>],
      ['Orders and pricing', <p>Prices are shown in USD per post or link. An order is paid only when Stripe or PayPal confirms the payment. Taxes and fees: <Ph>Tax treatment</Ph>.</p>],
      ['Delivery', <p>Turnaround is listed on each package. It starts when <Ph>Start condition, e.g. payment and complete brief received</Ph>. Delivery report format: <Ph>Report details</Ph>.</p>],
      ['Refunds and replacements', <><p>Refund policy: <Ph>Refund and cancellation terms</Ph></p><p>Removed or broken links: <Ph>Replacement period</Ph></p></>],
      ['Your responsibilities', <p>You must have the right to promote the URLs you submit. Prohibited content and niches: <Ph>List of refused content</Ph>.</p>],
      ['Liability and disputes', <p><Ph>Limitation of liability</Ph> Governing law and courts: <Ph>Jurisdiction</Ph>.</p>],
    ]} />
)

export const Disclaimer = () => (
  <Page draft title="Disclaimer" intro="Please read this before buying any link package."
    sections={[
      ['Search engine guidelines', <p>Google's spam policies prohibit buying or selling links to manipulate rankings. PBN and paid links may be ignored by search engines, or may lead to a manual action against your site. You order with that risk in mind.</p>],
      ['No guaranteed results', <p>We do not guarantee rankings, traffic or revenue. “Rank on First Page” is a package name, not a promise of a first-page position.</p>],
      ['Third-party metrics', <p>DA and DR are estimates from Moz and Ahrefs, not Google ranking scores, and can change over time. PBN Market is not affiliated with or endorsed by Google, Moz, Ahrefs, Stripe or PayPal.</p>],
      ['Questions', <p>Contact <a href="mailto:hello@pbnmarket.id" className="font-semibold text-primary hover:underline">hello@pbnmarket.id</a>.</p>],
    ]} />
)
