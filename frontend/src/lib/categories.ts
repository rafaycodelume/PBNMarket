import { PACKAGES } from '@/lib/catalog'

const list = [
  { id: 'outreach', label: 'Guest posts', title: 'Editorial outreach', text: 'Human-written contextual articles with monthly organic traffic tiers.' },
  { id: 'pbn', label: 'PBN links', title: 'PBN links', text: 'Homepage, sidebar and sticky placements on .COM, .NET and .ORG.' },
  { id: 'id', label: '.ID links', title: 'Indonesian .ID links', text: 'Geo-targeted placements on Indonesian domains.' },
  { id: 'hidden', label: 'Hidden links', title: 'Hidden link placements', text: 'General and homepage placements on .CO.ID and .AC.ID domains.' },
  { id: 'edu', label: 'EDU / GOV links', title: 'EDU and GOV links', text: 'Placements on educational and government domains.' },
  { id: 'bundle', label: 'Bundles & agency', title: 'Campaign bundles and agency', text: 'Mixed link tiers for full campaigns and multi-client teams.' },
] as const

const count = (id: string) => PACKAGES.filter((p) => p.group === id).length

// Guest posts lead, then .ID; the rest follow by number of packages, with ties keeping the order above.
const pinned = ['outreach', 'id']
const rank = (id: string) => (pinned.includes(id) ? 100 - pinned.indexOf(id) : count(id))
export const categories = [...list].sort((a, b) => rank(b.id) - rank(a.id))
