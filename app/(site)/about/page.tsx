import { getDb } from '@/db'
import type { Metadata } from 'next'
import Image from 'next/image'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'About' }

function getContent(): Record<string, string> {
  const rows = getDb().prepare('SELECT section, value FROM content WHERE page = ?').all('about') as { section: string; value: string }[]
  return Object.fromEntries(rows.map(r => [r.section, r.value ?? '']))
}

export default function AboutPage() {
  const c = getContent()
  const board = getDb()
    .prepare('SELECT * FROM board_members ORDER BY sort_order ASC')
    .all() as Array<{ id: number; name: string; role: string; bio: string; photo?: string }>

  return (
    <>
      {/* Hero */}
      <section className="bg-burgundy-800 text-ivory-100 py-16 md:py-20 px-6 text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-gold-400 mb-4">The Club</p>
        <h1
          className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-playfair)' }}
        >
          {c.hero_title}
        </h1>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-12 md:space-y-14">
        {/* History */}
        <section>
          <h2
            className="text-2xl font-semibold text-burgundy-800 mb-3"
            style={{ fontFamily: 'var(--font-playfair)' }}
          >
            {c.history_title}
          </h2>
          <div className="h-0.5 w-12 bg-gold-400 mb-6" />
          <div
            className="prose-wine text-burgundy-900/80 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: c.history_body || '' }}
          />
        </section>

        <hr className="divider-gold" />

        {/* Mission */}
        <section>
          <h2
            className="text-2xl font-semibold text-burgundy-800 mb-3"
            style={{ fontFamily: 'var(--font-playfair)' }}
          >
            {c.mission_title}
          </h2>
          <div className="h-0.5 w-12 bg-gold-400 mb-6" />
          <div
            className="prose-wine text-burgundy-900/80 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: c.mission_body || '' }}
          />
        </section>

        <hr className="divider-gold" />

        {/* Board of Directors */}
        {board.length > 0 && (
          <section>
            <h2
              className="text-2xl font-semibold text-burgundy-800 mb-3"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              Board of Directors
            </h2>
            <div className="h-0.5 w-12 bg-gold-400 mb-8" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
              {board.map(member => (
                <div
                  key={member.id}
                  className="bg-white border border-ivory-300 rounded-sm p-6 shadow-sm"
                >
                  {member.photo && (
                    <Image
                      src={member.photo}
                      alt={member.name}
                      width={80}
                      height={80}
                      className="w-20 h-20 rounded-full object-cover border border-ivory-300 mb-4"
                      unoptimized
                    />
                  )}
                  <h3
                    className="text-lg font-semibold text-burgundy-800"
                    style={{ fontFamily: 'var(--font-playfair)' }}
                  >
                    {member.name}
                  </h3>
                  {member.role && (
                    <p className="text-xs tracking-widest uppercase text-gold-500 mt-1 mb-3">
                      {member.role}
                    </p>
                  )}
                  {member.bio && (
                    <div
                      className="text-sm text-burgundy-900/70 leading-relaxed prose-wine"
                      dangerouslySetInnerHTML={{ __html: member.bio }}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
