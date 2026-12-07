# Pictelle

**Give every picture a story.**

Pictelle is a full-stack AI image analysis, captioning, and creative storytelling web application built with Next.js (App Router), Tailwind CSS, SQLite, and Groq Vision AI. Upload an image to extract visual insights, craft tone-tailored captions and accessibility alt text, translate captions into 10 languages, generate image-grounded stories, and organize everything in a personal library.

---

## Features

- **Smart Image Analysis (`/dashboard/analyze`)**
  - Upload JPG, PNG, or WEBP images (up to 15 MB, automatically resized client-side).
  - Detects visible objects, scene context, dominant color hex codes, keyword tags, and people presence.
  - Generates customizable primary captions across 3 lengths (`short`, `medium`, `detailed`) and 3 styles (`natural`, `creative`, `professional`), plus accessibility alt text and social captions.
  - Edit captions inline, regenerate variations, favorite, save to history, or copy with one click.

- **Caption Studio (`/dashboard/caption-studio`)**
  - Generate targeted outputs (`Alt Text`, `Social Caption`, `Short Description`, `Detailed Description`) in 5 distinct tones (`Natural`, `Creative`, `Professional`, `Friendly`, `Storytelling`).

- **StoryFrame (`/dashboard/storyframe`)**
  - Turn analyzed images into creative narratives (`Short`, `Medium`, `Long`) across 5 tones (`Warm`, `Creative`, `Adventurous`, `Emotional`, `Whimsical`), grounded in detected visual details and saved directly with the analysis.

- **Multi-Language Translation**
  - Translate captions into 10 languages (`Spanish`, `French`, `German`, `Italian`, `Portuguese`, `Hindi`, `Japanese`, `Korean`, `Chinese`, `Arabic`).

- **Library & Favorites (`/dashboard/library`)**
  - Browse, search (by caption, style, tags, or objects), filter favorites, inspect saved details & stories, edit captions, or delete entries.

- **Built-in Auth & Persistence**
  - Self-contained authentication (`bcryptjs` password hashing + `jose` HS256 signed `httpOnly` session cookies) and local SQLite persistence (`data/pictelle.db` via `better-sqlite3`).

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS (`Playfair Display` + `Inter`)
- **Database:** SQLite (`better-sqlite3` with WAL mode)
- **Authentication:** `bcryptjs`, `jose` (JWT `httpOnly` cookies), Next.js `middleware.ts`
- **AI Vision & Text:** Groq Chat Completions API (default model: `qwen/qwen3.8-27b`)

---

## Project Structure

```text
pictelle/
├── app/
│   ├── (auth)/                  # Login, signup, forgot-password, reset-password pages
│   ├── api/
│   │   ├── analyses/            # Create, update, delete saved analyses
│   │   ├── analyze/             # Alias for analyze-image
│   │   ├── analyze-image/       # Multipart image upload & Groq Vision analysis
│   │   ├── auth/[action]/       # Signup, login, logout, forgot, reset endpoints
│   │   ├── caption-studio/      # Tone & type-specific caption generation
│   │   ├── profile/             # User profile & password updates
│   │   ├── storyframe/          # Story generation from image & visual insights
│   │   └── translate/           # Caption translation across 10 languages
│   ├── dashboard/               # Authenticated dashboard, studio, library & profile pages
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                 # Public landing page
├── components/                  # UI components (Analyzer, CaptionStudio, StoryFrame, HistoryList, etc.)
├── lib/
│   ├── ai.ts                    # Groq API client & JSON response parser
│   ├── api.ts                   # Client fetch helper
│   ├── auth.ts                  # Session cookie signing & verification
│   ├── db.ts                    # SQLite schema & queries
│   ├── image.ts                 # Client-side image resizing & base64 conversion
│   └── types.ts                 # Shared TypeScript types & supported languages
├── middleware.ts                # Route protection for /dashboard/* and auth redirects
├── .env.example
├── next.config.js
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 18+ (20+ recommended)
- A [Groq API key](https://console.groq.com/)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and set:
   ```env
   AUTH_SECRET=your_random_32_plus_char_secret   # e.g. output of: openssl rand -base64 32
   GROQ_API_KEY=your_groq_api_key
   # Optional (defaults to qwen/qwen3.8-27b)
   GROQ_MODEL=qwen/qwen3.8-27b
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

---

## Notes & Deployment

- **Database:** Analyses and user accounts are stored locally in `data/pictelle.db`. Because SQLite requires a persistent filesystem, deploy to a VPS, Docker container, or Node server with persistent disk rather than stateless serverless functions.
- **Password Resets:** No external email provider is configured; `/forgot-password` logs reset links directly to the server console.
