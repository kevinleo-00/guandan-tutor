# Canonical Guandan ruleset (v1)

The single source of truth for what the app teaches. The rules engine (`src/rules/`) and every lesson must agree with this file. If they disagree, this file wins, and changing it needs owner sign-off.

Guandan has regional variants. v1 teaches the widely used standard rules and leaves out house variants. Where a variant is common, a lesson may mention it in one sentence, but the engine implements only what is written here.

**Official source (owner decision, 2026-12-27):** where this file was silent or ambiguous, it follows China's official competition rules, 《竞技掼蛋竞赛规则（试行）》 (Competitive Guandan Rules, trial edition), approved by 国家体育总局棋牌运动管理中心 (the General Administration of Sport's Chess and Card Sports Administration Center), preface dated 2022-09-08, 10 chapters and 57 articles, published by 人民体育出版社 (ISBN 9787500962250). It is the newest official edition we could find. Citations like "Art. 10.3" refer to it. We read it in two public reprints: [52hrtt](https://www.52hrtt.com/klln/n/w/info/F1702965842341), which follows the book layout including the preface and the penalty paragraphs, and [lingti](https://hy.lingti.com/rules/jingji-guandan-2022), which has all 57 articles but leaves out Art. 3.8. The official text calls the finishing places 上游 / 二游 / 三游 / 下游. This app uses the everyday names 头游 / 二游 / 三游 / 末游, which mean the same places.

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
| N-card bomb | 4 to 10 cards of one rank (8 natural cards plus up to 2 wild cards) (Art. 3.8). |
| Straight flush | 5 consecutive ranks of one suit (same sequence rules as straights). |
| Joker bomb | all 4 jokers. |

Bomb order, low to high:

`4-card bomb < 5-card bomb < straight flush < 6-card bomb < 7 < 8 < 9 < 10-card bomb < joker bomb` (Art. 4.2(二))

- Bombs of the same size compare by rank (card strength order, so a level-card bomb beats an A bomb) (Art. 4.2(一)3).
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

- Players who empty their hands are ranked in order: **first out (头游)**, **second out (二游)**, **third out (三游)**, **last (末游)**. The deal ends when three players are out, or as soon as both players on one team are out (Art. 8.1.4).
- **First and second on one team (双下):** the deal stops at once, and the two players still holding cards are not ranked against each other. They are together **双下 (both down)**: there is no third out, and for tribute both count as last (Art. 2.10, Art. 8.1.4, Art. 10.3). Art. 7.1.3 confirms they are unranked: after a 双下 the next deal's first draw goes to the player just after the first-out player, not to a last player.
- Only the team of the first-out player moves up (Art. 2.12):
  - partner second out: +3 levels
  - partner third out: +2 levels
  - partner last: +1 level
- The next deal is played at the level the first-out player's team just reached (Art. 2.14). The first deal of a match is played at 2.
- A level never goes above A, and A must be played: a team cannot skip past A (Art. 2.13 "A级必打").

## Winning the match

- **Getting past A (过A):** a team whose level is A wins the match when, in a deal played at A, one of its players is first out and the partner is **not** last, so first+second or first+third (Art. 2.13, Art. 12.1).
- **Both teams at A:** either team wins the match by getting past A in that deal; it does not matter which team set the level. Art. 2.13 limits getting past A to 打A级的一方 (the side playing level A): "过A是指打A级的一方一家为上游，其搭档不是下游". When both teams are at A and the deal is at A, both sides are playing A, so either can get past A. The text has no clause for this case, so this is our reading.
- A team at A that wins a deal played at the other team's lower level does not win the match. It cannot go above A, so it plays the next deal at A.
- **No "three failed attempts at A" rule:** the official rules have no limit on attempts at A and no drop back to 2 (no such clause in Art. 2, 8 or 12). Some local events add one. The app mentions only that variants exist.
- **Match length:** official matches are always limited by time or by number of deals, and the higher level wins when the limit is reached (Art. 12). The app teaches the open-ended form, where the match ends when a team gets past A (Art. 12.1).

## Tribute (from the second deal on)

- **Single tribute (单贡):** the last player (末游) of the previous deal gives their single strongest card to the previous first-out player (头游). Wild cards (hearts level cards) are never given as tribute (Art. 10.2).
- **First out and last are partners:** single tribute is still paid. The last player gives tribute to their own partner, and the partner returns a card, in the usual way (Art. 10.2 names the last player and the first-out player with no exception for partners; Art. 2.12 confirms this finish, "搭档下游，升一级"). This is our literal reading, because the text has no clause that addresses partners directly.
- **Double tribute (双贡):** when one team took first and second, both 双下 players give tribute. The first-out player takes the stronger tribute card, and the first-out player's partner takes the weaker one (Art. 10.3).
- **Double tribute with equal cards:** tribute goes clockwise. Each payer gives to the winner sitting clockwise from them, which is the player just before them in turn order (their 上家) (Art. 10.3 "若牌点相同，则按顺时针方向进贡").
- **Return tribute (还贡):** each player who receives a tribute gives back one card of rank 10 or lower to the player who paid them. If every card in their hand is above 10, they give back their smallest card (Art. 10.2, Art. 10.3).
  - Edge cases (the official text leaves these open, so this is our reading): any card whose face rank is 10 or lower may be returned, including a level card and the wild card. If no such card exists, the smallest card is returned. In a double tribute, each of the two returns follows the same rule.
- **Resisting tribute (抗贡)** (Art. 10.4 "下游或双下方在进贡前抓到两个大王"):
  - single tribute: no tribute if **the last player alone** holds both big jokers. The partner's cards don't count.
  - double tribute: no tribute if **the two 双下 players together** hold both big jokers. One each counts.
- **Who leads the first trick:**
  - single tribute: the player who paid it (Art. 10.2).
  - double tribute: the player who paid the first-out player, after the returns. With unequal cards that is whoever gave the stronger card; with equal cards it is the first-out player's 下家, the player who sits just after them in turn order (Art. 10.3).
  - resisted tribute: the previous first-out player (Art. 10.4).
- **First deal:** no tribute. The official rules choose the first leader by a cut card (Art. 7.1.2); the app simplifies this to "a randomly chosen player leads".

## Straight flush

- Any five consecutive ranks of one suit, with no wild cards, are a straight flush, which is a bomb (Art. 3.9 "同花顺：花色相同的顺子"). The engine reads such a run only as a straight flush. The official text has no clause about playing it as a plain straight, so the engine does not offer that reading.
- A run that uses a wild card can be declared as either a straight or a straight flush (Art. 5.2: the wild card is placed at the slot it fills, and the player names the combination when needed).
