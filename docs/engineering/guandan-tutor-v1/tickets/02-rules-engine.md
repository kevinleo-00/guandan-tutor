# 02: Rules engine - classify combinations and decide what beats what

**What to build:** The pure rules engine that implements RULES.md: it classifies any set of cards at a given level into every valid combination (including wild-card readings) and decides whether one combination beats another and why. It also adds the content cross-check test, so every lesson card example labelled with a combination is proven correct. After this ticket, the content can't teach a wrong example without CI failing.

**Blocked by:** 01

**Design sections:** Interfaces and data models (rules engine); State ownership and invariants (cards block invariant); Testing strategy (rules engine, content).

**Write scope:** `src/rules/**`, `src/content/examples.test.ts`

**Verify:**
- `npm run typecheck && npm test -- src/rules src/content/examples.test.ts`

**Status:** ready-for-agent

- [ ] Public API exactly per DESIGN.md: `ComboType`, `Combo`, `isWild`, `cardStrength`, `classify`, `isBomb`, `beats`, `compare` with `BeatReason`, `comboName` (bilingual combo names using GLOSSARY.md terms). No React or DOM imports.
- [ ] Table-driven tests through the public API only, one table per RULES.md section: card strength with the level rank moved above A; every combination shape, valid and invalid (joker pair vs mixed jokers, full house with joker pair, A-low and A-high sequences, no wrap, wrong lengths); following rule (same type and length only); bomb order including straight flush between 5- and 6-card bombs, same-size bombs by rank, level-card bomb above A bomb, joker bomb on top; wild cards filling any non-joker slot, wild card not substituting a joker, wild-card bombs up to 10 cards, wild-filled straight flush; ambiguous wild readings return every distinct reading.
- [ ] The level card sits in its natural slot inside sequences (for example at level 5, 3-4-5-6-7 is a straight and compares below 4-5-6-7-8).
- [ ] `classify` of up to 10 cards with 2 wild cards runs in under 50 ms in the test environment.
- [ ] `src/content/examples.test.ts` walks every lesson block. For every `cards` block with a `combo` label, the label is one of `classify(cards, level ?? '2')` types, or `classify` returns `[]` for `'invalid'`. For every quiz whose cards are present, the cards are valid codes. It passes on the stub content and keeps passing as content tickets land.
- [ ] `ComboType` is defined in `src/cards`. `src/rules` must `export type { ComboType } from '../cards'` and never redeclare it (DESIGN.md amendment, 2026-12-27).
