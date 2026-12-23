// writes a plain reading page for every event into the build (dist/events/<id>/index.html), a
// contents page over them (dist/events/index.html), a page for every ruler (dist/rulers/<id>/
// index.html: a featured ruler's story in words with its questions and figures, a grey one's card,
// and the ruler's coin beside it as two svg files) and a list over them (dist/rulers/index.html),
// a page for an address that is not there (dist/404.html) and a sitemap. the app is one page that
// needs WebGL and a script; these are the same words as markup, for a reader without either and
// for anything that only reads HTML.
// an address that moved (src/data/events/moved.ts) gets a page that sends its reader on.
// npm run build runs it after vite, since it reads the built index for the stylesheet's name.
// the words are made in lib/pages.mjs; this file reads the inputs and writes the files.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { build } from 'esbuild';
import { ID, outputFolder, renderSite, siteOrigin } from './lib/pages.mjs';
import { coinSvg } from './lib/coin-svg.mjs';
import { importBundle } from './lib/importBundle.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
// both are checked before anything is read or written
const out = outputFolder(root, process.argv[2] || 'dist');
const site = siteOrigin(process.env.SITE_URL || 'https://learnrome.org');

// the stories written: a folder with an index.ts, as the app's own glob finds them. a folder's
// name is written into the bundle's source below, so it has to be an id before it goes there
const storyDir = join(root, 'src/rulers/stories');
const written = readdirSync(storyDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(storyDir, d.name, 'index.ts')))
  .map((d) => d.name)
  .sort();
for (const id of written) if (!ID.test(id)) throw new Error(`build-pages: a story folder called ${JSON.stringify(id)} cannot be an address`);

// bundled for the same reason as in build-corpus.mjs: the modules are written extensionless.
// kept in memory and imported from a data: address, so two runs at once share no file
const bundle = await build({
  stdin: {
    contents: `export { FULL_EVENTS } from './src/data/events/full';
export { MOVED } from './src/data/events/moved';
export { ERAS, formatEventDate, formatEventRange, formatYear } from './src/types';
export { ROSTER } from './src/rulers/roster';
export { ENDINGS, ERA_TITLES } from './src/rulers/order';
export * as RULER_WORDS from './src/rulers/view/model';
export { drawCoinPortrait } from './src/stage/kit/figures/coin';
${written.map((id, i) => `import story${i} from './src/rulers/stories/${id}/index';`).join('\n')}
export const STORIES = { ${written.map((id, i) => `'${id}': story${i}`).join(', ')} };`,
    resolveDir: root,
    loader: 'ts',
  },
  write: false,
  bundle: true,
  format: 'esm',
  platform: 'node',
  logLevel: 'silent',
  metafile: true,
});
// a story is data: the stage's types, the dsl and its own files; the coin is a drawing and its
// pigments. three.js or the engine in this bundle would mean one of them has started importing the
// stage itself, which would pull three.js into its chunk in the app as well (the story's, or the
// rulers sheet's for the coin), so it stops the build here
const engine = Object.keys(bundle.metafile.inputs).filter((p) => /node_modules\/three\/|src\/stage\/engine\/|src\/globe\//.test(p));
if (engine.length) throw new Error(`build-pages: the stories or the coin pull in the engine (${engine.slice(0, 3).join(', ')}): a story imports the stage's types and the dsl, the coin its pigments, nothing more`);
const { FULL_EVENTS, MOVED, ERAS, formatEventDate, formatEventRange, formatYear, ROSTER, ENDINGS, ERA_TITLES, RULER_WORDS, STORIES, drawCoinPortrait } = await importBundle(
  bundle.outputFiles[0].text
);

const index = readFileSync(join(out, 'index.html'), 'utf8');
const sheet = /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"/.exec(index)?.[1];
if (!sheet) throw new Error('no stylesheet in the built index.html: run vite build first');
// the face the words are set in, asked for with the page as the app's own does (vite.config.ts), or
// every paragraph is painted twice
const font = /<link rel="preload"[^>]*href="(\/assets\/[^"]+\.woff2)"/.exec(index)?.[1];
if (!font) throw new Error('no preloaded font in the built index.html: run vite build first');
// the same policy as the app's own page, read from it so the two cannot drift
const policy = /<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/.exec(index)?.[1];
if (!policy) throw new Error('no Content-Security-Policy in the built index.html');

// a ruler's coin is the app's own drawing, run against a canvas that writes svg (lib/coin-svg.mjs)
const coin = (r, px) => coinSvg(drawCoinPortrait, r.coin, px, r.tier === 'grey');
const rulers = { roster: ROSTER, stories: STORIES, eras: ERA_TITLES, endings: ENDINGS, words: RULER_WORDS, coin };
// every page is made before the first is written: a bad id or address stops the run here
const files = renderSite({ events: FULL_EVENTS, moved: MOVED, eras: ERAS, formatEventDate, formatEventRange, formatYear, site, sheet, font, policy, rulers });

rmSync(join(out, 'events'), { recursive: true, force: true });
rmSync(join(out, 'rulers'), { recursive: true, force: true });
for (const [path, text] of files) {
  mkdirSync(dirname(join(out, path)), { recursive: true });
  writeFileSync(join(out, path), text, 'utf8');
}

console.log(
  `${FULL_EVENTS.length} reading pages, ${Object.keys(MOVED).length} moved addresses, events/index.html, ${ROSTER.length} rulers' pages (${written.length} with a story) and their coins, rulers/index.html, 404.html, sitemap.xml (addresses on ${site})`
);
