# 06: Practice drill - "can this beat that?"

**What to build:** A practice page with endless generated questions. It shows the current level, the combination on the table and "your play", and asks "Can it beat it?". After the learner answers Yes or No, it shows right or wrong, both combination names, and a one-line reason from the rules engine. A session score counts correct answers out of the total.

**Blocked by:** 02, 03, 04 (the e2e test uses the header language switch)

**Design sections:** Interfaces and data models (practice drill, rules engine); State ownership and invariants (drill session); Testing strategy.

**Write scope:** `src/features/practice/**`, `src/pages/PracticePage.tsx` (+ `PracticePage.test.tsx`), `e2e/practice.spec.ts`

**Verify:**
- `npm run typecheck && npm test -- src/features/practice src/pages/PracticePage && npm run build && npx playwright test e2e/practice.spec.ts`

**Status:** ready-for-agent

- [ ] `generateQuestion(rng)` per DESIGN.md. Over many seeded runs, both answers are common (each at least 30%), and bombs, wild cards, different-type and different-length cases all appear. Every generated `onTable` and `play` is a valid `classify` reading of its cards. `answer` and `reason` always come from `compare`.
- [ ] Page: level badge ("Level: 7" / "本局级牌：7"), two labelled `<CardRow>`s with `level`, Yes/No buttons, then feedback with combo names (`comboName`), a localized `BeatReason` sentence, and "Next question" / "下一题". Score shown as "3 / 5".
- [ ] Built from daisyUI components (`badge` for the level, `btn` for Yes/No, `alert` for feedback, `stat` for the score). Feedback shows Mimi `cheer` or `oops` with encouraging copy; a streak of 5 correct answers in a row calls `celebrate()` (no animation under reduced motion).
- [ ] A short intro line links to the combinations and bombs lessons.
- [ ] Keyboard accessible; feedback announced with `aria-live`.
- [ ] Every `BeatReason` has a bilingual sentence in `src/features/practice/strings.ts`.
- [ ] Tests: generator distribution and validity with a seeded rng; page grading for right and wrong answers in both locales (inject a fixed question).
- [ ] `e2e/practice.spec.ts`: answer 3 questions; the score updates; switching language keeps the current question and score.
- [ ] Card codes: the small joker is `LJ` ("little joker") and the big joker `BJ`; `SJ` is the jack of spades (DESIGN.md amendment, 2026-12-27).
- [ ] `document.title`: `PracticePage` calls `useDocumentTitle(...)` from ticket 04 with a localized page title (ticket 04 owns the hook and the suffix).
- [ ] Theme colors: `primary`, `secondary` and `accent` are background-only colors. Text uses the matching `*-content` color or `base-content` (contrast table in STATUS.md).
