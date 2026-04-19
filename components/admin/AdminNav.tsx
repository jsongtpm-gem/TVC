'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import Logo from '@/components/Logo'

const sections = [
  { href: '/admin',            label: 'Dashboard',  icon: '⊞' },
  { href: '/admin/home',       label: 'Home Page',  icon: '⌂' },
  { href: '/admin/about',      label: 'About',      icon: '✦' },
  { href: '/admin/events',     label: 'Events',     icon: '◷' },
  { href: '/admin/membership', label: 'Membership', icon: '◎' },
  { href: '/admin/blog',       label: 'Blog Posts', icon: '✐' },
  { href: '/admin/faqs',       label: 'FAQs',       icon: '?' },
  { href: '/admin/contact',    label: 'Contact',    icon: '✉' },
  { href: '/admin/settings',   label: 'Settings',   icon: '⚙' },
]

export default function AdminNav() {
  const pathname  = usePathname()
  const router    = useRouter()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  const NavLinks = ({ onNav }: { onNav?: () => void }) => (
    <>
      {sections.map(({ href, label, icon }) => {
        const active = pathname === href || (href !== '/admin' && (pathname ?? '').startsWith(href))
        return (
          <Link
            key={href}
            href={href}
            onClick={onNav}
            className={`flex items-center gap-3 px-5 py-2.5 text-sm transition-colors
              ${active
                ? 'bg-burgundy-700 text-ivory-100 font-medium border-r-2 border-gold-400'
                : 'text-ivory-100/60 hover:text-ivory-100 hover:bg-ivory-100/5'
              }`}
          >
            <span className="text-base w-5 text-center">{icon}</span>
            {label}
          </Link>
        )
      })}
    </>
  )

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex w-56 bg-burgundy-900 text-ivory-100 min-h-screen flex-col flex-shrink-0">
        <div className="px-5 py-5 border-b border-ivory-100/10">
          <p className="text-xs tracking-[0.2em] uppercase text-gold-400 mb-3">Admin Panel</p>
          <Logo height={32} variant="light" />
        </div>
        <nav className="flex-1 py-4">
          <NavLinks />
        </nav>
        <div className="px-5 py-4 border-t border-ivory-100/10 space-y-3">
          <Link href="/" target="_blank"
            className="flex items-center gap-2 text-xs text-ivory-100/40 hover:text-ivory-100/70 transition-colors">
            <span>↗</span> View site
          </Link>
          <button onClick={handleLogout}
            className="flex items-center gap-2 text-xs text-ivory-100/40 hover:text-red-300 transition-colors">
            <span>⏻</span> Log out
          </button>
        </div>
      </aside>

      {/* ── Mobile top bar ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-burgundy-900 text-ivory-100">
        <div className="flex items-center justify-between px-4 h-12">
          <p className="font-semibold italic text-sm" style={{ fontFamily: 'var(--font-playfair)' }}>
            TVC Admin
          </p>
          <button
            onClick={() => setOpen(!open)}
            className="p-2 text-ivory-100/70"
            aria-label="Toggle menu"
          >
            {open ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
        {open && (
          <nav className="bg-burgundy-900 border-t border-ivory-100/10 pb-2">
            <NavLinks onNav={() => setOpen(false)} />
            <div className="px-5 pt-3 mt-2 border-t border-ivory-100/10 flex gap-5">
              <Link href="/" target="_blank"
                className="text-xs text-ivory-100/40 hover:text-ivory-100/70">↗ View site</Link>
              <button onClick={handleLogout}
                className="text-xs text-ivory-100/40 hover:text-red-300">⏻ Log out</button>
            </div>
          </nav>
        )}
      </div>
    </>
  )
}
