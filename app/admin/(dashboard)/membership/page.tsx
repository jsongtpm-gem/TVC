'use client'

import { useState, useEffect } from 'react'
import RichTextEditor from '@/components/admin/RichTextEditor'

const FIELDS = [
  { key: 'hero_title',     label: 'Hero Title',          rich: false },
  { key: 'intro',          label: 'Introduction',        rich: true  },
  { key: 'benefits_title', label: 'Benefits Heading',    rich: false },
  { key: 'benefits_body',  label: 'Benefits Content',    rich: true  },
  { key: 'tiers_title',    label: 'Tiers Heading',       rich: false },
  { key: 'tiers_body',     label: 'Tiers Content',       rich: true  },
  { key: 'how_to_join',    label: 'How to Join Content', rich: true  },
]

export default function AdminMembershipPage() {
  const [values, setValues] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved]   = useState(false)

  useEffect(() => {
    fetch('/api/content?page=membership').then(r => r.json()).then(setValues)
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
        body: JSON.stringify({ page: 'membership', section: f.key, value: values[f.key] ?? '' }),
      }))
    )
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl">
      <h1 className="text-2xl font-semibold text-burgundy-800 mb-1" style={{ fontFamily: 'var(--font-playfair)' }}>Membership Page</h1>
      <p className="text-sm text-burgundy-700/60 mb-8">Edit membership page content.</p>

      <form onSubmit={handleSave} className="space-y-6">
        {FIELDS.map(f => (
          <div key={f.key}>
            <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">{f.label}</label>
            {f.rich ? (
              <RichTextEditor value={values[f.key] ?? ''} onChange={v => set(f.key, v)} />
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
