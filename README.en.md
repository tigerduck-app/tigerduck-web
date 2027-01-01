<div align="center">
<a href="https://tigerduck.app/">
  <img width="2000" src="https://github.com/user-attachments/assets/cf6a1d18-a348-4b83-adfd-81c6dc82855f" alt="TigerDuck Banner"/>
</a>
<br>

[![License](https://img.shields.io/github/license/tigerduck-app/tigerduck-web?style=for-the-badge)](LICENSE)
[![React](https://img.shields.io/badge/React-19-087EA4?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)

[![Website](https://img.shields.io/badge/Website-tigerduck.app-FFCC00?style=for-the-badge)](https://tigerduck.app)

[繁體中文](README.md) | **English**
</div>

## Overview

The official website of TigerDuck, [tigerduck.app](https://tigerduck.app).  
It introduces the app, links to every download and publishes the privacy policies.

### Home page
- The phone is a working simulator of the app; the feature names in the introduction switch its screen
- The app icon falls as the page scrolls, bounces off titles, buttons and cards, and can be caught and thrown with the mouse
- Shows the current version in every store

### Downloads and contributors
- `/download` offers the App Store, Google Play, F-Droid and TestFlight, ordered for the visitor's device
- `/contributors` lists the contributors of all projects and can be filtered by role

### Privacy policies and help
- iOS, macOS, Android, F-Droid and the website each have their own privacy policy with only what applies to them
- Pages about deleting an account and about TigerSync

### Every page
- Traditional Chinese and English, light and dark mode, and support for reduced motion
- `?embed=1` hides the navigation and the footer, for display inside the apps

<br/>

## Development Setup

### Prerequisites
- Node.js 22.18 or later (the tests run TypeScript directly)
- npm

### Getting started
```bash
git clone https://github.com/tigerduck-app/tigerduck-web.git
cd tigerduck-web

npm install
npm run dev          # http://localhost:5173
```

Google Analytics runs only on tigerduck.app, so no `.env` is needed locally.

### Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development server |
| `npm run typecheck` | Type check |
| `npm test` | Unit tests |
| `npm run build` | Type check, build into `dist/`, and give each page its own HTML and Markdown |
| `npm run preview` | Preview the build |
| `npm run cf:preview` | Build and preview in the Workers runtime, with the redirects of `public/_redirects` |

### Deployment
The website is a static single-page application served by Cloudflare Workers Static Assets, without server code.  
Cloudflare builds and deploys `main` after every merge; the configuration is in [`wrangler.jsonc`](wrangler.jsonc).

## Where to Change Things

| Content | Location |
|---------|----------|
| Website copy (Chinese and English) | `src/lib/messages.ts` |
| Privacy policies | `src/lib/privacy/zh.ts`, `src/lib/privacy/en.ts` |
| Delete Account, TigerSync | `src/lib/deleteAccount.ts`, `src/lib/tigerSync.ts` |
| Store, GitHub and contact addresses | `src/lib/constants.ts` |
| Redirects (`/download/apple`, `/feedback`, `/discord` and others) | `public/_redirects` |
| Colors, spacing and typography | `src/styles/tokens.css` |
| The screens in the phone | [web-simulator](https://github.com/tigerduck-app/web-simulator) |
| App icon | The backend's `/v4/app-icons` names the current one; small copies are in `src/assets/app-icons/` |

GitHub Actions updates these files on a schedule. Do not edit them by hand:

| File | Updated | Written by |
|------|---------|------------|
| `src/data/versions.json` | Every 6 hours | `scripts/sync-versions.mjs` |
| `src/data/contributors.json` | Every Monday | `scripts/sync-contributors.mjs` |

## Project Structure

```
tigerduck-web/
├── index.html                 # Entry: link previews, fonts, analytics and the first theme
├── public/                    # Redirects, share image and third-party notices
├── scripts/                   # Sync scripts for versions and contributors, `prerender.mjs` for each page's HTML and Markdown, unit tests
├── src/
│   ├── App.tsx                # Picks the page for the address
│   ├── pages/                 # Home, downloads, contributors, privacy policy, Delete Account, TigerSync
│   ├── components/
│   │   ├── hero/, sections/   # The parts of the home page
│   │   ├── phone/             # Places the app simulator
│   │   ├── FallingDuck.tsx    # The falling icon; its physics are in lib/rigid.ts
│   │   ├── DocPage.tsx        # Layout and contents list of the policy and help pages
│   │   └── liquid-glass/      # A component kit, copied verbatim, for the buttons' transition
│   ├── hooks/                 # Language, theme, routing and embedded mode
│   ├── lib/                   # Copy, policies, routing and shared logic
│   ├── data/                  # Generated versions and contributors
│   ├── assets/                # Font and app icons
│   └── styles/                # Design tokens and component styles (td-*)
└── wrangler.jsonc             # Cloudflare Workers configuration
```

The path alias `@/*` maps to `src/*`.

## Related Projects

| Project | Content |
|---------|---------|
| [tigerduck-app](https://github.com/tigerduck-app/tigerduck-app) | The iOS, macOS and watchOS app |
| [tigerduck-app-android](https://github.com/tigerduck-app/tigerduck-app-android) | The Android and Wear OS app |
| [tigerduck-backend](https://github.com/tigerduck-app/tigerduck-backend) | The backend, `api.tigerduck.app` |
| [web-simulator](https://github.com/tigerduck-app/web-simulator) | The app simulator in the phone on the home page |
| [web-share](https://github.com/tigerduck-app/web-share) | The page behind share links, `share.tigerduck.app` |

## Contributing
PRs and issues are welcome!

Before submitting, please make sure that
1. `npm run typecheck`, `npm test` and `npm run build` pass
2. You have looked at the page at desktop and phone width (375px), in light and dark mode
3. Chinese and English are updated together; tests check that both languages of the policy and help pages match
4. Your branch is named `feat/your-feature` or `fix/your-fix`, and the PR targets `main`
5. Your code follows the conventions in [AGENTS.md](AGENTS.md)

## License
This project is licensed under the [GNU Affero General Public License v3.0](LICENSE).  
Third-party components and fonts are listed in [`public/third-party-notices.txt`](public/third-party-notices.txt).
