'use client'

import { useState, useEffect, useRef } from 'react'
import RichTextEditor from '@/components/admin/RichTextEditor'
import Image from 'next/image'

interface BoardMember { id: number; name: string; role: string; bio: string; sort_order: number; photo?: string }

export default function AdminAboutPage() {
  const [content, setContent]       = useState<Record<string, string>>({})
  const [board, setBoard]           = useState<BoardMember[]>([])
  const [editingId, setEditingId]   = useState<number | 'new' | null>(null)
  const [form, setForm]             = useState({ name: '', role: '', bio: '', sort_order: 0 })
  const [saving, setSaving]         = useState(false)
  const [saved, setSaved]           = useState(false)
  const [photoFile, setPhotoFile]   = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const photoRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/api/content?page=about').then(r => r.json()).then(setContent)
    fetchBoard()
  }, [])

  function fetchBoard() {
    fetch('/api/board').then(r => r.json()).then(setBoard)
  }

  function setC(key: string, value: string) {
    setContent(v => ({ ...v, [key]: value }))
    setSaved(false)
  }

  async function saveContent(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const fields = ['hero_title', 'history_title', 'history_body', 'mission_title', 'mission_body']
    await Promise.all(fields.map(f =>
      fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: 'about', section: f, value: content[f] ?? '' }),
      })
    ))
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  async function saveMember() {
    let memberId: number = editingId as number

    if (editingId === 'new') {
      const res = await fetch('/api/board', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      memberId = data.id
    } else {
      await fetch(`/api/board/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
    }

    if (photoFile && memberId) {
      const fd = new FormData()
      fd.append('photo', photoFile)
      await fetch(`/api/board/${memberId}/photo`, { method: 'POST', body: fd })
    }

    setEditingId(null)
    setPhotoFile(null)
    setPhotoPreview(null)
    fetchBoard()
  }

  async function deleteMember(id: number) {
    if (!confirm('Delete this board member?')) return
    await fetch(`/api/board/${id}`, { method: 'DELETE' })
    fetchBoard()
  }

  function startEdit(member: BoardMember) {
    setForm({ name: member.name, role: member.role, bio: member.bio, sort_order: member.sort_order })
    setEditingId(member.id)
    setPhotoFile(null)
    setPhotoPreview(member.photo ?? null)
  }

  function startNew() {
    setForm({ name: '', role: '', bio: '', sort_order: board.length + 1 })
    setEditingId('new')
    setPhotoFile(null)
    setPhotoPreview(null)
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl space-y-10">
      {/* Content */}
      <section>
        <h1 className="text-2xl font-semibold text-burgundy-800 mb-1" style={{ fontFamily: 'var(--font-playfair)' }}>About Page</h1>
        <p className="text-sm text-burgundy-700/60 mb-6">Edit the About page content.</p>

        <form onSubmit={saveContent} className="space-y-5">
          {[
            { key: 'hero_title',    label: 'Hero Title',      rich: false },
            { key: 'history_title', label: 'History Heading', rich: false },
            { key: 'history_body',  label: 'History Body',    rich: true  },
            { key: 'mission_title', label: 'Mission Heading', rich: false },
            { key: 'mission_body',  label: 'Mission Body',    rich: true  },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">{f.label}</label>
              {f.rich ? (
                <RichTextEditor value={content[f.key] ?? ''} onChange={v => setC(f.key, v)} />
              ) : (
                <input
                  type="text"
                  value={content[f.key] ?? ''}
                  onChange={e => setC(f.key, e.target.value)}
                  className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700"
                />
              )}
            </div>
          ))}

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={saving}
              className="bg-burgundy-700 hover:bg-burgundy-800 disabled:opacity-50 text-white px-6 py-2.5 text-sm tracking-widest uppercase rounded-sm"
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
            {saved && <span className="text-sm text-green-700">✓ Saved</span>}
          </div>
        </form>
      </section>

      <hr className="border-ivory-300" />

      {/* Board Members */}
      <section>
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="text-xl font-semibold text-burgundy-800" style={{ fontFamily: 'var(--font-playfair)' }}>Board of Directors</h2>
          <button onClick={startNew} className="bg-burgundy-700 hover:bg-burgundy-800 text-white px-4 py-2 text-sm tracking-widest uppercase rounded-sm">
            + Add Member
          </button>
        </div>

        {/* Edit / Add form — appears above list, same as Events */}
        {editingId !== null && (
          <div className="mb-6 bg-ivory-100 border border-ivory-300 rounded-sm p-6 space-y-4">
            <h3 className="text-lg font-semibold text-burgundy-800" style={{ fontFamily: 'var(--font-playfair)' }}>
              {editingId === 'new' ? 'New Member' : 'Edit Member'}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Name</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
              </div>
              <div>
                <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Role / Title</label>
                <input value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                  className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
              </div>
            </div>
            <div>
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">Photo</label>
              <div className="flex items-center gap-4">
                {photoPreview ? (
                  <Image src={photoPreview} alt="Preview" width={64} height={64}
                    className="w-16 h-16 object-cover rounded-full border border-ivory-300" unoptimized />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-ivory-200 border border-ivory-300 flex items-center justify-center text-burgundy-700/30 text-xl select-none">
                    ☺
                  </div>
                )}
                <div>
                  <input ref={photoRef} type="file" accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoChange}
                    className="block text-sm text-burgundy-900 file:mr-3 file:py-1.5 file:px-3 file:rounded-sm file:border-0 file:text-xs file:tracking-widest file:uppercase file:bg-burgundy-700 file:text-ivory-100 hover:file:bg-burgundy-800 file:cursor-pointer" />
                  <p className="text-xs text-burgundy-700/40 mt-1">PNG, JPG, or WebP</p>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">Bio</label>
              <RichTextEditor value={form.bio} onChange={v => setForm(f => ({ ...f, bio: v }))} placeholder="Member biography…" />
            </div>
            <div>
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Sort Order</label>
              <input type="number" value={form.sort_order} onChange={e => setForm(f => ({ ...f, sort_order: +e.target.value }))}
                className="w-24 border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveMember} className="bg-burgundy-700 text-white px-5 py-2 text-sm rounded-sm hover:bg-burgundy-800">Save</button>
              <button onClick={() => setEditingId(null)} className="text-sm text-burgundy-700 hover:underline">Cancel</button>
            </div>
          </div>
        )}

        <div className="divide-y divide-ivory-200">
          {board.map(m => (
            <div key={m.id} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                {m.photo ? (
                  <Image src={m.photo} alt={m.name} width={36} height={36}
                    className="w-9 h-9 rounded-full object-cover border border-ivory-300 flex-shrink-0" unoptimized />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-ivory-200 border border-ivory-300 flex-shrink-0" />
                )}
                <div>
                  <p className="text-sm font-medium text-burgundy-800">{m.name}</p>
                  <p className="text-xs text-burgundy-600/60">{m.role}</p>
                </div>
              </div>
              <div className="flex gap-3 flex-shrink-0 ml-4">
                <button onClick={() => startEdit(m)} className="text-xs text-burgundy-700 hover:underline">Edit</button>
                <button onClick={() => deleteMember(m.id)} className="text-xs text-red-600 hover:underline">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
