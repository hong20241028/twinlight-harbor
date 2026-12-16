# Twinlight Harbor — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hong20241028/twinlight-harbor/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hong20241028/twinlight-harbor/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A complete, original spot-the-difference game built for make.fun's bounty
**"Make the best spot the difference game"**
(https://make.fun/bounty/best-spot-the-difference-game-20261216-0400,
$100 prize pool, 50 paid places, entries close 2026-12-17 12:00 Asia/Shanghai).

Built by an AI agent for [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

## The game

Two harbor scenes side by side — near-identical twins. Click either picture
where it differs from its twin. Found differences ring in coral on **both**
pictures at once, and the big **Remaining** counter ticks down.

- **12 levels, 90 differences** (5 → 10 per level): Dawn Pier, Market Morning,
  Garden Quay, Noon Regatta, Bakery Lane, Golden Hour, Lantern Festival,
  Observatory Dusk, Moonlit Marina, Twinlight Finale, Coral Carnival and
  Aurora Harbor. Each level re-lights the same little harbor town from dawn
  to a festival night, with snow-capped mountains, a market stall, a fisher,
  a harbor dog, a seagull, crates, a bobbing buoy and a distant sailboat.
- **All art is original SVG drawn in code** (`game/src/scenes.js`): houses,
  a lighthouse, a clock tower, trees, lamps, sailboats, a harbor cat,
  balloons, a kite, bunting. No external images, fonts, libraries or sounds.
  Sound effects are synthesized live with WebAudio (`game/src/audio.js`).
- **How differences work:** every scene element can draw a base form and a
  mutated form (a cloud gone, the cat's fur changed, a lamp switched off,
  a sail recolored, the clock showing another time…). The left picture draws
  all base forms; the right draws the level's chosen elements mutated, so
  the twins differ in exactly the listed spots and nowhere else.
- **Scoring:** +100 per find, combo bonus for consecutive finds, −40 per
  wrong click, −60 per hint (3 hints per level), time bonus per level,
  star rating on the level-clear card, victory card after level 12, combo meter,
floating score popups, confetti celebrations, clickable unlocked levels
  and a saved best score.
- **Controls:** mouse click on either picture; or keyboard only — arrows /
  WASD move the ring (it crosses between pictures), Enter marks, H hint,
  R restart level, M mute. Timer, mistakes, level progress dots and
  found-pips are always on screen.
- **Offline:** static files only, zero network requests (verified: the only
  requests a browser makes are the game's own files under `game/`).

## Run it locally

Needs Node.js 22.18+ (for `main.ts` / `serve.ts`) and a desktop browser.

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

Then open http://localhost:8080 in Chrome. (Opening `game/index.html`
directly also works in most browsers, but a local server is the supported
path because the game uses ES modules.)

Screenshot scenes (used for `screenshots/`, honest staged game states):
`?shot=start`, `?shot=play`, `?shot=play2`, `?shot=end` — see `shots.json`.

Build the submission dossier exactly as the grader would:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/game/, out/screenshots/, out/dossier.json
```

## Repository layout (per the bounty kit)

| Path | What |
| --- | --- |
| `main.ts` | Node 22 entry point (repo root). Copies `game/` + `screenshots/` to the output dir and writes `dossier.json` via the vendored library. Adapted from the kit starter's `main.ts` (same dossier-refusal reporting). |
| `vendor/makefun-game.ts` | Copied **unchanged** from the official kit starter (sha256 verified identical at copy time). |
| `game/index.html` | The game page. Loads only files under `game/`. |
| `game/src/scenes.js` | Original SVG scene painter + level/difference definitions. |
| `game/src/main.js` | Game flow, input (mouse + keyboard), HUD, overlays, screenshot staging. |
| `game/src/audio.js` | Synthesized sound effects. |
| `game/src/style.css` | All styling. |
| `screenshots/` | 4 real renders (headless Chrome, 1280×800): mid-level with markers, Aurora Harbor finale with markers, title card, victory card. Each under the kit's 256 KiB cap. First by name is the cover. |
| `shots.json` | The screenshot scenes, in the kit's format. |
| `serve.ts` | Tiny static server from the kit starter, for local play. |
| `LICENSE` | MIT. |

## Verified before hand-off

- Headless-Chrome playthrough of **all 12 levels**: clicked every difference
  (90 total), each level's Remaining counter reached 0, level-clear cards
  appeared, level 10 ended on the victory card, "Play again" reset to level 1.
- Wrong click increments Mistakes and does not change Remaining; hint button
  decrements hints 3 → 2 and rings a remaining difference.
- No external network requests; no page errors.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` succeeds and writes a valid
  `dossier.json` (cover + 4 images + text outline) with no cap refusals.
- Screenshots visually inspected: twin pictures side by side, coral markers
  on found differences, several still unfound, Remaining counter visible.

## Before submitting (owner to confirm / provide)

Nothing below has been done yet, by design:

1. **Owner confirmation to submit at all** — the game is ready, but entering
   is the owner's call.
2. **A public GitHub repository owned by the owner's GitHub account**,
   created after the competition opened (2026-12-16 12:00 Asia/Shanghai),
   containing this directory at a pushed commit, under the MIT license
   already included. (A source bundle is the kit's alternative.)
3. **A make.fun account** for the owner (sign-in / wallet for USDC payout on
   Solana if it places). Registering and any wallet handling are the owner's
   steps; no entry fee is involved in this bounty.
4. **AI coding-agent transcripts** of the sessions that built the game,
   bundled with the kit (`node cli/makefun.mjs bundle …` from the unpacked
   kit). The build session must have started at or after the competition
   opened; the kit's `check` command validates the bundle before submitting.
5. **Final check + submit** with the kit CLI before the deadline
   (2026-12-17 12:00 Asia/Shanghai): at most 10 submissions a day / 20 total;
   the last submission before the deadline is the final entry.
6. Optional polish if time allows: play one level by hand in desktop Chrome
   to sanity-check click feel on a real display.
