# 09: Content - lessons 4-5 (combinations, bombs)

**What to build:** The two lessons at the heart of the game, written in both languages: every combination (single, pair, triple, full house, straight, tube, plate) with valid and invalid examples and the following rule; then bombs, straight flushes, the joker bomb and the bomb order. A beginner who reads them can tell whether a set of cards is legal and whether it beats the play on the table. Content only.

**Blocked by:** 01

**Design sections:** Proposed architecture (curriculum rows 4-5); Interfaces and data models (content, `cards` block `combo` label); State ownership and invariants. Rules source: RULES.md sections Combinations, Bombs, Wild cards in combinations.

**Write scope:** `src/content/lessons/combinations.ts`, `src/content/lessons/bombs.ts`

**Verify:**
- `npm run typecheck && npm test -- src/content`

**Status:** ready-for-agent

- [ ] Every combination type has at least one valid `cards` example with its `combo` label. Sequences show A-low and A-high examples and one `'invalid'` wrap example (Q-K-A-2-3). Mixed jokers are shown as `'invalid'` as a pair.
- [ ] The following rule (same type, same number of cards, stronger; or any bomb) is stated with an example of each.
- [ ] The bombs lesson shows a 4-card bomb, a bigger bomb, a straight flush and the joker bomb with `combo` labels, and the full bomb order (for example as a list plus card rows). It includes one wild-card bomb example with `level` set.
- [ ] Each lesson is about 3-4 minutes long, with at least one `tip` and 3 `quiz` blocks (at least one quiz shows cards).
- [ ] Every claim matches RULES.md; terms match GLOSSARY.md; Chinese written natively; the Chinese term in parentheses on first use in English.
- [ ] `content.test.ts` passes, and `examples.test.ts` passes if ticket 02 has merged (the combo labels are checked against the engine).
- [ ] Card codes: the small joker is `LJ` ("little joker") and the big joker `BJ`; `SJ` is the jack of spades (DESIGN.md amendment, 2026-12-27).
