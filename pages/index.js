import { useState, useRef, useEffect } from "react";

export default function Home() {
  const [tone, setTone] = useState("Motivational");
  const [quote, setQuote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [copied, setCopied] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const quoteRef = useRef(null);

  // tones for badges
  const tones = ["Motivational", "Funny", "Inspirational"];

  async function generateQuote() {
    setLoading(true);
    setQuote("");
    setError(null);
    setCopied(false);

    try {
      const res = await fetch("/api/generateQuote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to conjure a quote right now.");
      } else {
        const q = data.quote.trim();
        setQuote(q);
        setHistory((h) => [{ quote: q, tone, ts: Date.now() }, ...h].slice(0, 8));
        // tiny highlight animation
        setHighlight(true);
        setTimeout(() => setHighlight(false), 700);
        // scroll to quote area for UX
        setTimeout(() => {
          if (quoteRef.current) {
            quoteRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, 80);
      }
    } catch (err) {
      setError("Network error — check your connection.");
    } finally {
      setLoading(false);
    }
  }

  async function copyQuote(text = quote) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      setError("Copy failed — your browser may block clipboard access.");
    }
  }

  async function shareQuote() {
    if (!quote) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: "AI Quote", text: quote });
      } catch {
        // user cancelled or not available
      }
    } else {
      // fallback to copy
      copyQuote();
    }
  }

  // helper to format timestamp
  function timeAgo(ts) {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-sky-50 via-white to-rose-50">
      {/* decorative blobs */}
      <div
        aria-hidden
        className="absolute -left-40 -top-40 w-96 h-96 rounded-full bg-gradient-to-br from-indigo-200 to-indigo-400 opacity-30 blur-3xl animate-blob"
      />
      <div
        aria-hidden
        className="absolute -right-36 -bottom-36 w-80 h-80 rounded-full bg-gradient-to-br from-pink-200 to-amber-300 opacity-25 blur-3xl animate-blob animation-delay-2000"
      />

      <main className="relative z-10 flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left - Controls */}
          <section className="bg-white/80 backdrop-blur rounded-3xl p-8 shadow-xl border border-gray-100">
            <header className="flex items-start gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-fuchsia-500 text-white shadow-lg">
                {/* stylized spark icon */}
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M12 2v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M5 7l2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M19 7l-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M17 22l-2.5-2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>

              <div>
                <h1 className="text-3xl font-extrabold leading-tight">Muse &mdash; AI Quote Studio</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Generate crisp 1–2 sentence lines for social posts, presentations, or daily motivation.
                </p>
              </div>
            </header>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-600">Choose a mood</label>
              <div className="mt-3 flex gap-3">
                {tones.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTone(t)}
                    className={`px-3 py-2 rounded-full text-sm font-medium transition-shadow shadow-sm
                      ${tone === t ? "bg-gradient-to-r from-indigo-600 to-pink-500 text-white shadow-lg" : "bg-white border"}
                    `}
                    aria-pressed={tone === t}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-3">
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border focus:ring-2 focus:ring-indigo-200"
                  aria-label="Tone selector"
                >
                  <option>Motivational</option>
                  <option>Funny</option>
                  <option>Inspirational</option>
                </select>

                <button
                  onClick={generateQuote}
                  disabled={loading}
                  className="inline-flex items-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-md disabled:opacity-60"
                  aria-busy={loading}
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Summoning…
                    </>
                  ) : (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path d="M12 2v20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                        <path d="M5 9.5h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      Inspire
                    </>
                  )}
                </button>
              </div>

              <p className="mt-4 text-sm text-gray-500">
                Tip: Try different moods — the tone influences wording, humor, and brevity.
              </p>
            </div>

            {/* quick actions */}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setQuote("Small steps every day beat huge plans that never start.");
                  setHistory((h) => [{ quote: "Small steps every day beat huge plans that never start.", tone: "Motivational", ts: Date.now() }, ...h].slice(0, 8));
                }}
                className="text-sm px-3 py-2 rounded-lg border hover:shadow"
              >
                Try sample quote
              </button>

              <button
                onClick={() => {
                  setQuote("");
                  setError(null);
                  setHistory([]);
                }}
                className="text-sm px-3 py-2 rounded-lg border hover:shadow"
              >
                Clear history
              </button>

              <button
                onClick={() => alert("Pro tip: Use the copy button to paste into Slack, Twitter or docs.")}
                className="text-sm px-3 py-2 rounded-lg border hover:shadow"
              >
                Help
              </button>
            </div>

            {/* small footer */}
            <div className="mt-6 text-xs text-gray-400">
              <strong>Muse</strong> uses your OpenAI key on the server to craft short, shareable lines.
            </div>
          </section>

          {/* Right - Quote display & history */}
          <section className="flex flex-col gap-6">
            <div
              ref={quoteRef}
              className={`relative rounded-2xl p-6 shadow-lg border ${highlight ? "ring-2 ring-emerald-300 scale-101 animate-quickpop" : "bg-white" } transition-all`}
              style={{ minHeight: 220 }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">Your freshly minted line</h2>
                  <p className="text-sm text-gray-500 mt-1">Short. Sharable. Polished.</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyQuote()}
                    disabled={!quote}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-md border hover:shadow-sm text-sm"
                    title="Copy quote"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.3"/>
                      <rect x="4" y="4" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.3"/>
                    </svg>
                    Copy
                  </button>

                  <button
                    onClick={shareQuote}
                    disabled={!quote}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-amber-50 border text-sm"
                    title="Share"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M4 12v7a1 1 0 0 0 1 1h14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                      <path d="M16 6l-4-4-4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                      <path d="M12 2v14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                    </svg>
                    Share
                  </button>
                </div>
              </div>

              <div className="mt-6">
                {error && (
                  <div className="rounded-md bg-red-50 text-red-700 p-3 text-sm">{error}</div>
                )}

                {!error && !quote && !loading && (
                  <div className="h-full flex items-center justify-center text-gray-400 border-2 border-dashed rounded-lg p-6">
                    <div>
                      <p className="mb-2">No quote yet — click <strong>Inspire</strong> to create one.</p>
                      <div className="text-xs text-gray-400">You can copy or share generated lines instantly.</div>
                    </div>
                  </div>
                )}

                {quote && (
                  <div className="mt-2 animate-fade-in">
                    <blockquote className="text-2xl md:text-3xl font-medium leading-tight text-gray-800">
                      “{quote}”
                    </blockquote>
                    <div className="mt-4 flex items-center justify-between gap-4">
                      <div className="text-sm text-gray-500">— Muse · {tone}</div>
                      <div className="flex items-center gap-3">
                        <div className={`text-sm px-2 py-1 rounded-md ${copied ? "bg-emerald-50 text-emerald-700" : "text-gray-500"}`}>
                          {copied ? "Copied!" : "Ready to use"}
                        </div>
                        <button
                          onClick={() => copyQuote()}
                          className="px-3 py-2 rounded-md bg-indigo-600 text-white text-sm"
                        >
                          Copy line
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {loading && (
                  <div className="mt-4 flex items-center gap-3">
                    <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                    <div className="text-sm text-gray-500">Crafting your line…</div>
                  </div>
                )}
              </div>
            </div>

            {/* History */}
            <div className="bg-white/90 rounded-2xl p-4 shadow-sm border">
              <h3 className="text-lg font-semibold mb-2">Recent creations</h3>
              {history.length === 0 && (
                <div className="text-sm text-gray-400">No recent lines — generate a few to see them here.</div>
              )}

              {history.length > 0 && (
                <ul className="flex flex-col gap-3 mt-2">
                  {history.map((h, idx) => (
                    <li key={h.ts} className="flex items-start justify-between gap-3 p-3 rounded-lg hover:bg-gray-50">
                      <div>
                        <div className="text-sm text-gray-700">{h.quote}</div>
                        <div className="text-xs text-gray-400 mt-1">{h.tone} · {timeAgo(h.ts)} ago</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setQuote(h.quote);
                            setTone(h.tone);
                            setHighlight(true);
                            setTimeout(() => setHighlight(false), 700);
                          }}
                          className="px-2 py-1 rounded-md border text-sm"
                          title="Load into editor"
                        >
                          Load
                        </button>
                        <button
                          onClick={() => copyQuote(h.quote)}
                          className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 text-sm"
                          title="Copy this history item"
                        >
                          Copy
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="text-xs text-gray-400 text-center mt-2">
              Made with ❤️ — remember to keep your <code>.env.local</code> with <code>OPENAI_API_KEY</code> configured.
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
