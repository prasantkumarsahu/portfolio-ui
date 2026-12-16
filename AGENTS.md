## Development

Start the dev server with `npm run dev` (http://localhost:3000). The backend lives in the
separate `portfolio-api` repo (FastAPI); point the site at a local copy with
`NEXT_PUBLIC_API_URL=http://localhost:8000` in `.env.local`.

Before finishing a change, run `npm run typecheck`, `npm test` and `npm run build`.

## Structure

- `src/app/`: App Router pages, metadata routes (sitemap, robots, RSS, social card) and
  `/assistant-profile.md`, which the API's chatbot answers from
- `src/components/`: React components; client components are marked `"use client"`
- `src/data/`: all site content; `src/content/blog/`: Markdown posts
- `src/lib/`: blog loading and rendering, SEO helpers, the API client and Supabase sign-in

Pages are static. Anything per-visitor (sign-in, likes, comments, saved chats) runs in the
browser and talks to the API with the visitor's Supabase token.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
