'use client'

import { useState } from 'react'
import type { CaptionType, CaptionTone, Insights } from '@/lib/types'
import { useToast } from './Toast'

const CAPTION_TYPES: { id: CaptionType; label: string; desc: string }[] = [
  { id: 'altText', label: 'Alt Text', desc: 'Accessibility-focused' },
  { id: 'socialCaption', label: 'Social Caption', desc: 'Engaging with hashtags' },
  { id: 'shortDescription', label: 'Short Description', desc: 'One clear sentence' },
  { id: 'detailedDescription', label: 'Detailed Description', desc: 'Rich visual breakdown' },
]

const CAPTION_TONES: { id: CaptionTone; label: string }[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'creative', label: 'Creative' },
  { id: 'professional', label: 'Professional' },
  { id: 'friendly', label: 'Friendly' },
  { id: 'storytelling', label: 'Storytelling' },
]

interface CaptionStudioProps {
  insights: Insights
  imageDataUrl?: string
}

export default function CaptionStudio({ insights, imageDataUrl }: CaptionStudioProps) {
  const toast = useToast()
  const [selectedType, setSelectedType] = useState<CaptionType>('socialCaption')
  const [selectedTone, setSelectedTone] = useState<CaptionTone>('creative')
  const [content, setContent] = useState<string>('')
  const [lastGeneratedInfo, setLastGeneratedInfo] = useState<{ type: CaptionType; tone: CaptionTone } | null>(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  const copy = async (text: string) => {
    if (!text) return
    await navigator.clipboard.writeText(text)
    toast('Caption copied to clipboard')
  }

  async function generate(typeToGen = selectedType, toneToGen = selectedTone) {
    if (loading) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/caption-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: typeToGen,
          tone: toneToGen,
          insights,
          imageDataUrl,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate caption.')
      }

      setContent(data.content || '')
      setLastGeneratedInfo({ type: data.type || typeToGen, tone: data.tone || toneToGen })
      setEditing(false)
      toast(`Generated ${typeToGen} (${toneToGen} tone)`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error generating caption with Groq.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card p-6 space-y-6">
      <div className="border-b border-putty/40 pb-3 flex flex-wrap justify-between items-center gap-2">
        <div>
          <h2 className="text-xl font-serif font-medium text-charcoal">Caption Studio</h2>
          <p className="text-xs text-charcoal/70 mt-0.5">
            Craft targeted captions and accessibility descriptions using custom styles and Groq AI vision insights.
          </p>
        </div>
      </div>

      {/* Caption Type Selector */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/70">1. Caption Type</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CAPTION_TYPES.map((t) => {
            const active = selectedType === t.id
            return (
              <button
                key={t.id}
                type="button"
                disabled={loading}
                aria-pressed={active}
                onClick={() => setSelectedType(t.id)}
                className={`p-3 text-left rounded-lg border transition-all ${
                  active
                    ? 'border-sage bg-sagetint/50 text-sage font-medium shadow-xs'
                    : 'border-putty bg-gallery hover:border-sage/40 hover:bg-linen text-charcoal'
                }`}
              >
                <div className="text-sm font-medium leading-tight">{t.label}</div>
                <div className="text-[11px] text-charcoal/60 mt-1 line-clamp-1">{t.desc}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Caption Tone Selector */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/70">2. Caption Tone</label>
        <div className="flex flex-wrap gap-2">
          {CAPTION_TONES.map((tn) => {
            const active = selectedTone === tn.id
            return (
              <button
                key={tn.id}
                type="button"
                disabled={loading}
                aria-pressed={active}
                onClick={() => setSelectedTone(tn.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border capitalize transition-all ${
                  active
                    ? 'border-sage bg-sage text-white shadow-xs'
                    : 'border-putty bg-wash hover:border-sage/40 hover:bg-gallery text-charcoal'
                }`}
              >
                {tn.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => generate()}
          className="btn-primary px-5 py-2 text-sm font-medium"
        >
          {loading ? 'Generating with Groq…' : content ? 'Generate New Variation' : 'Generate Caption'}
        </button>

        {content && (
          <button
            type="button"
            disabled={loading}
            onClick={() => generate(selectedType, selectedTone)}
            className="btn-ghost"
          >
            Regenerate
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="p-3 text-sm rounded-md border border-putty bg-red-50 text-[#9a3b2e]">
          {error}
        </div>
      )}

      {/* Display Area for Studio Generated Content */}
      {(content || loading) && (
        <div className="mt-4 p-5 rounded-xl border border-sage/30 bg-wash/60 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-putty/30 pb-2">
            <div className="text-xs font-medium text-sage flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-sage inline-block" />
              <span className="capitalize">{lastGeneratedInfo?.type || selectedType}</span> ·{' '}
              <span className="capitalize">{lastGeneratedInfo?.tone || selectedTone} tone</span>
            </div>
            {content && !loading && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(!editing)}
                  className="btn-ghost !px-2 !py-1 text-xs"
                >
                  {editing ? 'Save Edit' : 'Edit'}
                </button>
                <button
                  type="button"
                  onClick={() => copy(content)}
                  className="btn-ghost !px-2 !py-1 text-xs"
                >
                  Copy
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="py-4 text-center space-y-2">
              <p className="text-sm font-serif text-charcoal/80 animate-pulse">
                Crafting tailored {selectedType} in a {selectedTone} tone...
              </p>
              <div className="h-1 w-36 mx-auto rounded-full bg-sagetint overflow-hidden">
                <div className="h-full bg-sage w-2/3 animate-pulse" />
              </div>
            </div>
          ) : editing ? (
            <textarea
              aria-label="Edit caption content"
              rows={4}
              className="input w-full font-serif text-base text-charcoal leading-relaxed p-3 bg-white"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          ) : (
            <p className="font-serif text-lg leading-relaxed text-charcoal whitespace-pre-line">
              {content}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
