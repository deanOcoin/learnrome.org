// writes a plain reading page for every event into the build (dist/events/<id>/index.html), a
// contents page over them (dist/events/index.html), a page for an address that is not there
// (dist/404.html) and a sitemap. the app is one page that needs WebGL and a script; these are
// the same words as markup, for a reader without either and for anything that only reads HTML.
// an address that moved (src/data/events/moved.ts) gets a page that sends its reader on.
// npm run build runs it after vite, since it reads the built index for the stylesheet's name.
// the words are made in lib/pages.mjs; this file reads the inputs and writes the files.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { build } from 'esbuild';
import { outputFolder, renderSite, siteOrigin } from './lib/pages.mjs';
import { importBundle } from './lib/importBundle.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
// both are checked before anything is read or written
const out = outputFolder(root, process.argv[2] || 'dist');
const site = siteOrigin(process.env.SITE_URL || 'https://learnrome.org');

// bundled for the same reason as in build-corpus.mjs: the modules are written extensionless.
// kept in memory and imported from a data: address, so two runs at once share no file
const bundle = await build({
  stdin: {
    contents: `export { FULL_EVENTS } from './src/data/events/full';
export { MOVED } from './src/data/events/moved';
export { ERAS, formatEventDate, formatEventRange } from './src/types';`,
    resolveDir: root,
    loader: 'ts',
  },
  write: false,
  bundle: true,
  format: 'esm',
  platform: 'node',
  logLevel: 'silent',
});
const { FULL_EVENTS, MOVED, ERAS, formatEventDate, formatEventRange } = await importBundle(
  bundle.outputFiles[0].text
);

const index = readFileSync(join(out, 'index.html'), 'utf8');
const sheet = /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"/.exec(index)?.[1];
if (!sheet) throw new Error('no stylesheet in the built index.html: run vite build first');
// the same policy as the app's own page, read from it so the two cannot drift
const policy = /<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/.exec(index)?.[1];
if (!policy) throw new Error('no Content-Security-Policy in the built index.html');

// every page is made before the first is written: a bad id or address stops the run here
const files = renderSite({ events: FULL_EVENTS, moved: MOVED, eras: ERAS, formatEventDate, formatEventRange, site, sheet, policy });

rmSync(join(out, 'events'), { recursive: true, force: true });
for (const [path, text] of files) {
  mkdirSync(dirname(join(out, path)), { recursive: true });
  writeFileSync(join(out, path), text, 'utf8');
}

console.log(
  `${FULL_EVENTS.length} reading pages, ${Object.keys(MOVED).length} moved addresses, events/index.html, 404.html, sitemap.xml (addresses on ${site})`
);
