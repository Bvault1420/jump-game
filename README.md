# JumpGame — TikTok for Mini-Games

A web platform to discover, create, and play bite-sized games in a scrollable feed.

## Day 1 — Project Skeleton

Three main areas:

- **Feed** (`/`) — browse all games
- **Create** (`/create`) — create new games (placeholder)
- **Profile** (`/profile`) — your account and games (placeholder)

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4

## Project Structure

```
/app              → Pages (Feed, Create, Profile)
/app/create       → Create page
/app/profile      → Profile page
/components       → Reusable UI (Navbar, GameCard)
/lib              → Shared utilities
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start development server |
| `npm run build` | Production build         |
| `npm run start` | Start production server  |
| `npm run lint`  | Run ESLint               |
