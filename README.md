# Emberfall Duels

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Leo123-asd/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Leo123-asd/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original elemental card game built with Muse for the
[make.fun](https://make.fun) bounty "Make the best card game".
It plays offline in a desktop browser from its own static files — no
network requests, no external assets, no build step. Cards are drawn
procedurally on one canvas; sound is synthesized with WebAudio.

You are the challenger. Across the felt sits the **Pyre Warden**, an AI
duelist. Both hands are face-up — this is a duel of open information, so
every play is a read on the cards you can already see.

## How to play

Open `game/index.html` in desktop Chrome (or any modern browser) and
click **PLAY**.

- Both duelists start at **30 HP** with a **24-card deck** and a 5-card
  hand. The Warden's hand is shown face-up at the top; yours is at the
  bottom.
- **Energy** starts at 3, grows by 1 each round up to 8, and refills
  every round. As the challenger you get **+1 energy** each round,
  because the Warden plays second with your board in view.
- **Click a card** (or press **1–5**) to play it. Creatures fill your
  three battle slots in order, so play order chooses their slots. Click
  a creature you already played to recall it and refund its cost.
- **Specials cast immediately**: **Aegis Ward** (cost 2) gains 6 shield,
  **Mend** (cost 2) heals 4 HP, **Surge** (cost 0) grants +2 energy.
- Press **END TURN** (or **Enter**). The Warden answers, then paired
  slots clash. The element cycle **Ember > Thorn > Storm > Tide >
  Ember** grants **+2 power** (gold badge); the stronger card wins its
  slot and the margin wounds the losing duelist. Unopposed cards strike
  HP directly. Shield absorbs damage first.
- Reduce the Warden to 0 HP before it does the same to you.

The Warden counters your elements when it can, heals when hurt and
shields against a big board — but it is proud, and about a third of its
plays are merely decent. A good read beats it.

## Layout

- `game/index.html` — the page; `game/src/` holds the modules:
  `cards.js` (card pool and element cycle), `state.js` (match rules),
  `ai.js` (the Warden), `render.js` (canvas table and cards),
  `audio.js` (synthesized sound), `main.js` (input and turn flow).
- `main.ts` — the make.fun entry program: copies `game/` and
  `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
  `dossier.json` with the vendored library in `vendor/makefun-game.ts`.
- `screenshots/` — title screen, mid-duel table, victory and defeat.

## Run the entry program

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22 or newer; no dependencies.
