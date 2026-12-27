# Canonical Guandan ruleset (v1)

The single source of truth for what the app teaches. The rules engine (`src/rules/`) and every lesson must agree with this file. If they disagree, this file wins, and changing it needs owner sign-off.

Guandan has regional variants. v1 teaches the widely used standard rules (the same core as common tournament rules) and leaves out house variants. Where a variant is common, a lesson may mention it in one sentence, but the engine implements only what is written here.

## Table

- 4 players in 2 teams. Partners sit opposite each other.
- Play goes counterclockwise.
- 2 standard decks plus all 4 jokers: 108 cards. Each player is dealt 27.

## Levels and the level card

- Each team has a **level**. Both teams start at 2. Levels run 2, 3, ... 10, J, Q, K, A.
- Every deal is played at one level: the level of the team that won the previous deal. The first deal is played at 2.
- The 8 cards of the current level's rank are **level cards**.
- The 2 **hearts** level cards are **wild cards**. A wild card can stand in for any card except a joker. It can also be played as an ordinary level card.

## Card strength (singles, pairs, triples, full houses, same-size bombs)

From low to high:

`2 < 3 < 4 < 5 < 6 < 7 < 8 < 9 < 10 < J < Q < K < A < level card < small joker < big joker`

The level rank is taken out of its normal slot and placed above A. Suits never matter for strength.

## Combinations

| Combination | Shape | Notes |
| --- | --- | --- |
| Single | 1 card | Any card. |
| Pair | 2 cards of one rank | Two small jokers or two big jokers form a pair. One small and one big joker do not. |
| Triple | 3 cards of one rank | No joker triples. |
| Full house | a triple plus a pair | Compared by the triple only. The pair may be a joker pair (two small or two big). |
| Straight | exactly 5 consecutive ranks | No jokers. A can be low (A-2-3-4-5) or high (10-J-Q-K-A). No wrapping (Q-K-A-2-3 is invalid). |
| Tube | exactly 3 consecutive pairs | For example 3-3-4-4-5-5. A low or high as for straights. No jokers. |
| Plate | exactly 2 consecutive triples | For example 3-3-3-4-4-4. A low or high as for straights. No jokers. |

**Sequences (straight, tube, plate)** use natural order `A(low) 2 3 ... K A(high)`. The level card sits in its natural slot inside a sequence, not above A. A sequence is compared by its highest card in natural order, so A-2-3-4-5 is the lowest straight and 10-J-Q-K-A the highest.

**Following a play:** a non-bomb combination can only be beaten by a stronger combination of the same type and the same number of cards, or by any bomb.

## Bombs

| Bomb | Shape |
| --- | --- |
| N-card bomb | 4 to 10 cards of one rank (8 natural cards plus up to 2 wild cards). |
| Straight flush | 5 consecutive ranks of one suit (same sequence rules as straights). |
| Joker bomb | all 4 jokers. |

Bomb order, low to high:

`4-card bomb < 5-card bomb < straight flush < 6-card bomb < 7 < 8 < 9 < 10-card bomb < joker bomb`

- Bombs of the same size compare by rank (card strength order, so a level-card bomb beats an A bomb).
- Straight flushes compare by highest card in natural order.
- Any bomb beats any non-bomb combination.

## Wild cards in combinations

- A wild card may fill any non-joker slot of any combination, including bombs and straight flushes.
- A set of cards that includes wild cards may be readable as more than one combination. The player chooses the reading. The engine returns all valid readings.

## A trick

1. The leader plays any combination.
2. Going counterclockwise, each player either plays a stronger combination (see the following rule above) or passes.
3. A player who passed may play later in the same trick if their turn comes again.
4. When all other active players pass in a row, the last player to play wins the trick and leads the next one.
5. **Partner takes the lead (接风):** if the trick winner has already played all their cards, their partner leads next.

## End of a deal

- Players who empty their hands are ranked in order: **first out (头游)**, **second out (二游)**, **third out (三游)**, **last (末游)**. The deal ends when only one player still holds cards, or when both players on one team are out.
- The team of the first-out player wins the deal and moves its level up:
  - partner second out: +3 levels
  - partner third out: +2 levels
  - partner last: +1 level
- A level never goes above A.

## Winning the match

- A team at level A wins the match by winning a deal played at A where the partner of the first-out player is **not** last (so first+second or first+third).
- The "three failed attempts at A" rule and other variants are out of scope for v1.

## Tribute (from the second deal on)

- **Single tribute:** the last player of the previous deal gives their single strongest card to the previous first-out player. Wild cards (hearts level cards) are never given as tribute.
- **Double tribute (双下):** when both players of one team were third and last, both give tribute. The stronger tribute card goes to the first-out player, the other to the second-out player.
- **Return tribute (还贡):** each player who receives a tribute gives back one card of rank 10 or lower to the player who paid them.
- **Resisting tribute (抗贡):** if the paying side holds both big jokers between them, no tribute is paid.
- **Who leads:** the player who gave tribute leads the first trick (in double tribute, whoever gave the stronger card). If tribute was resisted, the previous first-out player leads.
- In the first deal there is no tribute; a randomly chosen player leads.
