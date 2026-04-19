'use client'

import { useState, useEffect } from 'react'
import RichTextEditor from '@/components/admin/RichTextEditor'

interface Event { id: number; title: string; date: string; time: string; location: string; description: string; is_upcoming: number }

const blank = (): Omit<Event, 'id'> => ({ title: '', date: '', time: '', location: '', description: '', is_upcoming: 1 })

export default function AdminEventsPage() {
  const [events, setEvents]     = useState<Event[]>([])
  const [editingId, setEditingId] = useState<number | 'new' | null>(null)
  const [form, setForm]         = useState(blank())

  useEffect(() => { fetchEvents() }, [])

  function fetchEvents() {
    fetch('/api/events').then(r => r.json()).then(setEvents)
  }

  function startNew() { setForm(blank()); setEditingId('new') }
  function startEdit(ev: Event) {
    setForm({ title: ev.title, date: ev.date, time: ev.time ?? '', location: ev.location ?? '', description: ev.description ?? '', is_upcoming: ev.is_upcoming })
    setEditingId(ev.id)
  }

  async function saveEvent() {
    if (editingId === 'new') {
      await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    } else {
      await fetch(`/api/events/${editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    }
    setEditingId(null)
    fetchEvents()
  }

  async function deleteEvent(id: number) {
    if (!confirm('Delete this event?')) return
    await fetch(`/api/events/${id}`, { method: 'DELETE' })
    fetchEvents()
  }

  const upcoming = events.filter(e => e.is_upcoming)
  const past     = events.filter(e => !e.is_upcoming)

  return (
    <div className="p-4 md:p-8 max-w-3xl">
      <div className="flex items-baseline justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-burgundy-800" style={{ fontFamily: 'var(--font-playfair)' }}>Events</h1>
          <p className="text-sm text-burgundy-700/60 mt-0.5">Manage upcoming and past events.</p>
        </div>
        <button onClick={startNew} className="bg-burgundy-700 hover:bg-burgundy-800 text-white px-4 py-2 text-sm tracking-widest uppercase rounded-sm">
          + New Event
        </button>
      </div>

      {/* Edit/New Form */}
      {editingId !== null && (
        <div className="mb-8 bg-ivory-100 border border-ivory-300 rounded-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-burgundy-800" style={{ fontFamily: 'var(--font-playfair)' }}>
            {editingId === 'new' ? 'New Event' : 'Edit Event'}
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Title</label>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
            </div>
            <div>
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
            </div>
            <div>
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Time</label>
              <input value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} placeholder="e.g. 7:00 PM"
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1">Location</label>
              <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
            </div>
          </div>

          <div>
            <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">Description</label>
            <RichTextEditor value={form.description} onChange={v => setForm(f => ({ ...f, description: v }))} placeholder="Event details…" />
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-burgundy-700 cursor-pointer">
              <input type="checkbox" checked={!!form.is_upcoming} onChange={e => setForm(f => ({ ...f, is_upcoming: e.target.checked ? 1 : 0 }))} />
              Upcoming event
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={saveEvent} className="bg-burgundy-700 text-white px-5 py-2 text-sm rounded-sm hover:bg-burgundy-800">Save</button>
            <button onClick={() => setEditingId(null)} className="text-sm text-burgundy-700 hover:underline">Cancel</button>
          </div>
        </div>
      )}

      {/* Upcoming */}
      <Section title="Upcoming Events" events={upcoming} onEdit={startEdit} onDelete={deleteEvent} />
      {past.length > 0 && <Section title="Past Events" events={past} onEdit={startEdit} onDelete={deleteEvent} />}
    </div>
  )
}

function Section({ title, events, onEdit, onDelete }: {
  title: string
  events: Event[]
  onEdit: (e: Event) => void
  onDelete: (id: number) => void
}) {
  if (events.length === 0) return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold text-burgundy-800 mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>{title}</h2>
      <p className="text-sm text-burgundy-700/50 italic">None yet.</p>
    </div>
  )

  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold text-burgundy-800 mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>{title}</h2>
      <div className="divide-y divide-ivory-200">
        {events.map(ev => (
          <div key={ev.id} className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-burgundy-800">{ev.title}</p>
              <p className="text-xs text-burgundy-600/60">{ev.date}{ev.time ? ` · ${ev.time}` : ''}{ev.location ? ` · ${ev.location}` : ''}</p>
            </div>
            <div className="flex gap-3 flex-shrink-0 ml-4">
              <button onClick={() => onEdit(ev)} className="text-xs text-burgundy-700 hover:underline">Edit</button>
              <button onClick={() => onDelete(ev.id)} className="text-xs text-red-600 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
