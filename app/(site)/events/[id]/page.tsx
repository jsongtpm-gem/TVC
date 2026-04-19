import { getDb } from '@/db'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface Props { params: { id: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ev = getDb().prepare('SELECT title FROM events WHERE id = ?').get(params.id) as { title: string } | undefined
  return { title: ev?.title ?? 'Event' }
}

export default function EventDetailPage({ params }: Props) {
  const ev = getDb().prepare('SELECT * FROM events WHERE id = ?').get(params.id) as {
    id: number; title: string; date: string; time?: string; location?: string; description?: string; is_upcoming: number
  } | undefined

  if (!ev) notFound()

  const dateObj  = new Date(ev.date + 'T12:00:00')
  const fullDate = dateObj.toLocaleDateString('en-CA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <>
      <section className="bg-burgundy-800 text-ivory-100 py-16 md:py-20 px-4 sm:px-6 text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-gold-400 mb-4">
          {ev.is_upcoming ? 'Upcoming Event' : 'Past Event'}
        </p>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold max-w-3xl mx-auto leading-tight" style={{ fontFamily: 'var(--font-playfair)' }}>
          {ev.title}
        </h1>
      </section>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        {/* Meta */}
        <div className="bg-ivory-300 border border-gold-300/50 rounded-sm p-5 mb-10 space-y-2">
          <div className="flex gap-3 text-sm">
            <span className="text-gold-500 w-20 flex-shrink-0 tracking-wide uppercase text-xs font-semibold pt-0.5">Date</span>
            <span className="text-burgundy-900">{fullDate}</span>
          </div>
          {ev.time && (
            <div className="flex gap-3 text-sm">
              <span className="text-gold-500 w-20 flex-shrink-0 tracking-wide uppercase text-xs font-semibold pt-0.5">Time</span>
              <span className="text-burgundy-900">{ev.time}</span>
            </div>
          )}
          {ev.location && (
            <div className="flex gap-3 text-sm">
              <span className="text-gold-500 w-20 flex-shrink-0 tracking-wide uppercase text-xs font-semibold pt-0.5">Location</span>
              <span className="text-burgundy-900">{ev.location}</span>
            </div>
          )}
        </div>

        {/* Description */}
        {ev.description && (
          <div
            className="prose-wine text-burgundy-900/80 leading-relaxed mb-10"
            dangerouslySetInnerHTML={{ __html: ev.description }}
          />
        )}

        {/* RSVP note */}
        {ev.is_upcoming === 1 && (
          <div className="border-l-4 border-gold-400 bg-ivory-300 px-5 py-4 mb-10 text-sm text-burgundy-800 leading-relaxed italic">
            To attend this event, please contact the Club secretary. Seating may be limited.
          </div>
        )}

        <Link href="/events" className="text-sm text-burgundy-700 hover:underline">← Back to all events</Link>
      </div>
    </>
  )
}
