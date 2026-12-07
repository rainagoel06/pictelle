'use client'
import Link from 'next/link'
import { useState } from 'react'
import Logo from './Logo'

const links = [['Home', '/#home'], ['Features', '/#features'], ['About', '/#about']]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b border-putty bg-linen/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3" aria-label="Main">
        {/* Left: Logo */}
        <div className="flex-1 flex items-center justify-start">
          <Logo />
        </div>

        {/* Center: Home, Features, About */}
        <div className="hidden md:flex flex-1 items-center justify-center gap-8 text-sm font-medium">
          {links.map(([l, h]) => (
            <Link key={l} href={h} className="hover:text-sage transition-colors">
              {l}
            </Link>
          ))}
        </div>

        {/* Right: Auth Links */}
        <div className="hidden md:flex flex-1 items-center justify-end gap-5 text-sm">
          <Link href="/login" className="hover:text-sage transition-colors">Login</Link>
          <Link href="/signup" className="btn-primary">Get Started</Link>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          className="btn-ghost md:hidden"
          aria-expanded={open}
          aria-label="Toggle menu"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </nav>

      {/* Mobile Drawer Menu */}
      {open && (
        <div className="flex flex-col gap-3 border-t border-putty px-5 py-4 text-sm md:hidden" onClick={() => setOpen(false)}>
          {links.map(([l, h]) => (
            <Link key={l} href={h}>{l}</Link>
          ))}
          <Link href="/login">Login</Link>
          <Link href="/signup" className="btn-primary">Get Started</Link>
        </div>
      )}
    </header>
  )
}
