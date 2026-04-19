'use client'

import { useState, useEffect } from 'react'
import RichTextEditor from '@/components/admin/RichTextEditor'

interface FAQ { id: number; question: string; answer: string; sort_order: number }

export default function AdminFaqsPage() {
  const [faqs, setFaqs]           = useState<FAQ[]>([])
  const [editingId, setEditingId] = useState<number | 'new' | null>(null)
  const [form, setForm]           = useState({ question: '', answer: '', sort_order: 0 })

  useEffect(() => { fetchFaqs() }, [])

  function fetchFaqs() {
    fetch('/api/faqs').then(r => r.json()).then(setFaqs)
  }

  function startNew() { setForm({ question: '', answer: '', sort_order: faqs.length + 1 }); setEditingId('new') }
  function startEdit(faq: FAQ) { setForm({ question: faq.question, answer: faq.answer ?? '', sort_order: faq.sort_order }); setEditingId(faq.id) }

  async function saveFaq() {
    if (editingId === 'new') {
      await fetch('/api/faqs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    } else {
      await fetch(`/api/faqs/${editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    }
    setEditingId(null)
    fetchFaqs()
  }

  async function deleteFaq(id: number) {
    if (!confirm('Delete this FAQ?')) return
    await fetch(`/api/faqs/${id}`, { method: 'DELETE' })
    fetchFaqs()
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl">
      <div className="flex items-baseline justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-burgundy-800" style={{ fontFamily: 'var(--font-playfair)' }}>FAQs</h1>
          <p className="text-sm text-burgundy-700/60 mt-0.5">Add, edit, and reorder FAQ entries. Lower sort order = shown first.</p>
        </div>
        <button onClick={startNew} className="bg-burgundy-700 hover:bg-burgundy-800 text-white px-4 py-2 text-sm tracking-widest uppercase rounded-sm">
          + Add FAQ
        </button>
      </div>

      {/* Edit/New form */}
      {editingId !== null && (
        <div className="mb-8 bg-ivory-100 border border-ivory-300 rounded-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-burgundy-800" style={{ fontFamily: 'var(--font-playfair)' }}>
            {editingId === 'new' ? 'New FAQ' : 'Edit FAQ'}
          </h2>
          <div>
            <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Question</label>
            <input value={form.question} onChange={e => setForm(f => ({ ...f, question: e.target.value }))}
              className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
          </div>
          <div>
            <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">Answer</label>
            <RichTextEditor value={form.answer} onChange={v => setForm(f => ({ ...f, answer: v }))} placeholder="Answer…" />
          </div>
          <div>
            <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Sort Order</label>
            <input type="number" value={form.sort_order} onChange={e => setForm(f => ({ ...f, sort_order: +e.target.value }))}
              className="w-24 border border-ivory-300 rounded-sm px-3 py-2 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
          </div>
          <div className="flex gap-3">
            <button onClick={saveFaq} className="bg-burgundy-700 text-white px-5 py-2 text-sm rounded-sm hover:bg-burgundy-800">Save</button>
            <button onClick={() => setEditingId(null)} className="text-sm text-burgundy-700 hover:underline">Cancel</button>
          </div>
        </div>
      )}

      {/* FAQ list */}
      <div className="divide-y divide-ivory-200">
        {faqs.length === 0 && <p className="text-sm text-burgundy-700/50 italic py-4">No FAQs yet.</p>}
        {faqs.map(faq => (
          <div key={faq.id} className="flex items-start justify-between py-4">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-burgundy-800">{faq.question}</p>
              <p className="text-xs text-burgundy-600/50 mt-0.5">Sort: {faq.sort_order}</p>
            </div>
            <div className="flex gap-3 flex-shrink-0 ml-4 mt-0.5">
              <button onClick={() => startEdit(faq)} className="text-xs text-burgundy-700 hover:underline">Edit</button>
              <button onClick={() => deleteFaq(faq.id)} className="text-xs text-red-600 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
