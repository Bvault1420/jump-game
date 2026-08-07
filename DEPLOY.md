# Deploy JumpGame

Production deployment guide for Vercel (recommended) or any Node.js host.

## Prerequisites

1. Supabase project with `lib/database.sql` executed (all Day 1–5 sections)
2. Environment variables configured
3. GitHub repository connected to Vercel

## Environment variables

Set these in **Vercel → Project → Settings → Environment Variables**:

### Required

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |

### AI (optional)

| Variable | Description |
|----------|-------------|
| `AI_PROVIDER` | Force provider: `openai`, `groq`, or `gemini` |
| `OPENAI_API_KEY` | OpenAI — chat + DALL-E images |
| `OPENAI_MODEL` | Default: `gpt-4o-mini` |
| `OPENAI_IMAGE_MODEL` | Default: `dall-e-3` |
| `GROQ_API_KEY` | Groq chat API |
| `GROQ_MODEL` | Default: `llama-3.3-70b-versatile` |
| `GEMINI_API_KEY` | Google Gemini chat |
| `GEMINI_MODEL` | Default: `gemini-2.0-flash` |
| `GEMINI_IMAGE_MODEL` | Imagen model id (when enabled) |

Without AI keys, the app uses **dummy game templates** (fully functional).

## Deploy to Vercel

### Option A — Vercel Dashboard

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository
3. Framework preset: **Next.js** (auto-detected)
4. Add environment variables from the table above
5. Click **Deploy**

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

Follow prompts and paste env vars when asked.

## Post-deploy checklist

- [ ] Open production URL — Feed loads
- [ ] Register / Login works (Supabase Auth)
- [ ] Create a game — AI or fallback code
- [ ] Like and comment on a game
- [ ] Play page runs mini-game in iframe

## Supabase Auth redirect URLs

In Supabase → Authentication → URL Configuration, add:

- Site URL: `https://your-domain.vercel.app`
- Redirect URLs: `https://your-domain.vercel.app/**`

## Local production test

```bash
npm run build
npm run start
```

## Troubleshooting

| Issue | Fix |
|-------|-----|
| 503 on API routes | Check Supabase env vars |
| AI always uses templates | Add `OPENAI_API_KEY` or `GROQ_API_KEY` |
| Auth redirect loop | Add Vercel URL to Supabase redirect allowlist |
| Build fails | Run `npm run build` locally first |

## Project structure

- `vercel.json` — Vercel build settings
- `.env.example` — all env var templates
- `lib/ai/` — AI provider integration (server-only)
