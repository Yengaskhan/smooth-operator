'use client'

import { useState } from 'react'

const vibes = ['Funny', 'Flirty', 'Clever', 'Absurd'] as const
type Vibe = (typeof vibes)[number]

function parseLines(text: string): string[] {
  const lines: string[] = []
  const parts = text.split(/(?=\d\.\s)/)
  for (const part of parts) {
    const trimmed = part.trim()
    if (/^\d\.\s/.test(trimmed)) {
      lines.push(trimmed)
    }
  }
  return lines.length > 0 ? lines : [text]
}

function extractMessage(block: string): string {
  const lines = block.split('\n')
  const messageLine = lines[0]?.replace(/^\d\.\s*/, '').trim() ?? ''
  const cleaned = messageLine.replace(/^[""]|[""]$/g, '')
  return cleaned
}

export default function Home() {
  const [profileDescription, setProfileDescription] = useState('')
  const [vibe, setVibe] = useState<Vibe>('Funny')
  const [results, setResults] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  async function handleGenerate() {
    if (!profileDescription.trim()) return

    setLoading(true)
    setError('')
    setResults([])
    setCopiedIndex(null)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileDescription, vibe }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong')
        return
      }

      setResults(parseLines(data.lines))
    } catch {
      setError('Failed to connect. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCopy(block: string, index: number) {
    const message = extractMessage(block)
    await navigator.clipboard.writeText(message)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:py-24">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl bg-gradient-to-r from-rose-accent to-pink-400 bg-clip-text text-transparent">
          Smooth Operator
        </h1>
        <p className="mt-4 text-lg text-muted">
          AI wingman for your DMs
        </p>
      </div>

      <div className="space-y-6">
        <textarea
          value={profileDescription}
          onChange={(e) => setProfileDescription(e.target.value)}
          placeholder="Describe their profile..."
          rows={5}
          className="w-full rounded-xl border border-card-border bg-card p-4 text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-rose-accent/50 resize-none"
        />

        <div>
          <p className="text-sm text-muted mb-3">Choose your vibe</p>
          <div className="flex gap-3">
            {vibes.map((v) => (
              <button
                key={v}
                onClick={() => setVibe(v)}
                className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-all cursor-pointer ${
                  vibe === v
                    ? 'bg-rose-accent text-white shadow-lg shadow-rose-accent/25'
                    : 'bg-card border border-card-border text-muted hover:text-foreground hover:border-rose-accent/30'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !profileDescription.trim()}
          className="w-full rounded-xl bg-rose-accent py-3.5 text-sm font-semibold text-white transition-colors hover:bg-rose-accent-hover disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Cooking up lines...
            </span>
          ) : (
            'Generate Openers'
          )}
        </button>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-3 pt-4">
            <h2 className="text-sm font-medium text-muted">Your openers</h2>
            {results.map((block, i) => (
              <div
                key={i}
                className="group relative rounded-xl border border-card-border bg-card p-4"
              >
                <div className="pr-16 whitespace-pre-wrap text-sm leading-relaxed">
                  {block}
                </div>
                <button
                  onClick={() => handleCopy(block, i)}
                  className="absolute top-3 right-3 rounded-lg border border-card-border bg-background px-3 py-1.5 text-xs text-muted opacity-0 transition-all group-hover:opacity-100 hover:text-foreground hover:border-rose-accent/30 cursor-pointer"
                >
                  {copiedIndex === i ? 'Copied!' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
