# Emberfall Duels

A complete, original elemental card game built with Muse for the
make.fun bounty "Make the best card game". It plays offline in a
desktop browser from its own static files — no network requests, no
external assets, no build step. Everything is drawn procedurally on
one canvas; sound is synthesized with WebAudio.

You are the challenger. Across the felt sits the **Pyre Warden**, an
AI duelist. Both hands are face-up — this is a duel of open
information, so every play is a read on the cards you can already see.

## How to play

Open `game/index.html` in desktop Chrome (or any modern browser) and
click **PLAY**.

- Both duelists start at **30 HP** with a **24-card deck** and a
  5-card hand. The Warden's hand is shown face-up at the top; yours
  is at the bottom.
- **Energy** starts at 3, grows by 1 each round up to 8, and refills
  every round. As the challenger you get **+1 energy** each round,
  because the Warden plays second with your board in view. Unspent
  energy does not carry over.
- **Click a card** (or press **1–5**) to play it. Creatures go into
  your three battle slots in order — so the order you play them in
  chooses their slots. Click a card you already played to take it
  back and refund its cost. Hovering raises a hand card; cards you
  cannot afford are dimmed with a red cost gem.
- **Specials cast immediately** instead of taking a slot:
  **Aegis Ward** (cost 2) gains 6 shield, **Mend** (cost 2) heals
  4 HP, **Surge** (cost 0) grants +2 energy this round.
- Press **END TURN** (or **Enter**) when you are done. The Warden
  answers card by card — it counters your elements when it can, heals
  when hurt, and shields against a big board, but it is proud and
  fallible: about a third of its plays are merely decent, not optimal.
- Then the **clash**: paired slots fight. The element cycle
  **Ember > Thorn > Storm > Tide > Ember** grants **+2 power**
  (shown as a gold +2 badge). The stronger card wins its slot and the
  difference wounds the losing duelist; equal power cancels out; an
  **unopposed card strikes HP for its full power**. Shields absorb
  damage before HP.
- Both duelists draw back up to 5 cards (the discard pile reshuffles
  when a deck runs out). First duelist at **0 HP** falls. Victory and
  defeat screens show rounds, final HP and damage dealt, with a
  Play Again button.
- **R** starts a new duel, **M** mutes the synthesized sound.

## The cards

Each deck holds 20 creatures — four elements, from 1-cost sprites to
5-cost 9-power legends (Phoenix, Leviathan, Tempest Titan) — plus
Aegis Ward, two Mends and a Surge. Every card face shows its name,
cost gem, element icon and label, what it beats, and a big power
numeral, so the whole table reads at a glance.

Balance was checked by simulating 60 full games headlessly with a
greedy auto-player: 31 wins, 29 losses, about 7–8 rounds per duel.

## Repository layout

- `game/index.html` — the playable game (single self-contained file).
- `index.html` — the same game at the repository root, for convenience.
- `screenshots/` — renders of the game's deterministic demo poses
  (`game/index.html#shot1` … `#shot4`): title, mid-clash table with
  both hands face-up, victory, defeat.
- `tools/make-screenshots.sh` — regenerate screenshots with headless
  Chrome; `tools/render_screenshots.py` is a no-browser fallback that
  rasterises the game's own drawing code.
- `main.ts` — Node 22 program that copies `game/` and `screenshots/`
  into the output directory and writes `dossier.json`.
- `vendor/makefun-game.ts` — vendored make.fun kit library, unchanged.
- `LICENSE` — MIT.

## Run the entry program

Requires Node.js 22.18 or later (Node runs the TypeScript directly):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `game/`, `screenshots/` and `dossier.json` into the output
directory. In the make.fun grader sandbox the repository is read-only
and the output defaults to `/output` (`MAKEFUN_OUTPUT_DIR` stands in
for it elsewhere, as in the kit starter).

## License

MIT — see `LICENSE`.
