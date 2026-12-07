import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Logo from '@/components/Logo'

const features = [
  ['Smart Image Analysis', 'Upload and preview images, then detect objects, people, scenes, colors and tags.'],
  ['AI Caption Generation', 'Short, medium or detailed captions in natural, creative or professional styles. Regenerate and edit freely.'],
  ['Customize & Translate', 'Accessibility alt text, social-ready captions and translation into ten languages, one click to copy.'],
  ['Caption History', 'Every analysis is saved to your account. Search, favorite, edit, copy or delete.'],
]

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="overflow-hidden">
        {/* Hero Section */}
        <section id="home" className="mx-auto max-w-7xl px-5 pt-12 pb-20 lg:pt-16 lg:pb-28">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Hero Content */}
            <div className="settle lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-putty/70 bg-wash px-3.5 py-1 text-xs font-medium text-charcoal/80 shadow-xs mb-6 animate-pulse-subtle">
                <span className="text-sage animate-spin-slow">✦</span>
                <span>AI Powered • Image Caption Generator</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-semibold leading-[1.15] text-charcoal tracking-tight">
                Give every picture a story.
              </h1>

              <p className="mt-5 text-base sm:text-lg leading-relaxed text-charcoal/80 max-w-lg">
                Turn your images into meaningful, natural captions with AI-powered visual understanding.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/signup" className="btn-primary px-6 py-3 text-base shadow-sm transform hover:-translate-y-0.5 transition-all">
                  Upload Image
                  <svg className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
                <Link href="#features" className="btn-ghost px-6 py-3 text-base hover:border-sage/40 transition-all">
                  Learn More
                </Link>
              </div>
            </div>

            {/* Right Hero UI Preview Mockup */}
            <div className="relative settle lg:col-span-7" style={{ animationDelay: '.15s' }}>
              {/* Floating Top Right Badge */}
              <div className="absolute -top-4 right-4 z-20 flex items-center gap-2 rounded-full border border-putty bg-gallery/95 px-3.5 py-1.5 text-xs font-medium text-charcoal shadow-md backdrop-blur animate-float-badge">
                <span className="text-sage animate-pulse">✦</span>
                <span>Analyzed with Groq AI</span>
              </div>

              {/* Main App UI Preview Card */}
              <div className="relative rounded-2xl border border-putty bg-gallery p-4 sm:p-6 shadow-xl animate-float">
                <div className="grid gap-5 md:grid-cols-12">

                  {/* Internal Mockup Sidebar */}
                  <div className="hidden sm:flex md:col-span-3 flex-col gap-4 border-r border-putty/50 pr-4">
                    <div className="flex items-center gap-2 font-serif text-lg font-semibold text-charcoal pb-2 border-b border-putty/40">
                      <span className="grid h-6 w-6 place-items-center rounded bg-sage text-xs text-wash font-serif">P</span>
                      <span>Pictelle</span>
                    </div>

                    <nav className="flex flex-col gap-1 text-xs">
                      <div className="flex items-center gap-2 rounded-md bg-peach/40 px-2.5 py-1.5 font-medium text-charcoal">
                        <svg className="w-3.5 h-3.5 text-charcoal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        Home
                      </div>
                      <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-charcoal/70 hover:bg-linen">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        Analyze
                      </div>
                      <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-charcoal/70 hover:bg-linen">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        History
                      </div>
                      <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-charcoal/70 hover:bg-linen">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.684a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                        Favorites
                      </div>
                      <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-charcoal/70 hover:bg-linen">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Profile
                      </div>
                    </nav>
                  </div>

                  {/* Middle Image Column */}
                  <div className="relative md:col-span-4 flex flex-col justify-center">
                    <div className="relative overflow-hidden rounded-xl border border-putty/60 shadow-sm">
                      <img
                        src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800&auto=format&fit=crop"
                        alt="Lake dock at sunset preview"
                        className="h-64 sm:h-72 w-full object-cover"
                      />
                    </div>

                    {/* Floating Image Analyzed Badge */}
                    <div className="absolute -bottom-3 -left-2 z-10 flex items-center gap-2 rounded-lg border border-putty bg-gallery p-1.5 pr-3 text-[11px] font-medium text-charcoal shadow-md">
                      <img
                        src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=100&auto=format&fit=crop"
                        alt="thumb"
                        className="h-7 w-7 rounded object-cover"
                      />
                      <span className="flex items-center gap-1 text-sage">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                        Image Analyzed
                      </span>
                    </div>
                  </div>

                  {/* Right Details Panel */}
                  <div className="md:col-span-5 flex flex-col justify-between gap-3">
                    {/* Caption Box */}
                    <div className="rounded-xl border border-putty/50 bg-wash/60 p-3">
                      <div className="flex items-center justify-between text-xs text-charcoal/70 mb-1">
                        <span className="font-medium text-charcoal">Generated Caption</span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-sage cursor-pointer hover:underline">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Copy
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-charcoal/90">
                        A peaceful lake surrounded by mountains with a wooden dock leading into the calm water during a beautiful sunset.
                      </p>

                      <div className="mt-2 flex items-center gap-1">
                        <span className="rounded px-2 py-0.5 text-[10px] text-charcoal/60 bg-gallery border border-putty/40">Short</span>
                        <span className="rounded px-2 py-0.5 text-[10px] font-medium bg-peach text-charcoal shadow-xs">Medium</span>
                        <span className="rounded px-2 py-0.5 text-[10px] text-charcoal/60 bg-gallery border border-putty/40">Detailed</span>
                      </div>
                    </div>

                    {/* Image Insights */}
                    <div className="space-y-1.5 text-xs">
                      <p className="font-medium text-charcoal text-[11px] border-b border-putty/30 pb-1">Image Insights</p>
                      
                      <div className="flex items-start gap-2">
                        <span className="text-sage text-xs">🔺</span>
                        <div>
                          <p className="text-[10px] text-charcoal/60">Objects</p>
                          <p className="text-[11px] text-charcoal">Dock, lake, mountains, trees</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <span className="text-sage text-xs">🌅</span>
                        <div>
                          <p className="text-[10px] text-charcoal/60">Scene</p>
                          <p className="text-[11px] text-charcoal">Nature, sunset, lakeside</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <span className="text-sage text-xs">🏷️</span>
                        <div>
                          <p className="text-[10px] text-charcoal/60">Tags</p>
                          <p className="text-[11px] text-charcoal/80">landscape, nature, water, mountain, sunset</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <span className="text-sage text-xs">🎨</span>
                        <div>
                          <p className="text-[10px] text-charcoal/60">Dominant Colors</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            {['#E5C1A7', '#5A6956', '#2F3431', '#94A3B8', '#C8A97E', '#D8D1C7'].map((c) => (
                              <span key={c} className="h-3 w-3 rounded-full border border-putty" style={{ backgroundColor: c }} />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <span className="text-sage text-xs">👤</span>
                        <div>
                          <p className="text-[10px] text-charcoal/60">People</p>
                          <p className="text-[11px] text-charcoal">Not detected</p>
                        </div>
                      </div>
                    </div>

                    {/* More Options Bar */}
                    <div className="rounded-xl border border-putty/50 bg-gallery p-2 flex items-center justify-between text-[11px]">
                      <span className="font-medium text-charcoal/80 pl-1">More Options</span>
                      <div className="flex items-center gap-1.5 text-charcoal/70">
                        <span className="flex items-center gap-1 rounded bg-wash px-1.5 py-0.5 border border-putty/40 text-[10px]">
                          <span>🖼️</span> Alt Text
                        </span>
                        <span className="flex items-center gap-1 rounded bg-wash px-1.5 py-0.5 border border-putty/40 text-[10px]">
                          <span>💬</span> Social Caption
                        </span>
                        <span className="flex items-center gap-1 rounded bg-wash px-1.5 py-0.5 border border-putty/40 text-[10px]">
                          <span>🌐</span> Translate
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="border-y border-putty bg-gallery py-20">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="max-w-lg text-3xl font-semibold font-serif">Everything a picture needs to be understood</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {features.map(([t, d]) => (
                <div key={t} className="rounded-lg border border-putty bg-wash p-6">
                  <h3 className="text-xl font-semibold font-serif">{t}</h3>
                  <p className="mt-2 text-charcoal/80 text-sm leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="mx-auto max-w-3xl px-5 py-20">
          <h2 className="text-3xl font-semibold font-serif">Why Pictelle exists</h2>
          <p className="mt-4 leading-7 text-charcoal/85">
            Pictelle joins computer vision with natural language so a photograph can be described the way a thoughtful person would describe it. We built it because most images online carry no words at all: they are hard to search, hard to share, and invisible to people who rely on screen readers.
          </p>
          <p className="mt-4 leading-7 text-charcoal/85">
            Photographers use it to write captions faster, teams to publish accessible content, and anyone to keep a searchable archive of their pictures in their own language.
          </p>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-putty bg-gallery">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-6 sm:py-7 md:grid-cols-3">
          <div>
            <Logo />
            <p className="mt-2 max-w-xs text-xs sm:text-sm text-charcoal/75">AI image captions, alt text and translations.</p>
          </div>
          <nav className="flex flex-col gap-1.5 text-xs sm:text-sm" aria-label="Footer">
            <Link href="/#home" className="hover:text-sage transition-colors">Home</Link>
            <Link href="/#features" className="hover:text-sage transition-colors">Features</Link>
            <Link href="/#about" className="hover:text-sage transition-colors">About</Link>
          </nav>
          <div className="flex flex-col gap-1.5 text-xs sm:text-sm text-charcoal/50">
            <span>Privacy (coming soon)</span>
            <span>Terms (coming soon)</span>
          </div>
        </div>
        <p className="py-2.5 text-center text-[11px] sm:text-xs text-charcoal/60">
          © {new Date().getFullYear()} Pictelle. All rights reserved.
        </p>
      </footer>
    </>
  )
}
