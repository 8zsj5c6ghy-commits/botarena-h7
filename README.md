# BotArena — Replayable Sealed-Bid Duels

Entry for the make.fun bounty "Build BotArena: a replayable duel arena for autonomous bots" ($28 USDC).

## Open the app

Open `game/index.html` in desktop Chrome. No build step, no network: everything
is in that one file. It runs fully offline — no external fonts, scripts, wallet,
login or tracking.

## The discipline: sealed-bid delivery orders

- A duel has exactly **30 delivery orders**. Each needs **1–5 capacity units**
  and pays at most **8–28 points** (the price ceiling).
- Each bot starts a leg with **24 capacity units**.
- On every order both bots see the size, the ceiling and their own remaining
  capacity, and submit one hidden integer bid, or pass.
- A bid is valid only if it is **above cost (3 points per unit)**, **not above
  the ceiling**, and the bot has **enough capacity** left.
- The **lowest valid bid wins**. On equal bids the fixed seat priority decides:
  **Seat 1 wins ties** (shown in the app).
- The winner spends the capacity and earns **bid − cost**.
- The same order sequence is played **twice with seats swapped**, each leg
  starting at 24 capacity. Higher total wins; equal totals are a draw.

## Screens

1. **Arena** — choose bot A, bot B and a seed; play order by order with both
   bids, the winner, capacity left and running score; play / pause / step
   forward / step back.
2. **Replay** — open any finished duel from its seed, step through every order
   (buttons or slider), with why each order was won or lost. Seed and the short
   duel-log hash are shown large.
3. **Leaderboard** — round-robin of all reference bots (each pair, both seat
   orders, seeds 7/42/2026): wins, draws, losses, league points (3/1/0) and
   average score.
4. **Version comparison** — version X vs version Y against the same three
   opponents on the same seeds; totals, the difference, and every order where
   the result changed.
5. **Developer** — the bot interface, plus JSON export / download / import of a
   full duel log. Import re-runs the duel and verifies the log hash.

## Built-in bots (deterministic)

- **Sprint** — bids barely above cost to win volume. (v2 skips thin late orders)
- **Marge** — bids for margin, near the ceiling. (v2 slightly keener)
- **Taktik** — adapts to remaining capacity and orders left. (v2 spends earlier)
- **Zufall-fix** — seeded pseudo-random bids from a fixed seed stream.

## Determinism

Same seed + same two bots ⇒ exactly the same duel log, byte for byte. Only a
seeded PRNG (mulberry32 over an FNV seed hash) is used; each bot gets its own
per-order rng stream. The replay screen shows the seed and a short hash of the
canonical log; importing a log re-runs the engine and checks the hash.

## Bot interface / adding a bot

A bot is a plain JavaScript function receiving the visible state and returning
an integer bid or `null` to pass. It must be deterministic (no `Math.random()`,
clock or network); use the supplied seeded `rng` for pseudo-randomness.

```js
// state = { orderIndex, ordersLeft, size, ceiling, cost, capacity,
//           opponentCapacity, score, opponentScore, seat, leg, seed, rng }
function myBot(state) {
  if (state.capacity < state.size) return null;
  const margin = state.ceiling - state.cost;
  if (margin <= 0) return null;
  return state.cost + Math.max(1, Math.floor(margin / 3));
}
```

Add it to the `BOTS` array in `game/index.html`:
`{ id:'mybot', name:'MyBot', desc:'…', fn:myBot }` — it then appears in every
selector. Invalid bids (≤ cost, > ceiling, over capacity, non-integer) are
treated as a pass by the engine.

## Build the submission output

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22+, standard library only. Writes `out/game/`, `out/screenshots/` and
`out/dossier.json`. Run it twice: both runs write identical bytes.

## License

MIT — see `LICENSE`.

[![make.fun](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![make.fun rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/8zsj5c6ghy-commits/botarena-h7/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![make.fun reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/8zsj5c6ghy-commits/botarena-h7/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
<!-- botarena-h7 -->
