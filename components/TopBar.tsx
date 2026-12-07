'use client'

import Link from 'next/link'
import type { User } from '@/lib/db'

interface TopBarProps {
  user?: User | null
}

export default function TopBar({ user }: TopBarProps) {
  const userName = user?.name || 'Creator'
  const initial = userName.charAt(0).toUpperCase()

  return (
    <header className="w-full flex items-center justify-between px-6 py-4 bg-linen/80 backdrop-blur-xs border-b border-putty/40">
      {/* Welcome / Context text */}
      <div className="flex items-center gap-2">
        <p className="text-xs font-medium text-charcoal/70">
          Welcome back, <span className="font-semibold text-charcoal">{userName}</span>
        </p>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-4">
        {/* User avatar & dropdown indicator */}
        <Link
          href="/dashboard/profile"
          className="flex items-center gap-2 py-1 px-2 rounded-full border border-putty/60 bg-gallery/80 hover:bg-gallery transition-all shadow-2xs"
        >
          <div className="h-7 w-7 rounded-full bg-peach/40 border border-peach/80 flex items-center justify-center text-xs font-serif font-semibold text-charcoal">
            {initial}
          </div>
          <span className="text-xs font-medium text-charcoal hidden sm:inline">{userName}</span>
          <svg className="w-3.5 h-3.5 text-charcoal/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 9l-7 7-7-7" />
          </svg>
        </Link>
      </div>
    </header>
  )
}
