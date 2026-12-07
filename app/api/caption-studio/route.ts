import { NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { askGroq, parseAiJson } from '@/lib/ai'
import type { CaptionType, CaptionTone } from '@/lib/types'

const VALID_TYPES: CaptionType[] = ['altText', 'socialCaption', 'shortDescription', 'detailedDescription']
const VALID_TONES: CaptionTone[] = ['natural', 'creative', 'professional', 'friendly', 'storytelling']

const TYPE_DESCRIPTIONS: Record<CaptionType, string> = {
  altText: 'a concise, accessibility-focused text under 125 characters specifically designed for screen readers',
  socialCaption: 'an engaging caption suitable for social media with 2-3 relevant hashtags',
  shortDescription: 'exactly one clear, concise sentence describing the primary subject and action of the image',
  detailedDescription: 'a rich, comprehensive multi-sentence description covering main visual elements, colors, lighting, objects, and setting',
}

const TONE_DESCRIPTIONS: Record<CaptionTone, string> = {
  natural: 'natural, clear, objective, and realistic',
  creative: 'imaginative, expressive, evocative, and artistic',
  professional: 'polished, formal, articulate, and business-ready',
  friendly: 'warm, approachable, conversational, and cheerful',
  storytelling: 'narrative-driven, captivating, immersion-focused, and engaging',
}

const err = (message: string, status: number) => NextResponse.json({ error: message }, { status })

export async function POST(req: Request) {
  // 1. Auth check
  const user = await getUser()
  if (!user) {
    return err('Please log in to use Caption Studio.', 401)
  }

  // 2. Groq key check
  if (!process.env.GROQ_API_KEY) {
    return err('Groq API key is not configured on the server.', 500)
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return err('Invalid JSON request body.', 400)
  }

  const type = String(body.type || 'socialCaption') as CaptionType
  const tone = String(body.tone || 'natural') as CaptionTone
  const imageDataUrl = typeof body.imageDataUrl === 'string' ? body.imageDataUrl : ''
  const insights = typeof body.insights === 'object' && body.insights ? (body.insights as Record<string, unknown>) : null

  if (!VALID_TYPES.includes(type)) {
    return err(`Invalid caption type. Allowed values: ${VALID_TYPES.join(', ')}`, 400)
  }

  if (!VALID_TONES.includes(tone)) {
    return err(`Invalid caption tone. Allowed values: ${VALID_TONES.join(', ')}`, 400)
  }

  // Build system/user prompt combining image insights or visual dataUrl
  let contextText = ''
  if (insights) {
    contextText = `Known Image Information:
- Main Caption: ${insights.caption || 'N/A'}
- Scene: ${insights.scene || 'N/A'}
- Objects detected: ${Array.isArray(insights.objects) ? insights.objects.join(', ') : 'N/A'}
- Color scheme: ${Array.isArray(insights.colors) ? insights.colors.join(', ') : 'N/A'}
- Key tags: ${Array.isArray(insights.tags) ? insights.tags.join(', ') : 'N/A'}
- People present: ${insights.has_people || insights.peoplePresent ? 'Yes' : 'No'}
`
  }

  const prompt = `You are an expert caption writer for Pictelle.
Your task is to generate a caption for the given image.

Requested Caption Specifications:
- Caption Type: ${type} (${TYPE_DESCRIPTIONS[type]})
- Caption Tone: ${tone} (${TONE_DESCRIPTIONS[tone]})

${contextText}

Guidelines:
- Keep factual information strictly accurate based on the visual evidence.
- The tone should influence the style, phrasing, and feeling without inventing false visual facts.
- Reply ONLY with a valid JSON object matching this exact schema:
{
  "type": "${type}",
  "tone": "${tone}",
  "content": "The generated caption text here..."
}
Do NOT include markdown formatting or extra commentary.`

  try {
    const messageContent: Array<{ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } }> = [
      { type: 'text', text: prompt },
    ]

    if (imageDataUrl && imageDataUrl.startsWith('data:image/')) {
      messageContent.push({ type: 'image_url', image_url: { url: imageDataUrl } })
    }

    const raw = await askGroq(
      [
        {
          role: 'user',
          content: messageContent,
        },
      ],
      { jsonMode: true }
    )

    const parsed = parseAiJson<Record<string, unknown>>(raw)

    const content = String(parsed.content || parsed.caption || '').trim()
    if (!content) {
      return err('Groq generated an empty caption. Please retry.', 502)
    }

    return NextResponse.json({
      type,
      tone,
      content,
    })
  } catch (e) {
    const msg = e instanceof Error && !(e instanceof SyntaxError) ? e.message : 'Failed to generate caption with Groq.'
    return err(msg, 502)
  }
}
