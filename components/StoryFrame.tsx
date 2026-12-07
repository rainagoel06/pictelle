'use client'

import { useState } from 'react'
import type { Insights, StoryLength, StoryTone } from '@/lib/types'
import { useToast } from './Toast'

const STORY_LENGTHS: { id: StoryLength; label: string; desc: string }[] = [
  { id: 'short', label: 'Short', desc: '1-2 vivid paragraphs' },
  { id: 'medium', label: 'Medium', desc: '3-4 rich paragraphs' },
  { id: 'long', label: 'Long', desc: '5+ detailed narrative paragraphs' },
]

const STORY_TONES: { id: StoryTone; label: string }[] = [
  { id: 'warm', label: 'Warm' },
  { id: 'creative', label: 'Creative' },
  { id: 'adventurous', label: 'Adventurous' },
  { id: 'emotional', label: 'Emotional' },
  { id: 'whimsical', label: 'Whimsical' },
]

interface StoryFrameProps {
  insights: Insights
  imagePreviewUrl: string
  imageDataUrl?: string
  initialStory?: string
  onSaveStory?: (story: string) => void
}

export default function StoryFrame({ insights, imagePreviewUrl, imageDataUrl, initialStory = '', onSaveStory }: StoryFrameProps) {
  const toast = useToast()
  const [length, setLength] = useState<StoryLength>('medium')
  const [tone, setTone] = useState<StoryTone>('creative')
  const [story, setStory] = useState<string>(initialStory)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const copy = async (text: string) => {
    if (!text) return
    await navigator.clipboard.writeText(text)
    toast('Story copied to clipboard')
  }

  async function generateStory() {
    if (loading) return
    setLoading(true)
    setError('')
    try {
      const resolvedImageDataUrl =
        imageDataUrl && imageDataUrl.startsWith('data:image/')
          ? imageDataUrl
          : imagePreviewUrl.startsWith('data:image/')
            ? imagePreviewUrl
            : undefined

      const res = await fetch('/api/storyframe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          length,
          tone,
          insights,
          imageDataUrl: resolvedImageDataUrl,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate story.')
      }

      setStory(data.story || '')
      setEditing(false)
      toast(`Generated ${length} ${tone} story`)
      if (onSaveStory && data.story) {
        onSaveStory(data.story)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error generating story with Groq.')
    } finally {
      setLoading(false)
    }
  }

  function handleSave() {
    if (!story) return
    if (onSaveStory) {
      onSaveStory(story)
    }
    toast('Story saved with analysis')
  }

  function handleDelete() {
    setStory('')
    setEditing(false)
    if (onSaveStory) {
      onSaveStory('')
    }
    toast('Story cleared')
  }

  return (
    <div className="card p-6 space-y-6">
      <div className="border-b border-putty/40 pb-3 flex flex-wrap justify-between items-center gap-2">
        <div>
          <h2 className="text-xl font-serif font-medium text-charcoal">StoryFrame</h2>
          <p className="text-xs text-charcoal/70 mt-0.5">
            Transform your picture into an imaginative narrative anchored in actual detected visual details.
          </p>
        </div>
      </div>

      {/* Controls Section */}
      <div className="space-y-4">
        {/* Story Length */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/70">Story Length</label>
          <div className="grid grid-cols-3 gap-2">
            {STORY_LENGTHS.map((l) => (
              <button
                key={l.id}
                type="button"
                disabled={loading}
                aria-pressed={length === l.id}
                onClick={() => setLength(l.id)}
                className={`p-2.5 rounded-lg border text-left transition-all ${
                  length === l.id
                    ? 'border-sage bg-sagetint/50 text-sage font-medium shadow-xs'
                    : 'border-putty bg-gallery hover:border-sage/40 hover:bg-linen text-charcoal'
                }`}
              >
                <div className="text-sm font-medium">{l.label}</div>
                <div className="text-[11px] text-charcoal/60 line-clamp-1">{l.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Story Tone */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/70">Story Tone</label>
          <div className="flex flex-wrap gap-2">
            {STORY_TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                disabled={loading}
                aria-pressed={tone === t.id}
                onClick={() => setTone(t.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border capitalize transition-all ${
                  tone === t.id
                    ? 'border-sage bg-sage text-white shadow-xs'
                    : 'border-putty bg-wash hover:border-sage/40 hover:bg-gallery text-charcoal'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <div className="pt-2 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={generateStory}
            className="btn-primary px-6 py-2 text-sm font-medium"
          >
            {loading ? 'Writing story with Groq…' : story ? 'Regenerate Story' : 'Generate Story'}
          </button>

          {story && !loading && (
            <button type="button" onClick={handleSave} className="btn-primary">
              Save Story
            </button>
          )}
        </div>

        {error && (
          <div role="alert" className="p-3 text-sm rounded-md border border-putty bg-red-50 text-[#9a3b2e]">
            {error}
          </div>
        )}
      </div>

      {/* Side-by-side Story Display */}
      {(story || loading) && (
        <div className="pt-4 border-t border-putty/40">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Image Preview Column */}
            <div className="lg:col-span-4 flex flex-col items-center">
              <div className="sticky top-6 w-full rounded-xl overflow-hidden border border-putty bg-black/5 shadow-sm p-2 text-center">
                <img
                  src={imagePreviewUrl}
                  alt="StoryFrame source"
                  className="max-h-72 w-full object-contain rounded-lg"
                />
                <p className="mt-2 text-[11px] text-charcoal/60 font-medium italic">Visual Source Image</p>
              </div>
            </div>

            {/* Story Content Column */}
            <div className="lg:col-span-8 space-y-4 bg-wash/60 border border-sage/30 rounded-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-putty/30 pb-3">
                <span className="text-xs font-semibold tracking-wide text-sage uppercase flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sage inline-block" />
                  Generated Story
                </span>
                {story && !loading && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(!editing)}
                      className="btn-ghost !px-2.5 !py-1 text-xs"
                    >
                      {editing ? 'Save Edit' : 'Edit Story'}
                    </button>
                    <button
                      type="button"
                      onClick={() => copy(story)}
                      className="btn-ghost !px-2.5 !py-1 text-xs"
                    >
                      Copy Story
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="btn-danger !px-2.5 !py-1 text-xs"
                    >
                      Delete Story
                    </button>
                  </div>
                )}
              </div>

              {loading ? (
                <div className="py-10 text-center space-y-3">
                  <p className="font-serif text-lg text-charcoal/80 animate-pulse">
                    Weaving an imaginative {length} story in a {tone} tone...
                  </p>
                  <div className="h-1.5 w-48 mx-auto rounded-full bg-sagetint overflow-hidden">
                    <div className="h-full bg-sage w-3/4 animate-pulse" />
                  </div>
                </div>
              ) : editing ? (
                <textarea
                  aria-label="Edit story"
                  rows={10}
                  className="input w-full font-serif text-base text-charcoal leading-relaxed p-4 bg-white"
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                />
              ) : (
                <div className="prose prose-stone max-w-none font-serif text-base text-charcoal leading-relaxed space-y-4 whitespace-pre-line">
                  {story}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
