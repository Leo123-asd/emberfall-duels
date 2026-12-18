// Emberfall Duels — make.fun bounty entry program (Node 22).
//
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the vendored make.fun library (vendor/makefun-game.ts,
// copied byte-for-byte from the official kit starter), exactly as the
// starter's main.ts does. In the grader sandbox the repository is read-only
// at /bot (this file's directory) and the only writable output is /output;
// MAKEFUN_OUTPUT_DIR stands in for /output outside the grader, exactly as
// in the starter. Never default the output to a path inside the repository:
// it is read-only in the grader, so that fails before anything is written.
// Locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The game: an original open-information elemental card duel against an
// AI duelist. Both hands are face-up; energy grows 3→8 and refills each
// round (the player gets +1 to offset the AI playing second). Play
// creatures into three slots, cast Shield / Mend / Surge specials, then
// paired slots clash — the element cycle Ember > Thorn > Storm > Tide >
// Ember grants +2 power, the slot winner's margin wounds the loser, and
// unopposed cards strike HP directly. Mouse + keyboard, fully offline
// from game/index.html with no network request.

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const botDir: string = dirname(fileURLToPath(import.meta.url));
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function ensureDir(dir: string): void {
  mkdirSync(dir, { recursive: true, mode: 0o755 });
}

/** Copy a directory tree as fresh writable files (dirs 0755, files 0644). */
function copyTree(srcDir: string, dstDir: string): void {
  ensureDir(dstDir);
  const entries = readdirSync(srcDir, { withFileTypes: true })
    .filter((e) => e.isFile() || e.isDirectory())
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const src = join(srcDir, entry.name);
    const dst = join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyTree(src, dst);
    } else {
      writeFileSync(dst, readFileSync(src), { mode: 0o644 });
    }
  }
}

ensureDir(outDir);
copyTree(join(botDir, "game"), join(outDir, "game"));
copyTree(join(botDir, "screenshots"), join(outDir, "screenshots"));

// The scorer's own caps, as in the kit starter's main.ts.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, caps));
  console.log(`emberfall-duels: wrote game/, screenshots/, dossier.json to ${outDir}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
