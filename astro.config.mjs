// @ts-check
import { defineConfig, envField } from 'astro/config';
import { loadEnv } from 'vite';

import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

// Public URL of the deployed site (e.g. https://yourname.dev), set in .env or the host's
// environment. Canonical URLs, the sitemap, the RSS feed and absolute social-card URLs need
// it. On Vercel it falls back to the project's production domain, which Vercel sets at build.
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const siteUrl = SITE_URL || (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`);

// https://astro.build/config
export default defineConfig({
  site: siteUrl || undefined,
  trailingSlash: 'ignore',
  // Pages are prerendered; only routes with `prerender = false` (the chat API) run as
  // Vercel Functions.
  output: 'static',
  // The chat may retry on a backup model when Gemini is overloaded; leave room for that
  adapter: vercel({ maxDuration: 60 }),
  integrations: [react()],
  env: {
    schema: {
      // Optional so the site still builds without it; the chat endpoint answers 503 instead.
      GOOGLE_GENERATIVE_AI_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      GEMINI_MODEL: envField.string({ context: 'server', access: 'secret', default: 'gemini-3.5-flash-lite' }),
      // Used for retries when the main model is overloaded (common on the free tier)
      GEMINI_BACKUP_MODEL: envField.string({ context: 'server', access: 'secret', default: 'gemini-3.6-flash' }),
    },
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
