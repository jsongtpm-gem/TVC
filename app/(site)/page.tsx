import { getDb } from '@/db'
import Link from 'next/link'
import EventCard from '@/components/EventCard'
import BlogCard from '@/components/BlogCard'
import Logo from '@/components/Logo'

export const dynamic = 'force-dynamic'

function getContent(page: string): Record<string, string> {
  const db = getDb()
  const rows = db.prepare('SELECT section, value FROM content WHERE page = ?').all(page) as { section: string; value: string }[]
  return Object.fromEntries(rows.map(r => [r.section, r.value ?? '']))
}

export default function HomePage() {
  const c = getContent('home')
  const events = getDb()
    .prepare('SELECT * FROM events WHERE is_upcoming = 1 ORDER BY date ASC LIMIT 3')
    .all() as Array<{ id: number; title: string; date: string; time: string; location: string }>

  const posts = getDb()
    .prepare('SELECT * FROM blog_posts WHERE is_published = 1 ORDER BY published_at DESC LIMIT 3')
    .all() as Array<{ id: number; title: string; slug: string; category: string; excerpt: string; published_at: string }>

  return (
    <>
      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="relative bg-burgundy-800 text-ivory-100 overflow-hidden">
        {/* Decorative background pattern */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, #9B7D4C 0px, #9B7D4C 1px, transparent 0px, transparent 50%)`,
            backgroundSize: '20px 20px',
          }}
        />
        <div className="relative max-w-4xl mx-auto px-6 py-20 md:py-40 text-center">
          <p className="text-xs tracking-[0.3em] uppercase text-gold-400 mb-5">
            Toronto Vintners Club
          </p>
          <h1
            className="text-3xl sm:text-4xl md:text-6xl font-semibold leading-tight tracking-tight mb-5"
            style={{ fontFamily: 'var(--font-playfair)' }}
          >
            {c.hero_title || 'Welcome to the Toronto Vintners Club'}
          </h1>
          <p className="text-base md:text-xl text-ivory-100/80 max-w-2xl mx-auto leading-relaxed mb-8">
            {c.hero_subtitle || 'A community of passionate wine lovers exploring the world one bottle at a time.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/membership"
              className="inline-block bg-gold-500 hover:bg-gold-400 text-white px-8 py-3 text-sm tracking-widest uppercase transition-colors rounded-sm"
            >
              {c.cta_text || 'Become a Member'}
            </Link>
            <Link
              href="/events"
              className="inline-block border border-ivory-100/40 hover:border-ivory-100 text-ivory-100 px-8 py-3 text-sm tracking-widest uppercase transition-colors rounded-sm"
            >
              View Events
            </Link>
          </div>
        </div>
      </section>

      {/* ── Gold rule ───────────────────────────────────────────────── */}
      <div className="h-1 bg-gradient-to-r from-transparent via-gold-400 to-transparent opacity-50" />

      {/* ── About blurb ─────────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-6 py-12 md:py-16 text-center">
        <div className="flex justify-center mb-6">
          <Logo height={72} variant="dark" />
        </div>
        <p
          className="text-lg sm:text-xl md:text-2xl font-normal leading-snug text-burgundy-800 italic"
          style={{ fontFamily: 'var(--font-playfair)' }}
        >
          {c.about_blurb}
        </p>
        <Link href="/about" className="inline-block mt-8 text-sm text-burgundy-700 tracking-widest uppercase border-b border-gold-400 pb-0.5 hover:border-burgundy-700 transition-colors">
          Learn More
        </Link>
      </section>

      <hr className="divider-gold max-w-5xl mx-auto px-6" />

      {/* ── Upcoming Events ─────────────────────────────────────────── */}
      {events.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 py-14">
          <div className="flex items-baseline justify-between mb-8">
            <div>
              <p className="text-xs tracking-[0.25em] uppercase text-gold-500 mb-1">What&rsquo;s On</p>
              <h2 className="text-2xl md:text-3xl font-semibold text-burgundy-800" style={{ fontFamily: 'var(--font-playfair)' }}>
                Upcoming Events
              </h2>
            </div>
            <Link href="/events" className="text-sm text-burgundy-700 hover:underline hidden md:inline">
              All events →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {events.map(ev => <EventCard key={ev.id} event={ev} />)}
          </div>
          <div className="mt-6 text-center md:hidden">
            <Link href="/events" className="text-sm text-burgundy-700 hover:underline">All events →</Link>
          </div>
        </section>
      )}

      <hr className="divider-gold max-w-5xl mx-auto px-6" />

      {/* ── Latest Blog Posts ───────────────────────────────────────── */}
      {posts.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 py-14">
          <div className="flex items-baseline justify-between mb-8">
            <div>
              <p className="text-xs tracking-[0.25em] uppercase text-gold-500 mb-1">From the Club</p>
              <h2 className="text-2xl md:text-3xl font-semibold text-burgundy-800" style={{ fontFamily: 'var(--font-playfair)' }}>
                News &amp; Tastings
              </h2>
            </div>
            <Link href="/blog" className="text-sm text-burgundy-700 hover:underline hidden md:inline">
              All posts →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {posts.map(post => <BlogCard key={post.id} post={post} />)}
          </div>
        </section>
      )}

      {/* ── Join CTA ────────────────────────────────────────────────── */}
      <section className="bg-ivory-300 border-t border-b border-gold-300/40 py-16 px-6 text-center">
        <p className="text-xs tracking-[0.25em] uppercase text-gold-500 mb-4">Join the Club</p>
        <h2
          className="text-3xl font-semibold text-burgundy-800 mb-4"
          style={{ fontFamily: 'var(--font-playfair)' }}
        >
          {c.cta_text || 'Become a Member'}
        </h2>
        <p className="text-burgundy-700/80 max-w-xl mx-auto mb-8 leading-relaxed">
          {c.cta_subtext || 'Join a community of discerning wine lovers in the heart of Toronto.'}
        </p>
        <Link
          href="/membership"
          className="inline-block bg-burgundy-700 hover:bg-burgundy-800 text-ivory-100 px-8 py-3 text-sm tracking-widest uppercase transition-colors rounded-sm"
        >
          Learn About Membership
        </Link>
      </section>
    </>
  )
}
