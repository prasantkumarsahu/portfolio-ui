# Portfolio

Personal portfolio of Prasant Kumar Sahu, built with [Next.js](https://nextjs.org) and
Tailwind CSS and deployed on Vercel. Visitors can ask an AI assistant about my work, sign
in to like and comment on blog posts, keep their chats, and send me a message.

The backend is a separate FastAPI app, [`portfolio-api`](https://github.com/prasantkumarsahu/portfolio-api),
at `api.prasantkumarsahu.com`.

## Stack

- **Next.js 16** (App Router, Turbopack): every page is prerendered; the home page's
  GitHub activity refreshes daily
- **Tailwind CSS 4**: design tokens in `src/app/globals.css`, light and dark themes
- **Supabase Auth**: visitor sign-in with GitHub, Google, or email and password
- **Vercel AI SDK** (`@ai-sdk/react`): the chat panel, streaming answers from the API
- **unified + Shiki**: Markdown blog posts with highlighted code; **feed**: RSS
- **zod**: post front matter; **Vitest**: unit tests

```
Browser ──────────────── static pages ◀── Vercel (this repo)
   │  sign in ──────────▶ Supabase Auth
   │  token + requests ─▶ api.prasantkumarsahu.com (portfolio-api, FastAPI) ─▶ Supabase Postgres
   │                                                                       └─▶ Gemini
```

## Pages

| Route | Content |
| --- | --- |
| `/` | Hero, highlighted projects, GitHub activity, contact |
| `/projects`, `/projects/[slug]` | All projects with filters; one page per project in `src/data/projects.ts` |
| `/experience` | Roles and certifications |
| `/skills` | Skills and the AI work used in production |
| `/blog`, `/blog/[slug]` | Posts from `src/content/blog/`, with likes and comments |
| `/contact` | Contact details and a form that goes to my inbox |
| `/inbox` | Messages from the contact form (owner only, enforced by the API) |
| `/rss.xml`, `/sitemap.xml`, `/robots.txt`, `/og.png` | Feed, SEO files and the social card |
| `/assistant-profile.md` | What the assistant knows, built from `src/data/` and read by the API |

## Content

Everything on the site lives in `src/data/`: `site.ts` (name, availability, contact),
`projects.ts`, `experience.ts`, `skills.ts` and `ai.ts`. The assistant's knowledge is built
from the same files (`src/lib/profile.ts`), so editing the data updates both.

Blog posts are Markdown files in `src/content/blog/`; the file name is the URL. Each starts
with front matter (`title`, `description`, `pubDate`, optional `updatedDate` and `tags`).
Set `draft: true` to keep a post out of the built site, feed and sitemap; drafts still show
in `npm run dev`, marked as drafts.

## Visitor accounts

Sign-in runs in the browser with Supabase (`src/lib/supabase/client.ts`,
`src/components/account/`). Every per-visitor feature calls the API with the visitor's
access token (`src/lib/api.ts`); the site has no server code of its own for them. The API
checks the token, so the owner-only inbox is protected there, not by hiding the page.

In Supabase, the **Site URL** and **Redirect URLs** (Authentication → URL Configuration)
must include the site, `http://localhost:3000/**` and Vercel preview URLs, and the GitHub
and Google providers need their OAuth apps, with callback
`https://<project>.supabase.co/auth/v1/callback`.

## "Ask about me" chatbot

The panel (`src/components/chat/`) opens from any `[data-chat-open]` element and streams
answers from the API's `/chat`, which runs Gemini with retries on a backup model. Signed-in
visitors' chats are saved and restored when they sign in again. Those triggers link to
`/contact`, so they still work without JavaScript.

## Development

Requires Node 22 or newer.

```sh
cp .env.example .env.local   # fill in the Supabase URL and publishable key
npm install
npm run dev                  # http://localhost:3000
```

To work on the API too, run `portfolio-api` on port 8000 and set
`NEXT_PUBLIC_API_URL=http://localhost:8000`.

| Command | Action |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run typecheck` | Generate route types and type-check |
| `npm test` | Unit tests |
| `npm run build` | Production build |
| `npm start` | Serve the production build |

CI (`.github/workflows/ci.yml`) runs the type check, tests and build on every pull request.

## Deployment

Vercel builds the site from `main`. Environment variables (see `.env.example`):

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: visitor sign-in
- `NEXT_PUBLIC_API_URL`: optional, defaults to `https://api.prasantkumarsahu.com`
- `SITE_URL`: the public URL, for canonical links, the sitemap, the RSS feed and social
  cards (on Vercel it falls back to the production domain)

A scheduled workflow triggers a rebuild every 6 hours to keep the GitHub activity current
(needs the `VERCEL_DEPLOY_HOOK` repository secret).
