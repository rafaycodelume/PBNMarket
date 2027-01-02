// Single source of truth for packages and prices. Used by the UI and by the payment API,
// so the server never trusts a price sent from the browser. Prices are in USD cents.
const LINKS = [50, 100, 250, 500, 1000]
const EDU = [25, 50, 100, 250, 500]

export const MAX_QTY = 100000
export const MAX_ORDER_CENTS = 5000000

const p = (id, group, badge, ordered, name, type, metric, price, unit, tlds, days, features, quantities, defaultQty, tiers) =>
  ({ id, group, badge, ordered, name, type, metric, price, unit, tlds, days, features, quantities, defaultQty, tiers })

export const PACKAGES = [
  p('flagship-outreach', 'outreach', 'Flagship Outreach', '1,500+ ordered', 'Editorial Guest Posting', 'General, SaaS and iGaming outreach', 'DA/DR 30+ to 50+', 1500, 'post', '.COM / .NET / .ORG', '1–3 days',
    ['Real organic traffic', 'Verified monthly organic traffic tiers', 'Free authority selection', 'Bespoke human-written contextual articles'], [1, 5, 10, 25, 50], 5,
    [{ id: '1k', label: '1K+', cents: 1500 }, { id: '5k', label: '5K+', cents: 3000 }, { id: '10k', label: '10K+', cents: 6000 }, { id: '25k', label: '25K+', cents: 12000 }]),
  p('homepage-pbn', 'pbn', 'Best Seller', '2,400+ ordered', 'Homepage PBN Post', 'Homepage feeds of aged domains', 'DA/DR 50+', 100, 'link', '.COM / .NET / .ORG', '1–3 days',
    ['Niche-relevant, human-edited articles', '400–600 words', 'Moz DA 50+ and Ahrefs DR 50+', 'Dofollow contextual homepage link'], LINKS, 50),
  p('sidebar-blogroll', 'pbn', 'Sidebar Placement', '', 'Sidebar Blogroll', 'Sitewide placement', 'DA/DR 50+', 200, 'link', '.COM / .NET / .ORG', '1–3 days',
    ['Homepage and inner-page authority', 'Outbound links capped below 15', 'Googlebot discovery and indexing'], LINKS, 50),
  p('sticky-post', 'pbn', 'Homepage Feature', '', 'Homepage Sticky Post', 'Locked top slot', 'DR 50+', 200, 'link', '.COM / .NET / .ORG', '1–3 days',
    ['Permanently pinned top homepage slot', 'Homepage crawl priority', '500+ word niche article', 'Custom anchors'], LINKS, 50),
  p('id-homepage', 'id', 'Most Ordered', '1,800+ ordered', '.ID PBN Homepage Post', 'Indonesian authority', 'DA/DR 50+', 200, 'link', '.ID / .CO.ID / .WEB.ID', '1–3 days',
    ['Bahasa Indonesia or English articles', 'Aged domains', 'Geo-targeted Indonesian hosting IPs'], LINKS, 50),
  p('id-blogroll', 'id', '.ID Network', '', '.ID PBN Sidebar Blogroll', 'Sitewide .ID placement', '.ID DA/DR 50+', 300, 'link', '.ID / .CO.ID / .OR.ID', '1–3 days',
    ['Sitewide .ID equity', 'Geo-targeted Indonesian Class-C IPs', 'Regional trust signals'], LINKS, 50),
  p('id-sticky', 'id', '.ID Feature', '', '.ID PBN Homepage Sticky Post', 'Pinned top placement', 'DA/DR 50+', 250, 'link', '.ID / .CO.ID / .WEB.ID', '1–3 days',
    ['Locked top homepage placement', 'Unique Bahasa Indonesia or English article', 'Drip-feed publishing'], LINKS, 50),
  p('id-hidden-general', 'hidden', 'Hidden Link', '', '.ID Hidden Link — General', 'General hidden link placement', 'High DA/DR', 500, 'link', '.CO.ID / .AC.ID', '1–3 days',
    ['High authority domains', 'General contextual link placement', 'Hidden link placement'], LINKS, 50),
  p('id-hidden-homepage', 'hidden', 'Homepage Link', '', '.ID Hidden Link — Homepage', 'Homepage hidden link placement', 'High DA/DR', 1000, 'link', '.CO.ID / .AC.ID', '1–3 days',
    ['Homepage placement', 'High authority domains', 'Hidden link placement'], LINKS, 50),
  p('id-hidden-homepage-70', 'hidden', 'DA/DR 70+', '', '.ID Hidden Link — Homepage DA/DR 70+', 'Homepage hidden link placement', 'DA/DR 70+', 1500, 'link', '.CO.ID / .AC.ID', '1–3 days',
    ['Homepage placement', 'DA/DR 70+ domains', 'Hidden link placement'], LINKS, 50),
  p('edu-post', 'edu', 'Academic Focus', '', 'EDU / GOV PBN Blogpost', 'Aged educational and government domains', 'Institutional DA/DR 50+', 300, 'link', '.EDU / .GOV', '1–3 days',
    ['Contextual article', 'Trust and DR building', 'Natural anchor text and citations'], EDU, 50),
  p('edu-blogroll', 'edu', 'Top Pick', '950+ ordered', 'EDU / GOV PBN Blogroll', 'Institutional sidebar', 'DR 50+', 500, 'link', '.EDU / .GOV', '1–3 days',
    ['Sitewide institutional sidebar placement', 'Institutional backlink profile', 'Finance, SaaS, iGaming and Crypto'], EDU, 50),
  p('edu-premium', 'edu', 'EDU / GOV Select', '', 'EDU / GOV Backlink', 'Educational and government properties', 'DA 50–85+', 2000, 'link', '.EDU / .GOV', '1–3 days',
    ['Institutional domain properties', 'Institutional trust'], [10, 25, 50, 100, 250], 25),
  p('all-in-one', 'bundle', 'All-In-One', '', 'Complete SEO Package', 'Multi-tier mix', 'DR 50+ mix', 500, 'link', '.COM / .ID / .EDU', '1–3 days',
    ['Homepage, sticky and EDU links', 'Anchor text diversification', 'Tailored drip-feed'], LINKS, 50),
  p('first-page', 'bundle', 'Recommended', '1,200+ ordered', 'Rank on First Page', 'Priority high-DR campaign', 'DR 50–80+', 800, 'link', '.COM / .EDU', '1–3 days',
    ['Priority high-DR placement', 'Pinned sticky posts and EDU links', 'Competitor gap analysis and planning'], LINKS, 50),
  p('agency-custom', 'bundle', 'Agency Custom', '', 'Custom SEO Solutions', 'Multi-client agency split', 'Custom mix', 400, 'link', 'Custom TLD and geo', '1–3 days',
    ['Unlimited client allocation', '.COM / .ID / EDU targeting', '3–30 day drip-feed'], LINKS, 50),
]

