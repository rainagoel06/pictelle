'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { api } from '@/lib/api'
import type { Analysis } from '@/lib/types'
import { useToast } from './Toast'

export default function HistoryList({ initial, defaultTab = 'all' }: { initial: Analysis[]; defaultTab?: 'all' | 'favorites' }) {
  const toast = useToast()
  const [items, setItems] = useState(initial)
  const [tab, setTab] = useState<'all' | 'favorites'>(defaultTab)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Analysis | null>(null)
  const [draft, setDraft] = useState('')

  const [showAll, setShowAll] = useState(false)

  const favoritesCount = useMemo(() => items.filter((i) => i.favorite).length, [items])

  const shown = useMemo(() => {
    const s = q.toLowerCase()
    return items.filter((i) => {
      if (tab === 'favorites' && !i.favorite) return false
      return !s || [i.caption, i.style, ...i.tags, ...i.objects].join(' ').toLowerCase().includes(s)
    })
  }, [items, q, tab])

  const displayedItems = useMemo(() => {
    if (showAll || q.trim()) return shown
    return shown.slice(0, 3)
  }, [shown, showAll, q])

  const handleTabChange = (t: 'all' | 'favorites') => {
    setTab(t)
    setShowAll(false)
  }

  const copy = async (t: string) => { await navigator.clipboard.writeText(t); toast('Caption copied') }
  
  async function fav(i: Analysis) {
    try { await api(`/api/analyses/${i.id}`, 'PATCH', { favorite: !i.favorite }) } catch (e) { return toast(e instanceof Error ? e.message : 'Failed', true) }
    setItems((a) => a.map((x) => x.id === i.id ? { ...x, favorite: !x.favorite } : x))
    toast(i.favorite ? 'Removed from favorites' : 'Added to favorites')
  }

  async function del(i: Analysis) {
    if (!confirm('Delete this analysis? This cannot be undone.')) return
    try { await api(`/api/analyses/${i.id}`, 'DELETE') } catch (e) { return toast(e instanceof Error ? e.message : 'Failed', true) }
    setItems((a) => a.filter((x) => x.id !== i.id)); setOpen(null); toast('Deleted')
  }

  async function saveEdit() {
    if (!open || !draft.trim()) return
    try { await api(`/api/analyses/${open.id}`, 'PATCH', { caption: draft.trim() }) } catch (e) { return toast(e instanceof Error ? e.message : 'Failed', true) }
    setItems((a) => a.map((x) => x.id === open.id ? { ...x, caption: draft.trim() } : x)); setOpen({ ...open, caption: draft.trim() }); toast('Caption updated')
  }

  if (!items.length) return <div className="card p-10 text-center text-charcoal/70">No analyses in history yet. <Link className="text-sage underline" href="/dashboard/analyze">Analyze an image</Link></div>

  return <>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-md border border-putty bg-gallery p-1">
          <button
            onClick={() => handleTabChange('all')}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${tab === 'all' ? 'bg-sagetint text-sage shadow-sm' : 'text-charcoal/70 hover:text-charcoal'}`}
          >
            All ({items.length})
          </button>
          <button
            onClick={() => handleTabChange('favorites')}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${tab === 'favorites' ? 'bg-sagetint text-sage shadow-sm' : 'text-charcoal/70 hover:text-charcoal'}`}
          >
            ★ Favorites ({favoritesCount})
          </button>
        </div>
      </div>

      <div className="w-full sm:w-auto">
        <label className="sr-only" htmlFor="s">Search</label>
        <input id="s" className="input w-full sm:w-72" placeholder="Search captions, tags, objects" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
    </div>

    {!shown.length && (
      <div className="card p-8 text-center text-charcoal/70">
        {tab === 'favorites' ? 'No favorite items found.' : `No results for “${q}”.`}
      </div>
    )}

    <div className="flex flex-col gap-3">
      {displayedItems.map((i) => (
        <article key={i.id} className="card flex flex-col sm:flex-row overflow-hidden hover:border-sage/50 transition-all">
          <img
            src={i.thumbnail}
            alt={i.alt_text || i.caption}
            className="h-28 sm:h-28 w-full sm:w-36 object-cover shrink-0"
          />
          <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
            <div>
              <p className="line-clamp-2 text-xs sm:text-sm font-medium text-charcoal">{i.caption}</p>
              <p className="mt-1.5 text-[11px] text-charcoal/60 flex flex-wrap items-center gap-1.5">
                <span>{new Date(i.created_at).toLocaleString()}</span>
                <span>·</span>
                <span className="capitalize font-medium text-charcoal/80">{i.style}</span>
                {i.favorite && <span className="text-amber-600 font-medium">· ★ Favorite</span>}
              </p>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1 text-[11px] pt-1.5 border-t border-putty/30">
              <button className="btn-ghost !px-2 !py-0.5" onClick={() => { setOpen(i); setDraft(i.caption) }}>Open</button>
              <button className="btn-ghost !px-2 !py-0.5" onClick={() => copy(i.caption)}>Copy</button>
              <button className="btn-ghost !px-2 !py-0.5" onClick={() => fav(i)}>{i.favorite ? 'Unfavorite' : 'Favorite'}</button>
              <button className="btn-danger !px-2 !py-0.5 ml-auto" onClick={() => del(i)}>Delete</button>
            </div>
          </div>
        </article>
      ))}
    </div>

    {shown.length > 3 && !q.trim() && (
      <div className="mt-5 text-center">
        {!showAll ? (
          <button
            onClick={() => setShowAll(true)}
            className="w-full card p-3 text-center text-sm font-semibold text-sage hover:bg-wash border border-sage/40 hover:border-sage transition-all flex items-center justify-center gap-2 shadow-2xs"
          >
            <span>View All ({shown.length} {tab === 'favorites' ? 'favorites' : 'items'})</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        ) : (
          <button
            onClick={() => setShowAll(false)}
            className="w-full card p-3 text-center text-xs font-medium text-charcoal/70 hover:bg-wash border border-putty/60 transition-all flex items-center justify-center gap-2"
          >
            <span>Show Top 3 Only</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </button>
        )}
      </div>
    )}

    {open && (
      <div role="dialog" aria-modal="true" aria-label="Analysis detail" className="fixed inset-0 z-50 grid place-items-center bg-charcoal/40 p-4" onClick={() => setOpen(null)}>
        <div className="card max-h-[90vh] w-full max-w-lg space-y-3 overflow-auto p-5" onClick={(e) => e.stopPropagation()}>
          <img src={open.thumbnail} alt={open.alt_text || open.caption} className="max-h-60 w-full rounded-md object-contain" />
          <label htmlFor="ed" className="text-xs font-medium">Caption</label>
          <textarea id="ed" className="input min-h-24" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <p className="text-sm"><b>Alt text:</b> {open.alt_text}</p>
          <p className="text-sm"><b>Social:</b> {open.social_caption}</p>
          {open.story && (
            <div className="p-3 bg-wash/80 rounded-md border border-sage/30 space-y-1">
              <p className="text-xs font-semibold text-sage uppercase">Saved StoryFrame Story</p>
              <p className="text-xs font-serif leading-relaxed text-charcoal whitespace-pre-line">{open.story}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">{open.tags.map((t, idx) => <span key={`${t}-${idx}`} className="pill">{t}</span>)}</div>
          <div className="flex gap-2 pt-2">
            <button className="btn-primary" onClick={saveEdit}>Save changes</button>
            <button className="btn-ghost" onClick={() => copy(draft)}>Copy</button>
            {open.story && <button className="btn-ghost" onClick={() => copy(open.story || '')}>Copy Story</button>}
            <button className="btn-ghost ml-auto" onClick={() => setOpen(null)}>Close</button>
          </div>
        </div>
      </div>
    )}
  </>

}

