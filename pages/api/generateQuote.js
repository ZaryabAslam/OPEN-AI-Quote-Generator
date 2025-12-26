export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  try {
    const { tone } = req.body || {}
    if (!tone) return res.status(400).json({ error: 'Tone is required' })

    const OPENAI_API_KEY = process.env.OPENAI_API_KEY
    if (!OPENAI_API_KEY) {
      console.error('OpenAI key not configured')
      return res.status(500).json({ error: 'OpenAI API key not configured on server' })
    }

    const system = "You are a helpful assistant that writes short quotes."
    const user = `Write a short ${tone.toLowerCase()} quote in 1-2 sentences. Keep it concise and suitable for a single line or two.`

    const payload = {
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      max_tokens: 60,
      temperature: 0.8
    }

    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify(payload)
    })

    const data = await resp.json()
    const quote = data?.choices?.[0]?.message?.content?.trim()

    if (!quote) {
      console.error('OpenAI response:', data)
      return res.status(500).json({ error: 'No quote returned from OpenAI' })
    }

    return res.status(200).json({ quote })
  } catch (err) {
    console.error('API error:', err)
    return res.status(500).json({ error: 'Server error while generating quote' })
  }
}
