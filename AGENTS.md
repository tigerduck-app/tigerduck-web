# Agent notes

This is a **Vite + React + TypeScript** SPA, deployed to **Cloudflare Workers Static Assets** (no server runtime).

## Stack

- React 19 + TypeScript (strict)
- Vite 6
- Wrangler 3 / Workers Static Assets
- Design tokens + plain CSS in `src/styles/` for the site
- Tailwind CSS v4 (through `@tailwindcss/vite`) is used **only** for the liquid-glass kit and the phone mock:
  its theme and utilities are imported in the phone's own stylesheet, never Tailwind's preflight, and
  nothing else on the site uses Tailwind classes
- The liquid-glass kit (`src/components/liquid-glass/`, from liquidglass.onemorethink.dev) is copied
  verbatim; customize it through props and classes only. It needs `@ui-sdk/core` and `@ui-sdk/react`.
  Outside the phone it is used for one effect: the links of the hero, the final call (stores and
  GitHub) and the download page play its `sweepPage` before they open (`src/lib/linkSweep.ts`,
  loaded on demand); they must stay real links. Store links on the site go through `/download/apple` and `/download/android`
  (`public/_redirects`), never straight to a store
- The phone mock's icons are the iOS app's SF Symbols (approved by xinshou, 2026-12-12): see
  `docs/phone-icons.md`, and `swift scripts/render-sf-symbols.swift` to render them again

## Conventions

- Path alias: `@/*` → `src/*`
- All visible class names use the `td-*` prefix (mirrors the design bundle)
- Inline styles are acceptable for one-off layout — design tokens (`var(--td-*)`) are the source of truth for colors/spacing/typography
- No global state; sections are pure presentational components

## Out of scope (intentionally removed from the previous Next.js iteration)

- next.js, opennext, next-intl, react-three-fiber, playwright
- Tailwind anywhere outside the liquid-glass kit and the phone mock
- All server-side rendering — this is a static SPA

## Things to keep working

- Build: `npm run build` produces `dist/` consumable by Wrangler Static Assets
- Type-check: `npm run typecheck` must pass
- The `tigerduck.app/*` route mapping in `wrangler.jsonc` is load-bearing
