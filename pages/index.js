import { useState } from 'react'

export default function Home() {
  const [tone, setTone] = useState('Motivational')
  const [quote, setQuote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function generateQuote() {
    setLoading(true)
    setQuote('')
    setError(null)
    try {
      const res = await fetch('/api/generateQuote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tone }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to generate quote')
      } else {
        setQuote(data.quote)
      }
    } catch (err) {
      setError('Network error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-gray-100">
        <h1 className="text-4xl font-extrabold text-center mb-4">AI Quote Generator</h1>
        <p className="text-center text-sm text-gray-500 mb-6">Generate a short 1–2 sentence quote powered by OpenAI</p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <label htmlFor="tone" className="font-medium">Tone</label>
            <select
              id="tone"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="px-3 py-2 border rounded-lg"
            >
              <option>Motivational</option>
              <option>Funny</option>
              <option>Inspirational</option>
            </select>
          </div>

          <div className="flex-1 flex justify-center sm:justify-end">
            <button
              onClick={generateQuote}
              disabled={loading}
              className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm disabled:opacity-60"
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              {loading ? 'Generating...' : 'Generate Quote'}
            </button>
          </div>
        </div>

        <div className="mt-6">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 rounded-md">{error}</div>
          )}

          {!error && !quote && !loading && (
            <div className="p-6 text-center text-gray-400 border-2 border-dashed rounded-lg">
              Your generated quote will appear here.
            </div>
          )}

          {quote && (
            <textarea
              readOnly
              value={quote}
              rows={4}
              className="w-full mt-2 p-4 rounded-lg border focus:outline-none text-lg"
            />
          )}
        </div>

        <footer className="mt-6 text-xs text-gray-400 text-center">
          Tip: If you get an error about the OpenAI key, create <code>.env.local</code> with <code>OPENAI_API_KEY</code>.
        </footer>
      </div>
    </div>
  )
}
