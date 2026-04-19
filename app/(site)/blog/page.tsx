import { getDb } from '@/db'
import BlogCard from '@/components/BlogCard'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'News & Tastings' }

export default function BlogPage() {
  const db = getDb()
  const c = Object.fromEntries(
    (db.prepare('SELECT section, value FROM content WHERE page = ?').all('blog') as { section: string; value: string }[])
      .map(r => [r.section, r.value ?? ''])
  )
  const posts = db.prepare('SELECT * FROM blog_posts WHERE is_published = 1 ORDER BY published_at DESC').all() as Array<{
    id: number; title: string; slug: string; category: string; excerpt: string; published_at: string
  }>

  const categories = Array.from(new Set(posts.map(p => p.category).filter(Boolean)))

  return (
    <>
      <section className="bg-burgundy-800 text-ivory-100 py-16 md:py-20 px-4 sm:px-6 text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-gold-400 mb-4">From the Club</p>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight" style={{ fontFamily: 'var(--font-playfair)' }}>
          {c.hero_title}
        </h1>
        {c.intro && <p className="mt-4 text-ivory-100/70 max-w-xl mx-auto leading-relaxed">{c.intro}</p>}
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        {/* Category pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-10">
            {categories.map(cat => (
              <span
                key={cat}
                className="px-3 py-1 bg-ivory-300 border border-gold-300/50 text-xs tracking-widest uppercase text-burgundy-700 rounded-sm"
              >
                {cat}
              </span>
            ))}
          </div>
        )}

        {posts.length === 0 ? (
          <p className="text-burgundy-700/60 italic text-center py-10">No posts published yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map(post => <BlogCard key={post.id} post={post} />)}
          </div>
        )}
      </div>
    </>
  )
}
