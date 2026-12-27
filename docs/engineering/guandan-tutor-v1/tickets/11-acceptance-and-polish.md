# 11: Acceptance - full bilingual end-to-end pass and visual polish

**What to build:** Proof that the finished app works for a real beginner in both languages, on a phone and on desktop. An end-to-end test goes through the whole course and checks that no English is left in Chinese mode or Chinese UI text in English mode (glossary dual names excepted). A pixel-level visual review then fixes anything that looks wrong.

**Blocked by:** 01, 02, 03, 04, 05, 06, 07, 08, 09, 10

**Design sections:** Requirements and constraints (including Visual style and Phone loading budget); Testing strategy (end to end); Rollout and compatibility.

**Write scope:** `e2e/acceptance.spec.ts`, plus small styling or copy fixes anywhere under `src/` that the review finds (nothing runs in parallel with this ticket). Rules or behavior changes are out of scope; report them instead.

**Verify:**
- `npm run check`

**Status:** ready-for-agent

- [ ] `e2e/acceptance.spec.ts`, run in both locales at 360x780 and 1280x800: home, then lesson 1 through lesson 9 via "Next", answering one quiz per lesson, then practice (answer 2 questions), then glossary. No console errors and no horizontal scroll on any page.
- [ ] Language leak check: in `zh` mode, visible text outside card faces and glossary English names has no run of 3 or more Latin letters except an allowlist (for example "JOKER", "A", "K", "Q", "J"). In `en` mode, no CJK appears outside parenthesized term glosses, glossary entries, and the 中文 switch label.
- [ ] Manual visual review with screenshots of every page in both languages at both widths: alignment, spacing, wrapping of long Chinese and English lines, card rows, focus rings, contrast (WCAG AA). Fix what looks wrong and list the fixes in the PR description.
- [ ] `npm run size` passes and the actual gzipped JS and CSS sizes are reported.
- [ ] Lighthouse mobile run on the production build (`npx lighthouse` against `vite preview` with mobile emulation) scores at least 90 for Performance and Accessibility on the home page and one lesson; the scores are reported.
- [ ] The visual review also checks the cute style is consistent (palette, rounded shapes, mascot placement, encouraging copy in both languages) and that motion stops under `prefers-reduced-motion`.
