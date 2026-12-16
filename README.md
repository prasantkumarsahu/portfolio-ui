# Portfolio

Personal portfolio of Prasant Kumar Sahu, built with [Astro](https://astro.build) and
Tailwind CSS and deployed on Vercel. It includes an AI "Ask about me" assistant that
answers visitors' questions from the portfolio's own content.

## Stack

- **Astro 7**: static pages, with one on-demand route (`/api/chat`) on the Vercel adapter
- **Tailwind CSS 4**: design tokens in `src/styles/global.css`, light and dark themes
- **React 19**: only for the chat panel, loaded as an island
- **Vercel AI SDK** (`ai`, `@ai-sdk/google`, `@ai-sdk/react`): streaming chat with Google Gemini
- **zod**: request validation; **Vitest**: unit tests; **astro check**: type checking

## Pages

| Route | Content |
| --- | --- |
| `/` | Hero, highlighted projects, GitHub activity, contact |
| `/projects` | All projects with filters |
| `/projects/[slug]` | One page per project, generated from `src/data/projects.ts` |
| `/experience` | Roles and certifications |
| `/skills` | Skills and the AI work used in production |
| `/contact` | Contact details and availability |
| `/blog` | Blog posts, newest first |
| `/blog/[slug]` | One page per post in `src/content/blog/` |
| `/rss.xml` | RSS feed of published posts |

## Content

Everything on the site lives in `src/data/`: `site.ts` (name, availability, contact),
`projects.ts`, `experience.ts`, `skills.ts` and `ai.ts`. The chatbot's knowledge is built
from the same files (`src/lib/chat/instructions.ts`), so editing the data updates both.

Blog posts are Markdown files in `src/content/blog/`; the file name is the URL. Each starts
with front matter (`title`, `description`, `pubDate`, optional `updatedDate` and `tags`).
Set `draft: true` to keep a post out of the built site, feed and sitemap; drafts still show
in `npm run dev`, marked as drafts.

## "Ask about me" chatbot

```
ChatPanel.tsx (useChat) ──POST /api/chat──▶ zod validation ─▶ rate limit ─▶ streamText (Gemini)
     ▲                                                                            │
     └──────────────────────── streamed UI message chunks ◀───────────────────────┘
```

- **Client:** `src/components/chat/`: a slide-in dialog opened by any `[data-chat-open]`
  element (the header's "Ask about me" button, project pages). Those elements link to
  `/contact`, so they still work without JavaScript. The conversation is kept in
  `sessionStorage` while the visitor moves between pages.
- **Server:** `src/pages/api/chat.ts`: checks the request's origin, rate-limits by IP
  (`src/lib/rate-limit.ts`), validates the body (`src/lib/chat/schema.ts`), sends only the
  latest messages to the model, caps the answer length, and streams the reply back.
- **Model:** Gemini `gemini-3.5-flash-lite` on the free tier by default; set `GEMINI_MODEL`
  to change it. If Gemini is overloaded, before or partway through an answer, the request
  is retried on `GEMINI_BACKUP_MODEL` (`gemini-3.6-flash` by default). Switching to another provider is a change to `src/pages/api/chat.ts` only.
- **Safety:** the system prompt keeps answers to the portfolio's content and tells the
  model to ignore instructions hidden in visitors' messages; answers render as Markdown
  without raw HTML.

The in-memory rate limit is per serverless instance, so treat it as burst protection.
The Gemini free tier has its own daily request quota; once it's used up, the chat shows a
"try again" message until the quota resets. Keep the Google project **without billing
linked** so usage can never be charged.

## Development

Requires Node 22 or newer.

```sh
cp .env.example .env   # add GOOGLE_GENERATIVE_AI_API_KEY to try the chat locally
npm install
npm run dev            # http://localhost:4321
```

| Command | Action |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run check` | Type-check Astro, TypeScript and React files |
| `npm test` | Unit tests |
| `npm run build` | Production build |
| `npm run preview` | Preview the build |

CI (`.github/workflows/ci.yml`) runs the check, tests and build on every pull request.

## Deployment

Vercel builds the site from `main`. Set these environment variables in the Vercel project:

- `GOOGLE_GENERATIVE_AI_API_KEY`: required for the chat
- `GEMINI_MODEL`: optional, defaults to `gemini-3.5-flash-lite`
- `GEMINI_BACKUP_MODEL`: optional, used for retries, defaults to `gemini-3.6-flash`
- `SITE_URL`: the public URL, for canonical links, the sitemap, the RSS feed and social cards (on Vercel it falls back to the production domain)

A scheduled workflow triggers a rebuild every 6 hours to keep the GitHub activity current
(needs the `VERCEL_DEPLOY_HOOK` repository secret).
