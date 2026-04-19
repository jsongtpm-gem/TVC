'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    if (res.ok) {
      router.push('/admin')
    } else {
      setError('Invalid password. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-burgundy-900 px-4">
      <div className="bg-white rounded-sm shadow-xl w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <p className="text-3xl text-burgundy-700 mb-3">⬡</p>
          <h1
            className="text-2xl font-semibold text-burgundy-800"
            style={{ fontFamily: 'var(--font-playfair)' }}
          >
            Admin Login
          </h1>
          <p className="text-sm text-burgundy-700/60 mt-1">Toronto Vintners Club</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs tracking-widest uppercase text-burgundy-600 mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full border border-ivory-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-burgundy-700 transition-colors"
              autoFocus
              required
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-sm px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-burgundy-700 hover:bg-burgundy-800 disabled:opacity-50 text-ivory-100 py-2.5 text-sm tracking-widest uppercase transition-colors rounded-sm"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
