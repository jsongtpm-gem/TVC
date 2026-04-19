'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'

export default function AdminSettingsPage() {
  const [preview, setPreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPreview(URL.createObjectURL(file))
    setMessage(null)
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    const file = fileRef.current?.files?.[0]
    if (!file) return
    setSaving(true)
    setMessage(null)
    try {
      const fd = new FormData()
      fd.append('logo', file)
      const res = await fetch('/api/logo', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Upload failed')
      setMessage({ type: 'success', text: 'Logo updated — refresh the site to see it.' })
      // bust Next.js image cache by adding a timestamp to the src
      setPreview(`${data.path}?t=${Date.now()}`)
    } catch (err: unknown) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Upload failed' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 md:p-8 max-w-lg">
      <h1 className="text-2xl font-semibold text-burgundy-900 mb-1" style={{ fontFamily: 'var(--font-playfair)' }}>
        Settings
      </h1>
      <p className="text-sm text-burgundy-700/60 mb-8">Site-wide configuration</p>

      <section>
        <h2 className="text-lg font-semibold text-burgundy-800 mb-1" style={{ fontFamily: 'var(--font-playfair)' }}>
          Site Logo
        </h2>
        <div className="h-0.5 w-10 bg-gold-400 mb-6" />

        {/* Current logo preview */}
        <div className="mb-6 p-4 bg-white border border-ivory-300 rounded-sm">
          <p className="text-xs tracking-widest uppercase text-burgundy-600 mb-3">Current Logo</p>
          <div className="flex items-center gap-6">
            <div className="bg-white border border-ivory-200 rounded-sm p-3 inline-flex">
              <Image
                src={`/logo.png?t=${Date.now()}`}
                alt="Current logo"
                height={48}
                width={144}
                style={{ height: 48, width: 'auto', objectFit: 'contain' }}
                unoptimized
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none'
                  const parent = (e.target as HTMLImageElement).parentElement
                  if (parent && !parent.querySelector('span')) {
                    const span = document.createElement('span')
                    span.textContent = 'No logo uploaded yet'
                    span.className = 'text-sm text-burgundy-700/40 italic'
                    parent.appendChild(span)
                  }
                }}
              />
            </div>
            <div className="bg-burgundy-900 border border-burgundy-700 rounded-sm p-3 inline-flex">
              <Image
                src={`/logo.png?t=${Date.now()}`}
                alt="Current logo (dark bg)"
                height={48}
                width={144}
                style={{ height: 48, width: 'auto', objectFit: 'contain' }}
                unoptimized
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
            </div>
          </div>
        </div>

        {/* Upload form */}
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">
              Upload New Logo
            </label>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleFileChange}
              className="block w-full text-sm text-burgundy-900 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-xs file:tracking-widest file:uppercase file:bg-burgundy-700 file:text-ivory-100 hover:file:bg-burgundy-800 file:cursor-pointer cursor-pointer"
            />
            <p className="text-xs text-burgundy-700/50 mt-1.5">PNG, JPG, WebP, or SVG · Max 2 MB · Recommended: transparent background PNG</p>
          </div>

          {preview && (
            <div className="p-3 bg-ivory-50 border border-ivory-300 rounded-sm">
              <p className="text-xs tracking-widest uppercase text-burgundy-600 mb-2">Preview</p>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="bg-white border border-ivory-200 rounded-sm p-2 inline-flex">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview} alt="Logo preview" style={{ height: 48, width: 'auto', objectFit: 'contain' }} />
                </div>
                <div className="bg-burgundy-900 rounded-sm p-2 inline-flex">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview} alt="Logo preview (dark)" style={{ height: 48, width: 'auto', objectFit: 'contain' }} />
                </div>
              </div>
            </div>
          )}

          {message && (
            <p className={`text-sm px-3 py-2 rounded-sm ${
              message.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || !preview}
            className="bg-burgundy-700 hover:bg-burgundy-800 disabled:opacity-40 text-ivory-100 px-6 py-2.5 text-xs tracking-widest uppercase rounded-sm transition-colors"
          >
            {saving ? 'Uploading…' : 'Upload Logo'}
          </button>
        </form>
      </section>
    </div>
  )
}
