'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import Logo from './Logo'
import { api } from '@/lib/api'
import { useToast } from './Toast'

interface SidebarProps {
  user?: {
    name: string
    email: string
  }
}

const NAV_ITEMS = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    label: 'Analyze Image',
    href: '/dashboard/analyze',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    label: 'Caption Studio',
    href: '/dashboard/caption-studio',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    ),
  },
  {
    label: 'StoryFrame',
    href: '/dashboard/storyframe',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    label: 'Library',
    href: '/dashboard/library',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ),
  },
]

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const toast = useToast()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await api('/api/auth/logout', 'POST')
      toast('Logged out successfully')
      router.push('/')
      router.refresh()
    } catch {
      toast('Logout failed', true)
    }
  }

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U'

  return (
    <>
      {/* Mobile Top Header Toggle */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-linen border-b border-putty sticky top-0 z-40">
        <Logo href="/dashboard" />
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-md border border-putty bg-gallery text-charcoal hover:bg-wash"
          aria-label="Toggle navigation menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-52 bg-linen border-r border-putty/70 flex flex-col justify-between transition-transform duration-200 transform ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 md:static md:h-screen md:w-52 md:shrink-0 overflow-hidden select-none`}
      >
        <div className="flex flex-col h-full justify-between overflow-hidden">
          {/* Logo Brand Header */}
          <div className="p-6 pb-4">
            <Logo href="/dashboard" />
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-3 space-y-1 py-2">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href || (item.href === '/dashboard/library' && (pathname === '/dashboard/history' || pathname === '/dashboard/favorites'))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-wash text-charcoal font-semibold border border-putty/60 shadow-2xs'
                      : 'text-charcoal/70 hover:text-charcoal hover:bg-gallery/60'
                  }`}
                >
                  <span className={`${isActive ? 'text-sage' : 'text-charcoal/60'}`}>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* User Profile & Logout Box at Bottom */}
          <div className="p-4 border-t border-putty/50 space-y-3 bg-gallery/40 m-3 rounded-2xl">
            <Link
              href="/dashboard/profile"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 hover:opacity-85 transition-opacity"
            >
              <div className="h-9 w-9 rounded-full bg-peach/40 border border-peach/80 flex items-center justify-center font-serif text-sm font-semibold text-charcoal shrink-0">
                {initial}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-charcoal truncate">{user?.name || 'Pictelle Creator'}</p>
                <p className="text-[11px] text-charcoal/60 truncate">{user?.email || 'creator@pictelle.ai'}</p>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs text-charcoal/80 hover:text-[#9a3b2e] hover:bg-red-50/50 border border-putty/40 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          tabIndex={0}
          role="button"
          aria-label="Close menu"
          className="fixed inset-0 bg-charcoal/30 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
          onKeyDown={(e) => e.key === 'Escape' && setMobileOpen(false)}
        />
      )}
    </>
  )
}
