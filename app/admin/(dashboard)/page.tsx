import { getDb } from '@/db'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const sections = [
  { href: '/admin/home',       label: 'Home Page',   desc: 'Hero, about blurb, CTA text',          icon: '⌂' },
  { href: '/admin/about',      label: 'About',       desc: 'Club history, mission, board members', icon: '✦' },
  { href: '/admin/events',     label: 'Events',      desc: 'Create and manage events',             icon: '◷' },
  { href: '/admin/membership', label: 'Membership',  desc: 'Benefits, tiers, how to join',         icon: '◎' },
  { href: '/admin/blog',       label: 'Blog Posts',  desc: 'Write and publish posts',              icon: '✐' },
  { href: '/admin/faqs',       label: 'FAQs',        desc: 'Questions and answers',                icon: '?' },
  { href: '/admin/contact',    label: 'Contact',     desc: 'Address, phone, email',                icon: '✉' },
]

export default function AdminDashboard() {
  const db = getDb()
  const eventCount = (db.prepare('SELECT COUNT(*) as c FROM events').get() as { c: number }).c
  const postCount  = (db.prepare('SELECT COUNT(*) as c FROM blog_posts WHERE is_published = 1').get() as { c: number }).c
  const faqCount   = (db.prepare('SELECT COUNT(*) as c FROM faqs').get() as { c: number }).c

  return (
    <div className="p-4 md:p-8 max-w-4xl">
      <div className="mb-8">
        <h1
          className="text-3xl font-semibold text-burgundy-800"
          style={{ fontFamily: 'var(--font-playfair)' }}
        >
          Admin Dashboard
        </h1>
        <p className="text-burgundy-700/60 mt-1 text-sm">Manage your Toronto Vintners Club website content.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: 'Events',          value: eventCount },
          { label: 'Published Posts', value: postCount  },
          { label: 'FAQs',            value: faqCount   },
        ].map(stat => (
          <div key={stat.label} className="bg-white border border-ivory-300 rounded-sm p-5 text-center shadow-sm">
            <p className="text-3xl font-bold text-burgundy-700" style={{ fontFamily: 'var(--font-playfair)' }}>
              {stat.value}
            </p>
            <p className="text-xs tracking-widest uppercase text-burgundy-600/60 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Section cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map(s => (
          <Link
            key={s.href}
            href={s.href}
            className="block bg-white border border-ivory-300 rounded-sm p-5 shadow-sm hover:shadow-md hover:border-gold-400 transition-all"
          >
            <div className="text-2xl text-burgundy-700 mb-3">{s.icon}</div>
            <h2 className="text-base font-semibold text-burgundy-800 mb-1" style={{ fontFamily: 'var(--font-playfair)' }}>
              {s.label}
            </h2>
            <p className="text-xs text-burgundy-700/60 leading-relaxed">{s.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
