import { getUser } from '@/lib/auth'
import { listAnalyses } from '@/lib/db'
import HistoryList from '@/components/HistoryList'

export default async function LibraryPage() {
  const user = (await getUser())!
  const items = listAnalyses(user.id)

  return (
    <div className="space-y-6">
      <div className="border-b border-putty/40 pb-4">
        <h1 className="text-3xl font-serif font-medium text-charcoal">Library</h1>
        <p className="text-sm text-charcoal/70 mt-1">
          Explore all your saved image analyses, custom captions, stories, and favorite items.
        </p>
      </div>

      <HistoryList initial={items} defaultTab="all" />
    </div>
  )
}
