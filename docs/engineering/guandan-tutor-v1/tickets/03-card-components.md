# 03: Card components - draw cards in both languages

**What to build:** Reusable `<Card>` and `<CardRow>` components that draw playing cards with HTML plus Tailwind and daisyUI classes: rank, suit symbol, red for hearts and diamonds, distinct small and big jokers, and a clear wild-card marker when a level is given. Screen readers hear the localized card name. Lessons, quizzes and the practice drill all use these.

**Blocked by:** 01

**Design sections:** Proposed architecture (directory layout); Interfaces and data models (card model); Requirements and constraints (phone width, accessibility).

**Write scope:** `src/components/cards/**`

**Verify:**
- `npm run typecheck && npm test -- src/components/cards`

**Status:** ready-for-agent

- [ ] `<Card code={CardCode} level?: Rank size?: 'sm' | 'md' />`: shows the rank and suit symbol (♠ ♥ ♣ ♦). Hearts and diamonds are red. Jokers are drawn distinctly (big joker in color, small joker monochrome) with a localized short label (JOKER / 大王 or 小王). When `level` is given, a level card gets a subtle marker and the wild card (hearts of the level rank) gets a clear "wild" / "配" badge.
- [ ] Accessible: each card has `role="img"` and an `aria-label` from `cardName` in the current locale, with ", wild card" / "，逢人配" appended for a wild card. Suit colors are not the only signal (the symbol is always shown).
- [ ] `<CardRow cards level? caption? overlap?>` lays out cards in a row that wraps or overlaps so 10 cards fit a 360px-wide screen without horizontal scroll. The optional caption sits under the row.
- [ ] Component tests: labels switch with locale; wild-card badge and label only for hearts of the level rank; jokers render their labels.
- [ ] Cute style per DESIGN.md "Visual style": rounded corners, soft shadow, a slight lift on hover or press (none under reduced motion). Suit colors stay high contrast. Built with Tailwind utilities, daisyUI classes and theme colors (for example `badge` for the wild marker); a small CSS file only for the card face if utilities can't express it. No other UI library and no card image assets.
- [ ] Card codes: the small joker is `LJ` ("little joker") and the big joker `BJ`; `SJ` is the jack of spades (DESIGN.md amendment, 2026-12-27).
- [ ] Theme colors: `primary`, `secondary` and `accent` are background-only colors. Text uses the matching `*-content` color or `base-content` (contrast table in STATUS.md).
