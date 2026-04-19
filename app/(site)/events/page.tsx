import { getDb } from '@/db'
import EventCard from '@/components/EventCard'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Events' }

export default function EventsPage() {
  const db = getDb()
  const c = Object.fromEntries(
    (db.prepare('SELECT section, value FROM content WHERE page = ?').all('events') as { section: string; value: string }[])
      .map(r => [r.section, r.value ?? ''])
  )
  const upcoming = db.prepare('SELECT * FROM events WHERE is_upcoming = 1 ORDER BY date ASC').all() as Array<{ id: number; title: string; date: string; time: string; location: string; description: string }>
  const past     = db.prepare('SELECT * FROM events WHERE is_upcoming = 0 ORDER BY date DESC LIMIT 20').all() as typeof upcoming

  return (
    <>
      <section className="bg-burgundy-800 text-ivory-100 py-16 md:py-20 px-4 sm:px-6 text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-gold-400 mb-4">Calendar</p>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight" style={{ fontFamily: 'var(--font-playfair)' }}>
          {c.hero_title}
        </h1>
        {c.intro && (
          <p className="mt-4 text-ivory-100/70 max-w-xl mx-auto leading-relaxed">{c.intro}</p>
        )}
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        {/* Upcoming */}
        <section className="mb-14">
          <h2 className="text-2xl font-semibold text-burgundy-800 mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
            Upcoming Events
          </h2>
          <div className="h-0.5 w-12 bg-gold-400 mb-8" />
          {upcoming.length === 0 ? (
            <p className="text-burgundy-700/60 italic">No upcoming events at this time. Please check back soon.</p>
          ) : (
            <div className="space-y-4">
              {upcoming.map(ev => <EventCard key={ev.id} event={ev} />)}
            </div>
          )}
        </section>

        {/* Past */}
        {past.length > 0 && (
          <section>
            <h2 className="text-2xl font-semibold text-burgundy-800 mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
              Past Events
            </h2>
            <div className="h-0.5 w-12 bg-gold-400 mb-8" />
            <div className="space-y-4">
              {past.map(ev => <EventCard key={ev.id} event={ev} />)}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
