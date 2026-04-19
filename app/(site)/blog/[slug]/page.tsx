import { getDb } from '@/db'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getDb().prepare('SELECT title FROM blog_posts WHERE slug = ?').get(params.slug) as { title: string } | undefined
  return { title: post?.title ?? 'Post' }
}

export default function BlogPostPage({ params }: Props) {
  const post = getDb().prepare('SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1').get(params.slug) as {
    id: number; title: string; slug: string; category?: string; excerpt?: string; body?: string; published_at: string
  } | undefined

  if (!post) notFound()

  const date = new Date(post.published_at).toLocaleDateString('en-CA', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <>
      <section className="bg-burgundy-800 text-ivory-100 py-16 md:py-20 px-4 sm:px-6 text-center">
        {post.category && (
          <p className="text-xs tracking-[0.3em] uppercase text-gold-400 mb-4">{post.category}</p>
        )}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight max-w-3xl mx-auto leading-tight" style={{ fontFamily: 'var(--font-playfair)' }}>
          {post.title}
        </h1>
        <p className="mt-4 text-ivory-100/50 text-sm">{date}</p>
      </section>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        {post.excerpt && (
          <p className="text-lg italic text-burgundy-700/80 leading-relaxed mb-8 pb-8 border-b border-gold-300/40"
             style={{ fontFamily: 'var(--font-playfair)' }}>
            {post.excerpt}
          </p>
        )}

        {post.body && (
          <div
            className="prose-wine text-burgundy-900/80 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: post.body }}
          />
        )}

        <div className="mt-12 pt-6 border-t border-gold-300/30">
          <Link href="/blog" className="text-sm text-burgundy-700 hover:underline">← Back to News &amp; Tastings</Link>
        </div>
      </div>
    </>
  )
}
