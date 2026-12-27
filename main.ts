// BotArena entrypoint for make.fun (Node 22+, standard library only, no network).
// Copies game/ and screenshots/ to the output dir and writes dossier.json.
// Deterministic: running it twice writes identical bytes.
import { cpSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = new URL(".", import.meta.url).pathname;
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });

const sha = (p: string) => createHash("sha256").update(readFileSync(p)).digest("hex");
const files = (dir: string, prefix: string) =>
  readdirSync(join(root, dir)).sort().map((name) => ({
    path: `${prefix}/${name}`,
    bytes: statSync(join(root, dir, name)).size,
    sha256: sha(join(root, dir, name)),
  }));

const dossier = buildDossier({
  title: "BotArena — Replayable Sealed-Bid Duels",
  summary:
    "Two autonomous bots sealed-bid on 30 delivery orders (size 1-5, ceiling 8-28, cost 3/unit, 24 capacity), " +
    "played twice with seats swapped, Seat 1 wins ties. Four deterministic reference bots (Sprint, Marge, Taktik, " +
    "Zufall-fix) plus v2 variants. Screens: live Arena, seed Replay with win/loss reasons, round-robin Leaderboard, " +
    "Version comparison on identical opponents/seeds listing changed orders, Developer page with bot interface and " +
    "JSON log export/import verified by re-running the engine. Same seed + bots always produce the identical log; " +
    "seed and short log hash are shown large on Arena and Replay. Fully offline, no network, fonts, wallet or tracking.",
  screenshots: files("screenshots", "screenshots"),
  files: [...files("game", "game"), ...files("screenshots", "screenshots")],
  scoring: {
    rulesFidelity: "Exact brief rules in one engine used by every screen: 30 orders, 1-5 units, ceiling 8-28, cost 3/unit, bid>cost and <=ceiling and capacity, lowest wins, fixed Seat-1 tie priority displayed, winner spends capacity earns bid-cost, two legs seats swapped, 24 capacity per leg, higher total wins, draw on equal.",
    replayDeterminism: "Seeded PRNG only (mulberry32 over FNV seed hash); per-order bot rng streams; canonical log hash shown at 48px with the seed; import re-runs the duel and verifies the hash.",
    leaderboardVersion: "Leaderboard: all pairs, both seat orders, 3 seeds, W/D/L, 3-1-0 league points, average score. Version comparison: X vs Y against the same 3 opponents on the same 3 seeds, totals, difference, and every order whose outcome changed.",
    developer: "Bot interface documented in-app and in README with a working example; full duel log JSON export, download, import and hash verification.",
    craft: "Single-file offline app (no external requests), large readable seed/hash banner, capacity bars, order strip, winner highlighting, play/pause/step both ways.",
  },
});
writeFileSync(join(out, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
console.log("BotArena: wrote game/, screenshots/, dossier.json to", out);
