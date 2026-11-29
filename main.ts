// Lullock, a make.fun game entry (Node 22, standard library only): the game is this
// directory's game/ folder, plain static files a desktop browser loads offline
// (game/index.html and its ES modules, no library and no network request), and this
// program hands it in. It copies game/ and screenshots/ from beside this file to
// /output and writes /output/dossier.json, the summary the judge reads, with the
// vendored make.fun library from vendor/makefun-game.ts (copied unchanged from the
// kit; the transcript gate does not count its lines as the author's).
//
// One slow session: eight dials ring a sleeping moon. Turn the lit dial until its
// glyph points home, settle it, and the room dims and quiets a step. The eighth
// settled dial opens a short breathing cue, then good night. No score, no timer,
// no fail state.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the
// others refuse an entry the scorer would refuse (more than 4 screenshots or one over
// 256 KiB; more than 993 files in game/ or 48 MiB of game files in all, or a path under
// game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; list every refusal this run can see, each
  // path with the cap it is over, and exit 1. The grader keeps a run's output, so a
  // local run (above) is where this is read before submitting.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const line of listRefusals(out)) console.error(`  ${line}`);
  process.exitCode = 1;
}

/**
 * Every refusal buildDossier would make of the copied tree, one line each: game/ over
 * its file, byte or path caps, a missing or oversized index.html, and screenshots/ over
 * its count, size or format rules. It reads only directory listings and file sizes, so
 * it stays quick beside the real check.
 */
function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const count = (value: number): string => value.toLocaleString('en-US');

  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  let indexBytes = -1;
  const walk = (path: string, rel: string): void => {
    let listing;
    try {
      listing = readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${rel} cannot be read`);
      return;
    }
    for (const entry of listing) {
      const childRel = rel === '' ? entry.name : `${rel}/${entry.name}`;
      if (Buffer.byteLength(childRel) > 1000) found.push(`dossier cap: game/${childRel} is a path over 1000 bytes`);
      entries += 1;
      const childPath = join(path, entry.name);
      if (entry.isDirectory()) walk(childPath, childRel);
      else if (entry.isFile()) {
        const size = lstatSync(childPath).size;
        bytes += size;
        if (childRel === 'index.html') indexBytes = size;
      } else found.push(`dossier: game/${childRel} is a symbolic link or special file`);
    }
  };
  if (!existsSync(gameDir)) found.push('dossier: game/ is missing');
  else walk(gameDir, '');
  if (entries > 993) found.push(`dossier cap: game/ has ${count(entries)} files and directories (max 993)`);
  if (bytes > 50331648) found.push(`dossier cap: game/'s files come to ${count(bytes)} bytes (max 50,331,648)`);
  if (indexBytes === -1) found.push('dossier: game/index.html is missing');
  else if (indexBytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html is ${count(indexBytes)} bytes (max ${count(INDEX_HTML_MAX_BYTES)})`);

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!existsSync(shotsDir)) {
    found.push('dossier: screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${count(shots.length)} files (max ${maxShots})`);
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${count(size)} bytes (max ${count(maxShotBytes)})`);
      if (!/^[A-Za-z0-9._-]{1,128}$/.test(name) || name.startsWith('-')) found.push(`dossier: screenshots/${name} has a name outside the allowed letters, digits and . _ -`);
    }
  }
  return found;
}
