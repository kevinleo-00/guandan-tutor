# 08: Content - lessons 1-3 (table and teams, cards and strength, level and wild cards)

**What to build:** The first three lessons, written in both languages: who sits where and the goal of the game; the 108 cards and the strength order; levels, the level card and the wild card. A beginner who reads them can explain why partners sit opposite and which card is strongest at a given level. Content only, no code changes.

**Blocked by:** 01

**Design sections:** Proposed architecture (curriculum rows 1-3); Interfaces and data models (content); State ownership and invariants (content invariants). Rules source: RULES.md sections Table, Levels and the level card, Card strength.

**Write scope:** `src/content/lessons/table-and-teams.ts`, `src/content/lessons/cards-and-strength.ts`, `src/content/lessons/level-and-wild-cards.ts`

**Verify:**
- `npm run typecheck && npm test -- src/content`

**Status:** ready-for-agent

- [ ] Each lesson reads in about 3 minutes (roughly 250-450 English words) and has at least one `cards` or `seating` block, at least one `tip`, and 2-3 `quiz` blocks with explanations.
- [ ] Lesson 1 uses a `seating` block and states the goal (empty your hand early, raise your team's level from 2 to A).
- [ ] Lesson 2 shows the full strength order as card rows (level example at 2) and that suits don't matter.
- [ ] Lesson 3 shows the strength order at another level (for example 7: 7s move above A), shows both hearts level cards as wild cards with `level` set, and states that a wild card cannot stand in for a joker.
- [ ] Every claim matches RULES.md. Terms match GLOSSARY.md in both languages. In English text, a key term's Chinese name appears in parentheses on first use, for example "wild card (逢人配)".
- [ ] Chinese text is written natively (natural 简体中文, not word-for-word translation). English is plain and beginner friendly. Titles and summaries from ticket 01 may be refined.
- [ ] `content.test.ts` passes, and `examples.test.ts` passes if ticket 02 has merged.
- [ ] Card codes: the small joker is `LJ` ("little joker") and the big joker `BJ`; `SJ` is the jack of spades (DESIGN.md amendment, 2026-12-27).
