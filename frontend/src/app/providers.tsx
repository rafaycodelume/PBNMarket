'use client'

import { Suspense, type ReactNode } from 'react'
import { StoreProvider } from '@/lib/store'
import Layout from '@/components/Layout'

export default function Providers({ children }: { children: ReactNode }) {
  return <Suspense fallback={null}><StoreProvider><Layout>{children}</Layout></StoreProvider></Suspense>
}
