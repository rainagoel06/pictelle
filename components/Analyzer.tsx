'use client'

import { useRef, useState } from 'react'
import { api } from '@/lib/api'
import { shrink, toDataUrl } from '@/lib/image'
import { LANGUAGES, type Insights, type Length, type Style } from '@/lib/types'
import CaptionStudio from './CaptionStudio'
import StoryFrame from './StoryFrame'
import { useToast } from './Toast'

const LENGTHS: Length[] = ['short', 'medium', 'detailed']
const STYLES: Style[] = ['natural', 'creative', 'professional']

function Chips<T extends string>({ label, opts, val, set, disabled }: { label: string; opts: T[]; val: T; set: (v: T) => void; disabled: boolean }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1 text-xs font-medium text-charcoal/70">{label}</p>
      <div className="flex gap-1 flex-wrap justify-center sm:justify-start">
        {opts.map((o) => (
          <button
            key={o}
            disabled={disabled}
            aria-pressed={val === o}
            onClick={() => set(o)}
            className={`rounded-md border px-3 py-1 text-sm capitalize transition-colors ${val === o ? 'border-sage bg-sagetint text-sage font-medium' : 'border-putty bg-gallery hover:bg-linen'}`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Analyzer({ initialTab = 'insights' }: { initialTab?: 'insights' | 'studio' | 'storyframe' }) {
  const toast = useToast()
  const input = useRef<HTMLInputElement>(null)
  const [blob, setBlob] = useState<Blob | null>(null)
  const [preview, setPreview] = useState('')
  const [aiImageUrl, setAiImageUrl] = useState('')
  const [thumb, setThumb] = useState('')
  const [length, setLength] = useState<Length>('medium')
  const [style, setStyle] = useState<Style>('natural')
  const [res, setRes] = useState<Insights | null>(null)
  const [caption, setCaption] = useState('')
  const [story, setStory] = useState('')
  const [gens, setGens] = useState(0)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [drag, setDrag] = useState(false)
  const [id, setId] = useState<string | null>(null)
  const [fav, setFav] = useState(false)
  const [editing, setEditing] = useState(false)
  const [lang, setLang] = useState(LANGUAGES[0])
  const [tr, setTr] = useState('')
  const [trBusy, setTrBusy] = useState(false)
  const [activeTab, setActiveTab] = useState<'insights' | 'studio' | 'storyframe'>(initialTab)

  const handleTabSwitch = (tab: 'insights' | 'studio' | 'storyframe') => {
    setActiveTab(tab)
  }


  const copy = async (t: string) => { await navigator.clipboard.writeText(t); toast('Copied to clipboard') }

  function reset() {
    if (preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    setBlob(null); setPreview(''); setAiImageUrl(''); setThumb(''); setRes(null); setCaption(''); setStory(''); setId(null); setFav(false); setGens(0); setTr(''); setErr(''); setEditing(false)
    if (input.current) input.current.value = ''
  }

  async function pick(f?: File) {
    if (!f) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
      return setErr('Please select a JPG, PNG, or WEBP image.')
    }
    if (f.size > 15 * 1024 * 1024) {
      return setErr('Image file size must be under 15 MB.')
    }
    try {
      reset()
      const b = await shrink(f, 1280)
      setBlob(b)
      setPreview(URL.createObjectURL(b))
      setAiImageUrl(await toDataUrl(b))
      const th = await toDataUrl(await shrink(f, 360, 0.7))
      setThumb(th)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not process image for preview.')
    }
  }

  async function run(l = length, s = style) {
    if (!blob || busy) return
    setBusy(true); setErr('')
    try {
      const fd = new FormData()
      fd.append('image', blob, 'image.jpg')
      fd.append('length', l)
      fd.append('style', s)

      const r = await fetch('/api/analyze-image', { method: 'POST', body: fd })
      const j = await r.json()
      if (!r.ok) {
        throw new Error(j.error || 'Analysis failed.')
      }

      setRes(j)
      setCaption(j.caption)
      const nextGens = gens + 1
      setGens(nextGens)
      setTr('')
      setEditing(false)

      // Automatically save analysis to user history
      const altText = j.alt_text || j.altText || j.caption
      const socialCaption = j.social_caption || j.socialCaption || j.caption
      const hasPeople = Boolean(j.has_people ?? j.peoplePresent)

      const row = {
        thumbnail: thumb || preview,
        caption: j.caption,
        alt_text: altText,
        social_caption: socialCaption,
        length: l,
        style: s,
        tags: j.tags || [],
        objects: j.objects || [],
        scene: j.scene || '',
        colors: j.colors || [],
        has_people: hasPeople,
        favorite: fav,
        generations: nextGens,
        story,
      }

      try {
        if (id) {
          await api(`/api/analyses/${id}`, 'PATCH', row)
        } else {
          const resSave = await api('/api/analyses', 'POST', row)
          if (resSave?.id) setId(resSave.id)
        }
      } catch (errSave) {
        console.error('Auto-save error:', errSave)
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Network error. Please check your connection and retry.')
    }
    setBusy(false)
  }

  async function save(customStory?: string) {
    if (!res) return
    const currentStory = typeof customStory === 'string' ? customStory : story
    const altText = res.alt_text || (res as unknown as { altText?: string }).altText || caption
    const socialCaption = res.social_caption || (res as unknown as { socialCaption?: string }).socialCaption || caption
    const hasPeople = Boolean(res.has_people ?? (res as unknown as { peoplePresent?: boolean }).peoplePresent)

    const row = {
      thumbnail: thumb || preview,
      caption,
      alt_text: altText,
      social_caption: socialCaption,
      length,
      style,
      tags: res.tags,
      objects: res.objects,
      scene: res.scene,
      colors: res.colors,
      has_people: hasPeople,
      favorite: fav,
      generations: gens,
      story: currentStory,
    }

    try {
      if (id) {
        await api(`/api/analyses/${id}`, 'PATCH', row)
      } else {
        const resSave = await api('/api/analyses', 'POST', row)
        if (resSave?.id) setId(resSave.id)
      }
      toast('Analysis saved to history')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Save failed', true)
    }
  }

  async function handleSaveStory(newStory: string) {
    setStory(newStory)
    if (res) {
      await save(newStory)
    }
  }

  async function del() {
    try {
      if (id) await api(`/api/analyses/${id}`, 'DELETE')
      reset()
      toast('Deleted from history')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Delete failed', true)
    }
  }

  async function toggleFav() {
    const n = !fav
    setFav(n)
    if (id) {
      try {
        await api(`/api/analyses/${id}`, 'PATCH', { favorite: n })
        toast(n ? 'Added to favorites' : 'Removed from favorites')
      } catch (e) {
        setFav(!n)
        toast(e instanceof Error ? e.message : 'Failed to update favorite', true)
      }
    }
  }

  async function translate() {
    if (!caption) return
    setTrBusy(true)
    try {
      const r = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: caption, language: lang }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Translation failed.')
      setTr(j.translation)
      toast(`Translated to ${lang}`)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Translation failed', true)
    }
    setTrBusy(false)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Upload Image Section */}
      <div className="card p-6 flex flex-col items-center text-center">
        {!preview ? (
          <div
            role="button"
            tabIndex={0}
            onClick={() => input.current?.click()}
            onKeyDown={(e) => e.key === 'Enter' && input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]) }}
            className={`w-full max-w-xl grid h-72 cursor-pointer place-items-center rounded-md border-2 border-dashed bg-wash p-6 text-center transition-colors ${drag ? 'border-sage bg-sagetint/30' : 'border-putty hover:border-sage/50'}`}
          >
            <div>
              <p className="font-serif text-2xl">Drop an image here</p>
              <p className="mt-2 text-sm text-charcoal/70">or click to browse · JPG, PNG, WEBP</p>
            </div>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center">
            <img src={preview} alt="Selected upload preview" className="max-h-96 max-w-full rounded-md object-contain shadow-sm" />
            
            {/* Analyze Button directly below the image */}
            <div className="mt-6 flex flex-wrap justify-center items-center gap-3 border-t border-putty/40 pt-4 w-full max-w-xl">
              <button className="btn-primary px-6 py-2 text-base" disabled={busy} onClick={() => run()}>
                {busy && !res ? 'Analyzing with Groq…' : res ? 'Analyze again' : 'Analyze Image'}
              </button>
              <button className="btn-ghost" disabled={busy} onClick={() => input.current?.click()}>Change</button>
              <button className="btn-ghost" disabled={busy} onClick={reset}>Remove</button>
            </div>
          </div>
        )}

        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose image" onChange={(e) => pick(e.target.files?.[0])} />
        {err && <p role="alert" className="mt-4 w-full max-w-xl rounded-md border border-putty bg-red-50/50 p-3 text-sm text-[#9a3b2e]">{err}</p>}
      </div>

      {/* Loading State */}
      {busy && !res && (
        <div className="card p-6 text-center" role="status">
          <p className="font-serif text-xl">Analyzing image with Groq AI…</p>
          <p className="mt-1 text-sm text-charcoal/70">Detecting objects, scene and colors, then writing your caption.</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded bg-sagetint max-w-md mx-auto">
            <div className="h-full w-1/2 animate-pulse rounded bg-sage" />
          </div>
        </div>
      )}

      {/* Results Section */}
      {res && (
        <div className="space-y-6">
          {/* Workspace Tabs Navigation */}
          <div className="flex border-b border-putty/60 bg-wash/50 p-1.5 rounded-xl gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => handleTabSwitch('insights')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'insights'
                  ? 'bg-sage text-white shadow-xs font-semibold'
                  : 'text-charcoal/70 hover:bg-gallery hover:text-charcoal'
              }`}
            >
              Image Insights & Caption
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('studio')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'studio'
                  ? 'bg-sage text-white shadow-xs font-semibold'
                  : 'text-charcoal/70 hover:bg-gallery hover:text-charcoal'
              }`}
            >
              Caption Studio
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('storyframe')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'storyframe'
                  ? 'bg-sage text-white shadow-xs font-semibold'
                  : 'text-charcoal/70 hover:bg-gallery hover:text-charcoal'
              }`}
            >
              StoryFrame
            </button>
          </div>

          {/* Overview Tab Content */}
          {activeTab === 'insights' && (
            <div className="space-y-6">
              <div className="card p-6 space-y-4">
                <div className="flex flex-wrap gap-6 justify-between items-center border-b border-putty/50 pb-4">
                  <Chips label="Length" opts={LENGTHS} val={length} disabled={busy} set={(v) => { setLength(v); run(v, style) }} />
                  <Chips label="Style" opts={STYLES} val={style} disabled={busy} set={(v) => { setStyle(v); run(length, v) }} />
                </div>

                {busy ? (
                  <p role="status" className="py-4 text-sm text-charcoal/70 text-center">Updating caption with Groq…</p>
                ) : editing ? (
                  <textarea aria-label="Edit caption" className="input min-h-28" value={caption} onChange={(e) => setCaption(e.target.value)} />
                ) : (
                  <p className="font-serif text-2xl leading-snug text-charcoal">{caption}</p>
                )}

                <div className="flex flex-wrap gap-2 pt-2">
                  <button className="btn-ghost" onClick={() => copy(caption)}>Copy</button>
                  <button className="btn-ghost" onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Edit'}</button>
                  <button className="btn-ghost" disabled={busy} onClick={() => run()}>Regenerate</button>
                  <button className="btn-primary" onClick={() => save()}>{id ? 'Update' : 'Save to History'}</button>
                  <button className="btn-ghost" onClick={toggleFav} aria-pressed={fav}>{fav ? 'Unfavorite' : '★ Favorite'}</button>
                  <button className="btn-danger" onClick={del}>Delete</button>
                </div>
              </div>

              <div className="card space-y-3 p-6">
                <h2 className="text-lg font-semibold">Insights</h2>
                <p className="text-sm">
                  <b>Scene:</b> {res.scene || '—'} · <b>People:</b> {(res.has_people ?? (res as unknown as { peoplePresent?: boolean }).peoplePresent) ? 'present' : 'none detected'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {res.objects.map((o, idx) => <span key={`${o}-${idx}`} className="pill">{o}</span>)}
                </div>
                <div className="flex flex-wrap gap-2">
                  {res.tags.map((t, idx) => <span key={`${t}-${idx}`} className="rounded-full border border-gold px-2.5 py-0.5 text-xs">#{t}</span>)}
                </div>
                <div className="flex gap-2 pt-1">
                  {res.colors.map((c, idx) => (
                    <span
                      key={`${c}-${idx}`}
                      title={c}
                      className="h-6 w-6 rounded-full border border-putty shadow-sm"
                      style={{ background: /^#[0-9a-f]{3,8}$/i.test(c) ? c : '#fff' }}
                    />
                  ))}
                </div>
              </div>

              {/* Alt Text, Social Caption & Translation */}
              <div className="card space-y-5 p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-putty/60 bg-wash/60 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-charcoal/70">Accessibility Alt Text</span>
                      <button type="button" className="btn-ghost !px-2 !py-0.5 text-xs" onClick={() => copy(res.alt_text || (res as unknown as { altText?: string }).altText || caption)}>Copy</button>
                    </div>
                    <p className="text-sm text-charcoal/90">{res.alt_text || (res as unknown as { altText?: string }).altText || caption}</p>
                  </div>

                  <div className="rounded-lg border border-putty/60 bg-wash/60 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-charcoal/70">Social Caption</span>
                      <button type="button" className="btn-ghost !px-2 !py-0.5 text-xs" onClick={() => copy(res.social_caption || (res as unknown as { socialCaption?: string }).socialCaption || caption)}>Copy</button>
                    </div>
                    <p className="text-sm text-charcoal/90">{res.social_caption || (res as unknown as { socialCaption?: string }).socialCaption || caption}</p>
                  </div>
                </div>

                <div className="border-t border-putty/50 pt-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label htmlFor="tr-lang" className="text-xs font-semibold uppercase tracking-wider text-charcoal/70">
                      Translate Caption
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        id="tr-lang"
                        className="input w-auto py-1.5"
                        value={lang}
                        disabled={trBusy}
                        onChange={(e) => setLang(e.target.value)}
                      >
                        {LANGUAGES.map((l) => (
                          <option key={l} value={l}>{l}</option>
                        ))}
                      </select>
                      <button type="button" className="btn-primary" disabled={trBusy || !caption} onClick={translate}>
                        {trBusy ? 'Translating…' : 'Translate'}
                      </button>
                    </div>
                  </div>
                  {tr && (
                    <div className="rounded-lg border border-sage/30 bg-wash/60 p-4 flex items-start justify-between gap-3">
                      <p className="font-serif text-base text-charcoal leading-relaxed">{tr}</p>
                      <button type="button" className="btn-ghost !px-2 !py-1 text-xs shrink-0" onClick={() => copy(tr)}>Copy</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}



          {/* Caption Studio Tab Content */}
          {activeTab === 'studio' && (
            <CaptionStudio insights={res} imageDataUrl={aiImageUrl || thumb} />
          )}

          {/* StoryFrame Tab Content */}
          {activeTab === 'storyframe' && (
            <StoryFrame
              insights={res}
              imagePreviewUrl={preview}
              imageDataUrl={aiImageUrl || thumb}
              initialStory={story}
              onSaveStory={handleSaveStory}
            />
          )}
        </div>
      )}
    </div>
  )
}

