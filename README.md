[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/yudi04cod/aica-lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/yudi04cod/aica-lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Aica Lullock

Lullock is a bedtime puzzle for switching off — an entry for make.fun's **Lullock: the bedtime puzzle that dims you to sleep** competition. Eight small dials ring a sleeping moon. Turn the lit dial slowly with the arrow keys (or drag it) until its glyph points home, then press Space or click to settle it. Every settled dial dims the room a little and quiets the soft hum a little. When the eighth dial settles, the session closes on three slow breaths — in, out — and then good night.

There is no score, no timer, no fail state and no fast action: the whole point is a calm wind-down for an adult switching off.

## Play it

Serve `game/` with any static server and open `index.html` in desktop Chrome. No install, no network — every script, sound and image is a file under `game/` (the hum and the chime are synthesized in the browser with WebAudio).

## Run it

`main.ts` (Node 22 standard library only, no network) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Referral code: `38m33ybw`
