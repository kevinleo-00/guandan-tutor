# Guandan Tutor

A simple web app that teaches beginners how to play Guandan (掼蛋), in Simplified Chinese and English.

## Develop

Needs Node 22 or later.

```sh
npm install
npx playwright install chromium   # once, for the end-to-end tests
npm run dev                       # local dev server
```

| Command             | What it does                                                               |
| ------------------- | -------------------------------------------------------------------------- |
| `npm run typecheck` | TypeScript, strict                                                         |
| `npm run lint`      | ESLint plus a Prettier check (`npm run format` fixes formatting)           |
| `npm test`          | Unit, component and content tests (Vitest)                                 |
| `npm run build`     | Production build to `dist/`, servable from any static host or folder       |
| `npm run size`      | Fails if `dist/` is over 150 KB gzipped JS or 30 KB gzipped CSS            |
| `npm run e2e`       | Builds, then runs Playwright against that build (`E2E_PORT`, default 4173) |
| `npm run check`     | All of the above in order; CI runs this                                    |

## The one rule for text

Every user-visible string is a `Localized` value (`{ en: '...', zh: '...' }` from `src/i18n`), rendered through `t` from `useLocale()`. Never put a bare string literal in the UI. A missing translation is then a type error, and `src/content/content.test.ts` fails on empty strings or Chinese strings with no Chinese characters.

Design docs live in `docs/engineering/guandan-tutor-v1/` (spec, design, the canonical rules in `RULES.md`) and decisions in `docs/adr/`.
