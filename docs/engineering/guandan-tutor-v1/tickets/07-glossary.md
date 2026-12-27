# 07: Glossary - every term in both languages

**What to build:** A glossary page that lists every Guandan term from GLOSSARY.md (game, cards and levels, combinations, finishing and tribute) with its English name, Chinese name and a short definition in the current language. Terms are grouped by section and the page is easy to scan on a phone.

**Blocked by:** 01, 04 (the e2e test opens the glossary from the header nav)

**Design sections:** Interfaces and data models (content: GlossaryEntry); State ownership and invariants (content invariants).

**Write scope:** `src/content/glossary.ts`, `src/pages/GlossaryPage.tsx` (+ `GlossaryPage.test.tsx`), `e2e/glossary.spec.ts`

**Verify:**
- `npm run typecheck && npm test -- src/content src/pages/GlossaryPage && npm run build && npx playwright test e2e/glossary.spec.ts`

**Status:** ready-for-agent

- [ ] `glossary.ts` contains every game term in the root GLOSSARY.md (skip the "App" section), grouped into its sections, with definitions written natively in both languages. Each entry sets its `group`; keep the content tests green.
- [ ] The page shows each entry with both names always visible (in English mode "Wild card · 逢人配", in Chinese mode "逢人配 · Wild card") and the definition in the current locale. Section headings are localized. Built from daisyUI components (for example `list` or `card` rows), no custom CSS.
- [ ] Component test: both orders, and every entry rendered.
- [ ] `e2e/glossary.spec.ts`: open from the nav in both languages; no horizontal scroll at 360px.
- [ ] `document.title`: `GlossaryPage` calls `useDocumentTitle(...)` from ticket 04 with a localized page title (ticket 04 owns the hook and the suffix).
- [ ] Theme colors: `primary`, `secondary` and `accent` are background-only colors. Text uses the matching `*-content` color or `base-content` (contrast table in STATUS.md).
