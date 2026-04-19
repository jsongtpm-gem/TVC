'use client'

import { useState, useEffect } from 'react'
import RichTextEditor from '@/components/admin/RichTextEditor'

const FIELDS = [
  { key: 'hero_title',    label: 'Hero Title',         type: 'text' },
  { key: 'hero_subtitle', label: 'Hero Subtitle',      type: 'text' },
  { key: 'about_blurb',   label: 'About Blurb',        type: 'textarea' },
  { key: 'cta_text',      label: 'Join CTA Button Text', type: 'text' },
  { key: 'cta_subtext',   label: 'Join CTA Subtext',   type: 'textarea' },
]

export default function AdminHomePage() {
  const [values, setValues] = useState<Record<string, string>>({})
  const [saved, setSaved]   = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/content?page=home').then(r => r.json()).then(setValues)
  }, [])

  function set(key: string, value: string) {
    setValues(v => ({ ...v, [key]: value }))
    setSaved(false)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await Promise.all(
      FIELDS.map(f =>
        fetch('/api/content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ page: 'home', section: f.key, value: values[f.key] ?? '' }),
        })
      )
    )
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl">
      <h1 className="text-2xl font-semibold text-burgundy-800 mb-1" style={{ fontFamily: 'var(--font-playfair)' }}>
        Home Page
      </h1>
      <p className="text-sm text-burgundy-700/60 mb-8">Edit the content displayed on the home page.</p>

      <form onSubmit={handleSave} className="space-y-6">
        {FIELDS.map(f => (
          <div key={f.key}>
            <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">{f.label}</label>
            {f.type === 'textarea' ? (
              <textarea
                rows={3}
                value={values[f.key] ?? ''}
                onChange={e => set(f.key, e.target.value)}
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700 resize-none"
              />
            ) : (
              <input
                type="text"
                value={values[f.key] ?? ''}
                onChange={e => set(f.key, e.target.value)}
                className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-burgundy-700"
              />
            )}
          </div>
        ))}

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-burgundy-700 hover:bg-burgundy-800 disabled:opacity-50 text-white px-6 py-2.5 text-sm tracking-widest uppercase rounded-sm transition-colors"
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
          {saved && <span className="text-sm text-green-700">✓ Saved</span>}
        </div>
      </form>
    </div>
  )
}
