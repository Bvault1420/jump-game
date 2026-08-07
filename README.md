# JumpGame — TikTok for Mini-Games

A web platform to discover, create, and play bite-sized games in a scrollable feed.

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4
- Supabase (Auth + Database)

## Project Structure

```
/app              → Pages (Feed, Create, Profile, Login, Logout)
/app/api/games    → API routes (list, create)
/components       → Navbar, GameCard
/lib              → Supabase clients, getUser, types, database.sql
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Supabase

Copy the example env file and add your keys:

```bash
cp .env.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
```

### 3. Create the database table

Open the Supabase SQL Editor and run the script in `lib/database.sql`.

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Day 5 — AI & Deploy

- **Multi-provider AI** — OpenAI, Groq, Gemini (`lib/ai/`)
- **Real game code generation** — with template fallback on errors
- **Image assets** — DALL-E / Gemini Imagen prep (`POST /api/ai/generate-image`)
- **AI status** — `GET /api/ai/status`
- **Deploy** — see `DEPLOY.md` and `vercel.json`

### AI environment variables

```env
AI_PROVIDER=openai          # optional: force provider
OPENAI_API_KEY=sk-...
GROQ_API_KEY=gsk_...
GEMINI_API_KEY=...
```

## Day 4 Features

- **Likes** — toggle likes per game (`POST /api/likes/toggle`)
- **Comments** — post and list comments per game
- **Ranking** — feed sorted by likes, then date
- **Profiles** — creator display names, stats (total likes/comments)
- **TikTok-style feed** — large cards, animations, Play/View/Like
- **Game viewer** — like & comment while playing

Run the **Day 4 section** in `lib/database.sql` for `likes`, `comments`, and `profiles` tables.

## Day 3 Features

- **AI Game Creator** — form with title, description, game type (runner / clicker / platformer)
- **Dummy generator** — `lib/gameGenerator.ts` (swap with AI API later)
- **Game preview** — `/game/[id]` with code view and Play button
- **Game play** — `/game/[id]/play` runs code in sandboxed iframe
- **Feed & Profile** — Play and View buttons on every game card

## Day 2 Features

- **Auth** — Login, Register, Logout via Supabase
- **Session** — Cookie-based session with middleware refresh
- **Games API** — `GET /api/games/list`, `POST /api/games/create`
- **Feed** — Loads games from Supabase
- **Create** — Form to publish new games (dummy code placeholder)

## Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start development server |
| `npm run build` | Production build         |
| `npm run start` | Start production server  |
| `npm run lint`  | Run ESLint               |

## Deploy

See [DEPLOY.md](./DEPLOY.md) for Vercel deployment and production env vars.
