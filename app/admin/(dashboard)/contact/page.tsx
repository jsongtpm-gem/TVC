'use client'

import { useState, useEffect } from 'react'

const FIELDS = [
  { key: 'hero_title', label: 'Page Title',   type: 'text'     },
  { key: 'intro',      label: 'Introduction', type: 'textarea' },
  { key: 'address',    label: 'Address',      type: 'textarea' },
  { key: 'phone',      label: 'Phone',        type: 'text'     },
  { key: 'email',      label: 'Email',        type: 'text'     },
]

export default function AdminContactPage() {
  const [values, setValues] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved]   = useState(false)

  useEffect(() => {
    fetch('/api/content?page=contact').then(r => r.json()).then(setValues)
  }, [])

  function set(key: string, value: string) {
    setValues(v => ({ ...v, [key]: value }))
    setSaved(false)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await Promise.all(
      FIELDS.map(f => fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: 'contact', section: f.key, value: values[f.key] ?? '' }),
      }))
    )
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="p-4 md:p-8 max-w-lg">
      <h1 className="text-2xl font-semibold text-burgundy-800 mb-1" style={{ fontFamily: 'var(--font-playfair)' }}>Contact Page</h1>
      <p className="text-sm text-burgundy-700/60 mb-8">Edit the club's contact information.</p>

      <form onSubmit={handleSave} className="space-y-5">
        {FIELDS.map(f => (
          <div key={f.key}>
            <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">{f.label}</label>
            {f.type === 'textarea' ? (
              <textarea rows={3} value={values[f.key] ?? ''} onChange={e => set(f.key, e.target.value)}
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700 resize-none" />
            ) : (
              <input type="text" value={values[f.key] ?? ''} onChange={e => set(f.key, e.target.value)}
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700" />
            )}
          </div>
        ))}

        <div className="flex items-center gap-4 pt-2">
          <button type="submit" disabled={saving}
            className="bg-burgundy-700 hover:bg-burgundy-800 disabled:opacity-50 text-white px-6 py-2.5 text-sm tracking-widest uppercase rounded-sm">
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
          {saved && <span className="text-sm text-green-700">✓ Saved</span>}
        </div>
      </form>
    </div>
  )
}
