import Link from 'next/link'
import { getUser } from '@/lib/auth'
import { listAnalyses } from '@/lib/db'

export default async function DashboardOverview() {
  const user = (await getUser())!
  const items = listAnalyses(user.id)

  const totalImagesAnalyzed = items.length
  const totalCaptionsGenerated = items.reduce((sum, item) => sum + (item.generations || 1), 0)
  const totalFavorites = items.filter((item) => item.favorite).length

  // Calculate days active based on database records or fallback
  const daysActive = Math.max(
    1,
    Math.min(
      30,
      Math.ceil(
        items.length > 0
          ? (Date.now() - new Date(items[items.length - 1].created_at).getTime()) / (1000 * 60 * 60 * 24)
          : 1
      )
    )
  )

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* QUICK STATS ROW */}

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-charcoal/60">
            <span className="text-xs font-medium uppercase tracking-wider">Images Analyzed</span>
            <div className="h-7 w-7 rounded-full bg-wash border border-putty/60 flex items-center justify-center text-sage">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="font-serif text-3xl font-medium text-charcoal">{totalImagesAnalyzed}</p>
            <span className="text-[11px] font-medium text-sage bg-sagetint/80 px-2 py-0.5 rounded-full">↑ 20%</span>
          </div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-charcoal/60">
            <span className="text-xs font-medium uppercase tracking-wider">Captions Generated</span>
            <div className="h-7 w-7 rounded-full bg-wash border border-putty/60 flex items-center justify-center text-sage">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="font-serif text-3xl font-medium text-charcoal">{totalCaptionsGenerated}</p>
            <span className="text-[11px] font-medium text-sage bg-sagetint/80 px-2 py-0.5 rounded-full">↑ 35%</span>
          </div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-charcoal/60">
            <span className="text-xs font-medium uppercase tracking-wider">Favorites Saved</span>
            <div className="h-7 w-7 rounded-full bg-wash border border-putty/60 flex items-center justify-center text-sage">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="font-serif text-3xl font-medium text-charcoal">{totalFavorites}</p>
            <span className="text-[11px] font-medium text-sage bg-sagetint/80 px-2 py-0.5 rounded-full">↑ 40%</span>
          </div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-charcoal/60">
            <span className="text-xs font-medium uppercase tracking-wider">Days Active</span>
            <div className="h-7 w-7 rounded-full bg-wash border border-putty/60 flex items-center justify-center text-sage">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="font-serif text-3xl font-medium text-charcoal">{daysActive}</p>
            <span className="text-[11px] font-medium text-sage bg-sagetint/80 px-2 py-0.5 rounded-full">↑ Active</span>
          </div>
        </div>
      </section>

      {/* CENTERPIECE: AESTHETIC VERTICAL QUICK ACTIONS */}
      <section className="space-y-6 w-full">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-serif font-semibold text-charcoal">Quick Actions</h2>
          <p className="text-xs text-charcoal/70">
            Select a feature below to transform and analyze your images with AI.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {/* Action Card 1: Analyze Image */}
          <Link
            href="/dashboard/analyze"
            className="card group p-5 flex items-center justify-between hover:border-sage/50 transition-all hover:shadow-sm hover:-translate-y-0.5 bg-gallery"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="h-12 w-12 rounded-2xl bg-peach/40 flex items-center justify-center text-charcoal group-hover:scale-105 transition-transform shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>

              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-serif font-medium text-charcoal group-hover:text-sage transition-colors">
                    Analyze Image
                  </h3>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-peach/30 text-charcoal">
                    Core Vision
                  </span>
                </div>
                <p className="text-xs text-charcoal/70 leading-relaxed truncate sm:whitespace-normal">
                  Upload an image to detect objects, scene, people, color schemes, and get instant captions.
                </p>
              </div>
            </div>

            <div className="pl-4 shrink-0 flex items-center text-xs font-semibold text-sage group-hover:translate-x-1 transition-transform">
              <span className="hidden sm:inline mr-1">Start</span>
              <span>→</span>
            </div>
          </Link>

          {/* Action Card 2: Caption Studio */}
          <Link
            href="/dashboard/caption-studio"
            className="card group p-5 flex items-center justify-between hover:border-sage/50 transition-all hover:shadow-sm hover:-translate-y-0.5 bg-gallery"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="h-12 w-12 rounded-2xl bg-sagetint flex items-center justify-center text-sage group-hover:scale-105 transition-transform shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>

              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-serif font-medium text-charcoal group-hover:text-sage transition-colors">
                    Caption Studio
                  </h3>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sagetint text-sage">
                    Smart Tones
                  </span>
                </div>
                <p className="text-xs text-charcoal/70 leading-relaxed truncate sm:whitespace-normal">
                  Craft alt text, social captions, short & detailed descriptions across 5 tailored tones.
                </p>
              </div>
            </div>

            <div className="pl-4 shrink-0 flex items-center text-xs font-semibold text-sage group-hover:translate-x-1 transition-transform">
              <span className="hidden sm:inline mr-1">Open</span>
              <span>→</span>
            </div>
          </Link>

          {/* Action Card 3: StoryFrame */}
          <Link
            href="/dashboard/storyframe"
            className="card group p-5 flex items-center justify-between hover:border-sage/50 transition-all hover:shadow-sm hover:-translate-y-0.5 bg-gallery"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="h-12 w-12 rounded-2xl bg-wash border border-putty/50 flex items-center justify-center text-charcoal group-hover:scale-105 transition-transform shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>

              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-serif font-medium text-charcoal group-hover:text-sage transition-colors">
                    StoryFrame
                  </h3>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-wash text-charcoal border border-putty/50">
                    Creative AI
                  </span>
                </div>
                <p className="text-xs text-charcoal/70 leading-relaxed truncate sm:whitespace-normal">
                  Transform pictures into creative stories based on real visual details with custom lengths.
                </p>
              </div>
            </div>

            <div className="pl-4 shrink-0 flex items-center text-xs font-semibold text-sage group-hover:translate-x-1 transition-transform">
              <span className="hidden sm:inline mr-1">Create</span>
              <span>→</span>
            </div>
          </Link>

          {/* Action Card 4: Library */}
          <Link
            href="/dashboard/library"
            className="card group p-5 flex items-center justify-between hover:border-sage/50 transition-all hover:shadow-sm hover:-translate-y-0.5 bg-gallery"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="h-12 w-12 rounded-2xl bg-sagetint flex items-center justify-center text-sage group-hover:scale-105 transition-transform shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>

              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-serif font-medium text-charcoal group-hover:text-sage transition-colors">
                    Library
                  </h3>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sagetint text-sage">
                    Saved Collection
                  </span>
                </div>
                <p className="text-xs text-charcoal/70 leading-relaxed truncate sm:whitespace-normal">
                  Explore all your saved analyses, generated stories, and favorited items in one place.
                </p>
              </div>
            </div>

            <div className="pl-4 shrink-0 flex items-center text-xs font-semibold text-sage group-hover:translate-x-1 transition-transform">
              <span className="hidden sm:inline mr-1">View</span>
              <span>→</span>
            </div>
          </Link>
        </div>
      </section>

      {/* FEATURE SPOTLIGHT CARD AT BOTTOM */}
      <section className="relative overflow-hidden rounded-xl bg-wash border border-putty/60 px-6 py-4 space-y-1.5 w-full text-center">
        <div className="pointer-events-none absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-peach/30 blur-2xl" />
        <h4 className="font-serif text-lg sm:text-xl font-medium text-charcoal">One picture. Endless possibilities.</h4>
        <p className="text-xs text-charcoal/70 leading-relaxed max-w-xl mx-auto">
          Turn a single image into captions, accessibility descriptions, and creative stories.
        </p>
        <div className="pt-1">
          <Link
            href="/dashboard/analyze"
            className="text-xs font-semibold text-sage hover:underline inline-flex items-center gap-1.5"
          >
            <span>Explore Pictelle</span>
            <span>→</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
