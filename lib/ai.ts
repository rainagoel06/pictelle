export async function askGroq(
  messages: Array<{
    role: 'user' | 'assistant' | 'system'
    content: string | Array<{ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } }>
  }>,
  options?: { jsonMode?: boolean }
): Promise<string> {
  const key = process.env.GROQ_API_KEY
  if (!key) {
    throw new Error('Groq API key is missing. Please add GROQ_API_KEY to your .env.local file.')
  }

  const model = process.env.GROQ_MODEL || 'qwen/qwen3.8-27b'

  const body: Record<string, unknown> = {
    model,
    messages,
    temperature: 0.2,
    max_tokens: 1200,
  }

  if (options?.jsonMode) {
    body.response_format = { type: 'json_object' }
  }

  let res: Response
  try {
    res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
  } catch (err) {
    throw new Error(err instanceof Error ? `Network error contacting Groq API: ${err.message}` : 'Failed to reach Groq API.')
  }

  if (!res.ok) {
    let errMessage = `Groq API request failed (${res.status}).`
    try {
      const errJson = await res.json()
      if (errJson?.error?.message) {
        errMessage = errJson.error.message
      }
    } catch {
      // ignore JSON parse error
    }
    throw new Error(errMessage)
  }

  const json = await res.json()
  const content = json.choices?.[0]?.message?.content
  if (!content) {
    throw new Error('Groq API returned an empty response.')
  }

  return content as string
}

export function parseAiJson<T = Record<string, unknown>>(raw: string): T {
  const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, '')
  const cleaned = withoutThink.replace(/```json|```/gi, '').trim()
  return JSON.parse(cleaned) as T
}
