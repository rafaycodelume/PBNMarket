import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Providers from './providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'PBN Market — PBN, Guest Post and SEO Link Services',
  description: 'PBN, guest post, .ID and EDU link packages with per-unit pricing.',
  icons: { icon: '/logo.svg' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth">
    <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600;700&display=swap" /></head>
    <body><Providers>{children}</Providers></body>
  </html>
}
