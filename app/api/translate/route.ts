import { NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { askGroq, parseAiJson } from '@/lib/ai'
import { LANGUAGES } from '@/lib/types'

export async function POST(req: Request) {
  const user = await getUser()
  if (!user) {
    return NextResponse.json({ error: 'Please log in again.' }, { status: 401 })
  }

  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json({ error: 'Groq API key is not configured on the server. Set GROQ_API_KEY in .env.local.' }, { status: 500 })
  }

  const { text, language } = await req.json().catch(() => ({}))
  if (typeof text !== 'string' || !text.trim() || text.length > 5000 || !LANGUAGES.includes(language)) {
    return NextResponse.json({ error: 'Invalid translation request.' }, { status: 400 })
  }

  try {
    const prompt = `Translate the following text into ${language}. Return ONLY JSON with key "translation": {"translation": "..."}\n\nText:\n${text}`
    const raw = await askGroq([{ role: 'user', content: prompt }], { jsonMode: true })
    const parsed = parseAiJson<{ translation?: string }>(raw)
    const translation = String(parsed.translation || '').trim()
    if (!translation) throw new Error('Translation returned empty result.')
    return NextResponse.json({ translation })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Translation failed.' }, { status: 502 })
  }
}
