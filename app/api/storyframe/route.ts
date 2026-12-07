import { NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { askGroq, parseAiJson } from '@/lib/ai'
import type { StoryLength, StoryTone } from '@/lib/types'

const VALID_LENGTHS: StoryLength[] = ['short', 'medium', 'long']
const VALID_TONES: StoryTone[] = ['warm', 'creative', 'adventurous', 'emotional', 'whimsical']

const LENGTH_DESCRIPTIONS: Record<StoryLength, string> = {
  short: '1-2 vivid, focused paragraphs',
  medium: '3-4 well-developed paragraphs',
  long: '5 or more rich, immersive, and detailed narrative paragraphs',
}

const TONE_DESCRIPTIONS: Record<StoryTone, string> = {
  warm: 'heartwarming, comforting, tender, and uplifting',
  creative: 'imaginative, artistic, evocative, and inventive',
  adventurous: 'exciting, bold, spirited, and action-filled',
  emotional: 'deeply moving, reflective, poignant, and expressive',
  whimsical: 'playful, magical, delightful, and lighthearted',
}

const err = (message: string, status: number) => NextResponse.json({ error: message }, { status })

export async function POST(req: Request) {
  // 1. Auth check
  const user = await getUser()
  if (!user) {
    return err('Please log in to use StoryFrame.', 401)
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

  const length = String(body.length || 'medium') as StoryLength
  const tone = String(body.tone || 'creative') as StoryTone
  const imageDataUrl = typeof body.imageDataUrl === 'string' ? body.imageDataUrl : ''
  const insights = typeof body.insights === 'object' && body.insights ? (body.insights as Record<string, unknown>) : null

  if (!VALID_LENGTHS.includes(length)) {
    return err(`Invalid story length. Allowed values: ${VALID_LENGTHS.join(', ')}`, 400)
  }

  if (!VALID_TONES.includes(tone)) {
    return err(`Invalid story tone. Allowed values: ${VALID_TONES.join(', ')}`, 400)
  }

  let contextText = ''
  if (insights) {
    contextText = `Detected Visual Elements:
- Primary Scene & Context: ${insights.scene || insights.caption || 'N/A'}
- Primary Objects: ${Array.isArray(insights.objects) ? insights.objects.join(', ') : 'N/A'}
- Color Palette: ${Array.isArray(insights.colors) ? insights.colors.join(', ') : 'N/A'}
- Key Tags: ${Array.isArray(insights.tags) ? insights.tags.join(', ') : 'N/A'}
- People Present: ${insights.has_people || insights.peoplePresent ? 'Yes' : 'No'}
`
  }

  const prompt = `You are a master creative writer creating a story inspired by an image for StoryFrame.

Target Story Specifications:
- Story Length: ${length} (${LENGTH_DESCRIPTIONS[length]})
- Story Tone: ${tone} (${TONE_DESCRIPTIONS[tone]})

${contextText}

CRITICAL RULES:
1. Base the story directly on the visual elements, atmosphere, lighting, objects, and setting detected in the image.
2. DO NOT invent specific real-world facts about people, specific named real locations, real identities, or historical events that cannot reasonably be determined from the image.
3. When details are uncertain or unknown, keep the story imaginative and evocative without presenting assumptions as factual statements about real people or places.
4. Format paragraphs cleanly separated by double line breaks (\\n\\n).

Reply ONLY with a valid JSON object matching this exact schema:
{
  "length": "${length}",
  "tone": "${tone}",
  "story": "The generated story text here..."
}
Do NOT include markdown wrapping or extraneous conversational output.`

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

    const story = String(parsed.story || parsed.content || '').trim()
    if (!story) {
      return err('Groq generated an empty story. Please try again.', 502)
    }

    return NextResponse.json({
      length,
      tone,
      story,
    })
  } catch (e) {
    const msg = e instanceof Error && !(e instanceof SyntaxError) ? e.message : 'Failed to generate story with Groq.'
    return err(msg, 502)
  }
}
