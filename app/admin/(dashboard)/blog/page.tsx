'use client'

import { useState, useEffect } from 'react'
import RichTextEditor from '@/components/admin/RichTextEditor'

interface Post { id: number; title: string; slug: string; category: string; excerpt: string; body: string; published_at: string; is_published: number }

function blank(): Omit<Post, 'id'> {
  return { title: '', slug: '', category: '', excerpt: '', body: '', published_at: new Date().toISOString().split('T')[0], is_published: 1 }
}

function toSlug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export default function AdminBlogPage() {
  const [posts, setPosts]         = useState<Post[]>([])
  const [editingId, setEditingId] = useState<number | 'new' | null>(null)
  const [form, setForm]           = useState(blank())

  useEffect(() => { fetchPosts() }, [])

  function fetchPosts() {
    fetch('/api/blog').then(r => r.json()).then(setPosts)
  }

  function startNew() { setForm(blank()); setEditingId('new') }
  function startEdit(post: Post) {
    setForm({ title: post.title, slug: post.slug, category: post.category ?? '', excerpt: post.excerpt ?? '', body: post.body ?? '', published_at: post.published_at.split('T')[0], is_published: post.is_published })
    setEditingId(post.id)
  }

  function handleTitleChange(title: string) {
    setForm(f => ({
      ...f,
      title,
      slug: editingId === 'new' ? toSlug(title) : f.slug,
    }))
  }

  async function savePost() {
    if (editingId === 'new') {
      await fetch('/api/blog', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    } else {
      await fetch(`/api/blog/${editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    }
    setEditingId(null)
    fetchPosts()
  }

  async function deletePost(id: number) {
    if (!confirm('Delete this post?')) return
    await fetch(`/api/blog/${id}`, { method: 'DELETE' })
    fetchPosts()
  }

  return (
    <div className="p-4 md:p-8 max-w-3xl">
      <div className="flex items-baseline justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-burgundy-800" style={{ fontFamily: 'var(--font-playfair)' }}>Blog Posts</h1>
          <p className="text-sm text-burgundy-700/60 mt-0.5">Write and manage News &amp; Tastings posts.</p>
        </div>
        <button onClick={startNew} className="bg-burgundy-700 hover:bg-burgundy-800 text-white px-4 py-2 text-sm tracking-widest uppercase rounded-sm">
          + New Post
        </button>
      </div>

      {/* Edit/New form */}
      {editingId !== null && (
        <div className="mb-8 bg-ivory-100 border border-ivory-300 rounded-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-burgundy-800" style={{ fontFamily: 'var(--font-playfair)' }}>
            {editingId === 'new' ? 'New Post' : 'Edit Post'}
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Title</label>
              <input value={form.title} onChange={e => handleTitleChange(e.target.value)}
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Slug (URL)</label>
              <input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: toSlug(e.target.value) }))}
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white font-mono focus:outline-none focus:border-burgundy-700" />
            </div>
            <div>
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Category</label>
              <input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="e.g. Tasting Notes"
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
            </div>
            <div>
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Published Date</label>
              <input type="date" value={form.published_at} onChange={e => setForm(f => ({ ...f, published_at: e.target.value }))}
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
            </div>
          </div>

          <div>
            <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">Excerpt (short summary)</label>
            <textarea rows={2} value={form.excerpt} onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
              className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700 resize-none" />
          </div>

          <div>
            <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">Body</label>
            <RichTextEditor value={form.body} onChange={v => setForm(f => ({ ...f, body: v }))} placeholder="Write your post…" />
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-burgundy-700 cursor-pointer">
              <input type="checkbox" checked={!!form.is_published} onChange={e => setForm(f => ({ ...f, is_published: e.target.checked ? 1 : 0 }))} />
              Published
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={savePost} className="bg-burgundy-700 text-white px-5 py-2 text-sm rounded-sm hover:bg-burgundy-800">Save</button>
            <button onClick={() => setEditingId(null)} className="text-sm text-burgundy-700 hover:underline">Cancel</button>
          </div>
        </div>
      )}

      {/* Posts list */}
      <div className="divide-y divide-ivory-200">
        {posts.length === 0 && <p className="text-sm text-burgundy-700/50 italic py-4">No posts yet.</p>}
        {posts.map(post => (
          <div key={post.id} className="flex items-start justify-between py-4">
            <div>
              <p className="text-sm font-medium text-burgundy-800">{post.title}</p>
              <p className="text-xs text-burgundy-600/60 mt-0.5">
                {post.published_at.split('T')[0]}
                {post.category ? ` · ${post.category}` : ''}
                {!post.is_published && <span className="ml-2 text-amber-600">[Draft]</span>}
              </p>
            </div>
            <div className="flex gap-3 flex-shrink-0 ml-4 mt-0.5">
              <button onClick={() => startEdit(post)} className="text-xs text-burgundy-700 hover:underline">Edit</button>
              <button onClick={() => deletePost(post.id)} className="text-xs text-red-600 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
