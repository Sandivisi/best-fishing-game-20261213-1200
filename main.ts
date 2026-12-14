// Sunrise Reel hand-in program.
//
// Copies the playable game and its screenshots from this repository
// into the output directory (MAKEFUN_OUTPUT_DIR when set, otherwise
// /output), then writes dossier.json there with the kit's own
// buildDossier so the grader sees exactly the bytes it rebuilds.
// The output directory may be a mount, so it is only ever created
// (recursively) and filled — never removed. Running twice writes
// byte-identical output.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  for (const part of ['game', 'screenshots']) {
    cpSync(join(repoRoot, part), join(outputDir, part), { recursive: true });
  }
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 256 * 1024 },
    game_max_files: 993,
    game_max_bytes: 48 * 1024 * 1024,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Sunrise Reel handed in to ${outputDir} (dossier ${dossier.length} bytes)`);
}

handIn();
