# Agent notes

This is a **Vite + React + TypeScript** SPA, deployed to **Cloudflare Workers Static Assets** (no server runtime).

## Stack

- React 19 + TypeScript (strict)
- Vite 6
- Wrangler 3 / Workers Static Assets
- Design tokens + plain CSS in `src/styles/`
- The phones (`src/components/phone/`) are the app's simulator, `<tigerduck-simulator>` of
  https://github.com/tigerduck-app/web-simulator, loaded from simulator.tigerduck.app. The site gives it a place and
  a screen to show (`SCREENS` in `FeaturesSection.tsx`); how the app looks and behaves is changed there, not here
- The liquid-glass kit (`src/components/liquid-glass/`, from liquidglass.onemorethink.dev) is copied
  verbatim; customize it through props and classes only. It needs `@ui-sdk/core` and `@ui-sdk/react`.
  It is used for one effect: the links of the hero, the final call (stores and
  GitHub) and the download page play its `sweepPage` before they open (`src/lib/linkSweep.ts`,
  loaded on demand); they must stay real links. Store links on the site go through `/download/apple` and `/download/android`
  (`public/_redirects`), never straight to a store; likewise `/feedback` for the feedback form and `/discord`

- The icon that falls down the home page is `src/components/FallingDuck.tsx` over the small physics of `src/lib/rigid.ts`
  (tested in `scripts/rigid.test.mjs`): it leaves `[data-duck="home"]` in the hero and ends at `[data-duck="dock"]` in the
  closing call. What it lands on is the list `SOLID`; a new section adds its titles and cards there
- The app's icon is `src/components/AppIcon.tsx` everywhere: it asks `https://api.tigerduck.app/v4/app-icons` for the
  current default and shows the small copy in `src/assets/app-icons/`, or the API's own picture for an icon without one.
  For a new icon: `cwebp -q 86 -resize 320 320 rounded.png -o src/assets/app-icons/<Name>.webp`
- The pictures over the reasons (`WhyArt.tsx`) follow the app: the Live Activity of the Apple app and the reminder as the
  backend words it (`server/push/notification_copy.py`)
- `src/data/contributors.json` and `src/data/versions.json` (the version each store has now) are written by
  `scripts/sync-*.mjs`, which the workflows of the same names run on a schedule; do not edit them by hand
- The privacy policies are `src/lib/privacy/`, one text per language with what differs per platform; the contact
  address is `CONTACT_EMAIL` in `src/lib/constants.ts`

- `scripts/prerender.mjs`, the last step of `npm run build`, writes for readers that run no scripts (most AI crawlers, a
  search engine's first look): `dist/<page>.html` with the page's own title, description, address, Discord card and its
  Chinese text, which stays out of sight while scripts run; `dist/<page>.md` and `dist/en/<page>.md`; `llms.txt` and
  `sitemap.xml`. The pages are the list `PAGES` in `src/prerender.tsx`: a new route needs its line there, and its first
  render must work without a `window`
- `public/_headers` names the page of each Markdown file as the one to index, and keeps shared class tables (`/T/...`),
  which carry a student ID, out of search engines. `/T/` addresses never go into the sitemap or `llms.txt`
- A request that says `Accept: text/markdown` gets a page's Markdown at its own address, by two URL rewrite rules of the
  Cloudflare zone; the README of https://github.com/tigerduck-app/wiki has them. A new page needs its address in the second
- `public/.well-known/` has a skill that tells an AI agent how to read the site, and the lists agents look for it in; after
  a change to it, `npm test` names its new digest. `src/lib/webmcp.ts` lets an agent in the visitor's browser read the pages

## Conventions

- Path alias: `@/*` → `src/*`
- The name TigerDuck, where it stands as a name (bar, hero, footer, download page, `og-image.png`), is set in Jua:
  class `td-wordmark`. The font file holds those nine letters only
- All visible class names use the `td-*` prefix (mirrors the design bundle)
- Inline styles are acceptable for one-off layout — design tokens (`var(--td-*)`) are the source of truth for colors/spacing/typography
- No global state; sections are pure presentational components

## Out of scope (intentionally removed from the previous Next.js iteration)

- next.js, opennext, next-intl, react-three-fiber, playwright
- Tailwind: the kit's components carry its classes, but only the kit's sweep is used, which needs none
- Server-side rendering — this is a static SPA; the build only adds the text of each page to its HTML

## Things to keep working

- Build: `npm run build` produces `dist/` consumable by Wrangler Static Assets
- Type-check: `npm run typecheck` must pass
- The `tigerduck.app/*` route mapping in `wrangler.jsonc` is load-bearing
