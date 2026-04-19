import Link from 'next/link'

interface Post {
  id: number
  title: string
  slug: string
  category?: string
  excerpt?: string
  published_at: string
}

export default function BlogCard({ post }: { post: Post }) {
  const date = new Date(post.published_at).toLocaleDateString('en-CA', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <Link href={`/blog/${post.slug}`} className="group block h-full">
      <article className="h-full flex flex-col bg-white border border-ivory-300 rounded-sm p-6 shadow-sm hover:shadow-md hover:border-gold-400 transition-all duration-200">
        {post.category && (
          <span className="text-xs tracking-widest uppercase text-gold-500 mb-2">
            {post.category}
          </span>
        )}
        <h3
          className="text-lg font-semibold text-burgundy-800 group-hover:text-burgundy-700 mb-3 leading-snug flex-shrink-0"
          style={{ fontFamily: 'var(--font-playfair)' }}
        >
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="text-sm text-burgundy-900/70 leading-relaxed line-clamp-3 flex-1">
            {post.excerpt}
          </p>
        )}
        <div className="mt-4 pt-3 border-t border-ivory-200 flex items-center justify-between">
          <span className="text-xs text-burgundy-700/50">{date}</span>
          <span className="text-xs text-burgundy-700 group-hover:underline">Read more →</span>
        </div>
      </article>
    </Link>
  )
}
