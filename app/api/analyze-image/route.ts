import { NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { askGroq, parseAiJson } from '@/lib/ai'

const VALID_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const LEN_MAP: Record<string, string> = {
  short: 'one short sentence under 15 words',
  medium: 'one to two natural sentences',
  detailed: 'three to four detailed descriptive sentences',
}

const err = (message: string, status: number) => NextResponse.json({ error: message }, { status })

export async function POST(req: Request) {
  // 1. Authentication Check
  const user = await getUser()
  if (!user) {
    return err('Please log in again.', 401)
  }

  // 2. Check API Key
  if (!process.env.GROQ_API_KEY) {
    return err('Groq API key is not configured on the server. Set GROQ_API_KEY in .env.local.', 500)
  }

  // 3. Parse FormData & Validate File
  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return err('Invalid form data request.', 400)
  }

  const file = form.get('image')
  if (!(file instanceof File)) {
    return err('No image file provided in request.', 400)
  }

  if (!VALID_TYPES.includes(file.type)) {
    return err('Unsupported image format. Please upload a JPG, PNG, or WEBP image.', 400)
  }

  if (file.size > 15 * 1024 * 1024) {
    return err('Image file size is too large (max 15 MB).', 400)
  }

  // 4. Extract parameters
  const length = String(form.get('length') || 'medium')
  const style = String(form.get('style') || 'natural')
  const language = String(form.get('language') || '')

  // 5. Convert file to Base64 data URL for Groq Vision API
  const buffer = Buffer.from(await file.arrayBuffer())
  const dataUrl = `data:${file.type};base64,${buffer.toString('base64')}`

  // 6. Build prompt for Groq Vision AI
  const prompt = `Analyze this image thoroughly. Reply with ONLY a JSON object (no markdown quotes, no extra text) with these fields:
{
  "caption": "Primary caption describing the image based on length and style",
  "altText": "Concise accessibility alt text under 125 characters for screen readers",
  "socialCaption": "Social-media-ready caption with up to 3 relevant hashtags",
  "tags": ["5-8 lowercase keyword tags"],
  "objects": ["main visible objects"],
  "scene": "short phrase describing overall setting or context",
  "colors": ["3-5 dominant color hex codes e.g. #3b82f6"],
  "peoplePresent": boolean indicating if people are in the image
}

Requirements:
- Caption length: ${LEN_MAP[length] || LEN_MAP.medium}
- Caption style: ${style}
${language ? `- Output text fields in language: ${language}` : ''}
- Describe generic people without inventing real names.`

  // 7. Call Groq API
  try {
    const rawContent = await askGroq(
      [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: dataUrl } },
          ],
        },
      ],
      { jsonMode: true }
    )

    const p = parseAiJson<Record<string, unknown>>(rawContent)

    const caption = String(p.caption || p.description || '').trim()
    if (!caption) {
      return err('The AI returned an empty caption response. Please try again.', 502)
    }

    const altText = String(p.altText || p.alt_text || caption).trim()
    const socialCaption = String(p.socialCaption || p.social_caption || caption).trim()
    const scene = String(p.scene || '').trim()
    const tags = Array.isArray(p.tags) ? p.tags.map(String) : []
    const objects = Array.isArray(p.objects) ? p.objects.map(String) : []
    const colors = Array.isArray(p.colors) ? p.colors.map(String) : []
    const peoplePresent = Boolean(p.peoplePresent ?? p.has_people)

    return NextResponse.json({
      caption,
      altText,
      alt_text: altText,
      socialCaption,
      social_caption: socialCaption,
      tags,
      objects,
      scene,
      colors,
      peoplePresent,
      has_people: peoplePresent,
    })
  } catch (e) {
    const msg = e instanceof Error && !(e instanceof SyntaxError) ? e.message : 'Could not process AI vision response. Please try again.'
    return err(msg, 502)
  }
}
