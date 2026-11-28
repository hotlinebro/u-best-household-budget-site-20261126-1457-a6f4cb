// HearthLedger hand-in (Node 22, standard library only).
//
// The site is plain static files under app/: one index.html shell, a
// stylesheet, and small ES modules with one job each — formatting, seed data,
// charts, state, page views, routing. No build step, no network: everything
// the browser needs lives in app/.
//
// This program hands the site in. It copies app/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there
// with the vendored make.fun library, which is also how the scorer rebuilds
// it. vendor/makefun-frontend.ts stays exactly as the kit shipped it.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appDir = join(here, 'app');
const shotsDir = join(here, 'screenshots');

if (!existsSync(join(appDir, 'index.html'))) {
  throw new Error('app/index.html is missing — the site cannot be handed in without it.');
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });
}

// Refuse to hand in screenshots the gate would refuse: at most 4 files,
// each a whole PNG/JPEG under 256 KiB. Failing here, loudly, beats a
// silent gate rejection after submission.
const shotNames = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort()
  : [];
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${shotNames.length}.`);
}
for (const name of shotNames) {
  if (!/\.(png|jpe?g)$/i.test(name)) throw new Error(`screenshot ${name} is not a PNG or JPEG.`);
  const size = statSync(join(shotsDir, name)).size;
  if (size > 262144) throw new Error(`screenshot ${name} is ${size} bytes, over the 256 KiB cap.`);
}

// The scorer's own caps (reference/gate.json): text_max_bytes shapes the
// dossier text; the other limits refuse an entry the scorer would refuse
// (more than 4 screenshots or one over 256 KiB; more than 993 files and
// directories in app/ or 16 MiB of app files — app/ shares /output's own
// 1000-entry cap with screenshots/ and dossier.json, so leave it room).
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);

// Count the whole app/ tree, not just its top level, so the log matches
// what the scorer sees.
function treeBytes(dir) {
  let files = 0;
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      const sub = treeBytes(p);
      files += sub.files;
      bytes += sub.bytes;
    } else if (st.isFile()) {
      files += 1;
      bytes += st.size;
    }
  }
  return { files, bytes };
}
const appTree = treeBytes(appDir);
console.log(`HearthLedger handed in: app/ (${appTree.files} files, ${appTree.bytes} bytes), ` +
  `${shotNames.length} screenshot(s) (${shotNames.join(', ')}), dossier.json written.`);