export const formatUSD = (cents) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100)

/** Validates a cart and prices it. Duplicate package + tier rows are merged into one line. */
export function priceOrder(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 60) throw new Error('Your order is empty or invalid.')
  const merged = new Map()
  for (const item of items) {
    const pack = PACKAGES.find((x) => x.id === item?.id)
    if (!pack) throw new Error('Unknown package in order.')
    const tier = pack.tiers ? pack.tiers.find((t) => t.id === item.tier) : undefined
    if (pack.tiers && !tier) throw new Error('Choose a traffic tier.')
    if (!Number.isInteger(item.qty) || item.qty < 1 || item.qty > MAX_QTY) throw new Error('Invalid quantity.')
    const key = pack.id + (tier ? `:${tier.id}` : '')
    const qty = (merged.get(key)?.qty ?? 0) + item.qty
    const unitCents = tier ? tier.cents : pack.price
    const name = `${pack.name}${tier ? ` (${tier.label} traffic)` : ''}`
    merged.set(key, { key, id: pack.id, tier: tier?.id, name, unit: pack.unit, qty, unitCents, totalCents: unitCents * qty })
  }
  const lines = [...merged.values()]
  const totalCents = lines.reduce((sum, l) => sum + l.totalCents, 0)
  return { lines, totalCents }
}

/** The buyer's WhatsApp number or Telegram handle. Returns an error message, or '' when valid. */
export function contactError(channel, value) {
  const v = String(value ?? '').trim()
  const digits = v.replace(/\D/g, '').length
  const phone = /^\+?[\d\s()-]+$/.test(v) && digits >= 8 && digits <= 15
  if (channel === 'whatsapp') return phone ? '' : 'Enter a WhatsApp number with country code, e.g. +62 812 3456 7890.'
  if (channel === 'telegram') return phone || /^@?[A-Za-z][A-Za-z0-9_]{4,31}$/.test(v) ? '' : 'Enter a Telegram username (e.g. @yourname) or number.'
  return 'Choose WhatsApp or Telegram.'
}

/** Most URL + keyword pairs one order can carry. */
export const MAX_TARGETS = 30
