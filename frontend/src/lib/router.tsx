'use client'

// A small bridge over Next.js navigation so every screen shares one Link / location API.
import NextLink from 'next/link'
import { usePathname, useRouter, useSearchParams as useNextSearchParams } from 'next/navigation'
import { useEffect, useState, type ComponentProps, type MouseEvent } from 'react'

const EVENT = 'app:navigate'

export function Link({ to, onClick, ...props }: Omit<ComponentProps<typeof NextLink>, 'href'> & { to: string }) {
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (props.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return
    window.dispatchEvent(new CustomEvent(EVENT, { detail: new URL(to, window.location.href).hash }))
  }
  return <NextLink href={to} onClick={click} {...props} />
}

/** `key` changes on every navigation, including a second click on the same hash link. */
export function useLocation() {
  const pathname = usePathname()
  const [state, setState] = useState({ hash: '', key: 0 })
  useEffect(() => setState((s) => ({ hash: window.location.hash, key: s.key + 1 })), [pathname])
  useEffect(() => {
    const listen = (e: Event) => setState((s) => ({ hash: (e as CustomEvent<string>).detail, key: s.key + 1 }))
    window.addEventListener(EVENT, listen)
    return () => window.removeEventListener(EVENT, listen)
  }, [])
  return { pathname, ...state }
}

export function useNavigate() {
  const router = useRouter()
  return (to: string) => router.push(to)
}

export const useSearchParams = () => [useNextSearchParams()] as const
