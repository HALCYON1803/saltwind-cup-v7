// SALTWIND CUP — the entry program (Node 22, standard library only).
// Repo: HALCYON1803/saltwind-cup-v7. It copies game/ and screenshots/
// from beside this file into /output (or MAKEFUN_OUTPUT_DIR outside
// the grader) and writes the dossier there with the vendored make.fun
// library. Nothing here fetches, builds or downloads: the game is
// plain static files, the screenshots are renders of the game's code.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this competition: the dossier text holds at
// most 160 KiB of source, 4 screenshots of at most 256 KiB each, and the
// game tree stays inside the plain-files limits of the gate.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  const why = err instanceof Error ? err.message : String(err);
  console.error(`main.ts: no dossier.json written: ${why}`);
  process.exit(1);
}
console.log('saltwind-cup-v7: wrote dossier.json into ' + out + ' (4 shots, dusk at the quay)');
