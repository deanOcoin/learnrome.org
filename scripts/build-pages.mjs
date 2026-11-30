// writes a plain reading page for every event into the build (dist/events/<id>/index.html) and
// a sitemap beside them. the app is one page that needs WebGL and a script; these are the same
// words as markup, for a reader without either and for anything that only reads HTML. an address
// that moved (src/data/events/moved.ts) gets a page that sends its reader on.
// npm run build runs it after vite, since it reads the built index for the stylesheet's name.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const out = join(root, process.argv[2] || 'dist');
// canonical addresses have to be absolute. a fork on another host sets SITE_URL
const SITE = (process.env.SITE_URL || 'https://learnrome.org').replace(/\/$/, '');

// bundled for the same reason as in build-corpus.mjs: the modules are written extensionless
const tmp = join(root, 'node_modules/.tmp/pages-source.mjs');
mkdirSync(dirname(tmp), { recursive: true });
await build({
  stdin: {
    contents: `export { FULL_EVENTS } from './src/data/events/full';
export { MOVED } from './src/data/events/moved';
export { ERAS, formatEventDate } from './src/types';`,
    resolveDir: root,
    loader: 'ts',
  },
  outfile: tmp,
  bundle: true,
  format: 'esm',
  platform: 'node',
  logLevel: 'silent',
});
const { FULL_EVENTS, MOVED, ERAS, formatEventDate } = await import(pathToFileURL(tmp).href);
rmSync(tmp, { force: true });

const index = readFileSync(join(out, 'index.html'), 'utf8');
const sheet = /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"/.exec(index)?.[1];
if (!sheet) throw new Error('no stylesheet in the built index.html: run vite build first');
// the same policy as the app's own page, read from it so the two cannot drift
const policy = /<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/.exec(index)?.[1];
if (!policy) throw new Error('no Content-Security-Policy in the built index.html');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// the corpus marks Latin and titles with *asterisks* and carries no other markup (Inline.tsx)
const inline = (s) => esc(s).replace(/(?<![*\w])\*([^*\n]+)\*(?![*\w])/g, '<em>$1</em>');
const plain = (s) => s.replace(/(?<![*\w])\*([^*\n]+)\*(?![*\w])/g, '$1');
const paragraphs = (s) =>
  s
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${inline(p)}</p>`)
    .join('\n');

const RELIABILITY = {
  legendary: 'Legend',
  reconstructed: 'Reconstructed',
  contested: 'Sources disagree',
  'well-attested': 'Well attested',
};
const eraName = Object.fromEntries(ERAS.map((e) => [e.id, e.name]));
const address = (id) => `${SITE}/events/${id}/`;

function head({ title, description, canonical, extra = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="theme-color" content="#04060c">
<meta name="color-scheme" content="dark">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${extra}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${sheet}">
</head>`;
}

const top = (id) => `<header class="lr-page-top">
<a class="lr-page-mark" href="/">Learn<span>Rome</span></a>
<a class="lr-page-open" href="/?e=${id}">Open on the globe</a>
</header>`;

const foot = `<footer class="lr-page-foot">
<p>LearnRome is Roman history told on a globe that changes as you move through time. <a href="/">Open the globe</a>.</p>
</footer>`;

function turn(e, rel, word) {
  if (!e) return '';
  return `<a rel="${rel}" href="/events/${e.id}/"><small>${word}</small>${esc(plain(e.title))}, ${esc(formatEventDate(e))}</a>`;
}

function page(e, before, next) {
  const date = formatEventDate(e);
  const title = `${plain(e.title)}, ${date} · LearnRome`;
  const social = `<meta property="og:type" content="article">
<meta property="og:site_name" content="LearnRome">
<meta property="og:title" content="${esc(plain(e.title))}">
<meta property="og:description" content="${esc(plain(e.headline))}">
<meta property="og:url" content="${address(e.id)}">
<meta property="og:image" content="${SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
`;
  const mistake = e.misconception
    ? `<h2>A common mistake</h2>
<p>“${inline(e.misconception.claim)}”</p>
<p>${inline(e.misconception.correction)}</p>
`
    : '';
  const sources = e.sources.length
    ? `<h2>Sources</h2>
<ul>
${e.sources.map((s) => `<li>${inline(s.author)}, ${inline(s.work)}${s.note ? `. ${inline(s.note)}` : ''}</li>`).join('\n')}
</ul>
`
    : '';
  return `${head({ title, description: plain(e.headline), canonical: address(e.id), extra: social })}
<body class="lr-page">
${top(e.id)}
<main class="lr-page-main">
<p class="lr-page-date">${esc(date)} · ${esc(eraName[e.era])} · ${RELIABILITY[e.reliability]}</p>
<h1>${inline(e.title)}</h1>
<p class="lr-page-lead">${inline(e.headline)}</p>
${paragraphs(e.body)}
<h2>Why it matters</h2>
${paragraphs(e.whyItMatters)}
${mistake}${sources}</main>
<nav class="lr-page-turn" aria-label="Before and next">
${turn(before, 'prev', 'Before')}
${turn(next, 'next', 'Next')}
</nav>
${foot}
</body>
</html>
`;
}

// the old address answers, says where its story is told now and takes the reader there
function moved(from, e) {
  const to = `/events/${e.id}/`;
  return `${head({
    title: `${plain(e.title)} · LearnRome`,
    description: plain(e.headline),
    canonical: address(e.id),
    extra: `<meta name="robots" content="noindex">\n<meta http-equiv="refresh" content="0; url=${to}">\n`,
  })}
<body class="lr-page">
${top(e.id)}
<main class="lr-page-main">
<p>This is now told as part of <a href="${to}">${inline(e.title)}, ${esc(formatEventDate(e))}</a>.</p>
</main>
</body>
</html>
`;
}

const dir = join(out, 'events');
rmSync(dir, { recursive: true, force: true });
const write = (id, html) => {
  mkdirSync(join(dir, id), { recursive: true });
  writeFileSync(join(dir, id, 'index.html'), html, 'utf8');
};

FULL_EVENTS.forEach((e, i) => write(e.id, page(e, FULL_EVENTS[i - 1], FULL_EVENTS[i + 1])));
const byId = new Map(FULL_EVENTS.map((e) => [e.id, e]));
for (const [from, to] of Object.entries(MOVED)) {
  if (byId.has(from) || !byId.has(to)) throw new Error(`moved.ts: ${from} -> ${to} does not hold`);
  write(from, moved(from, byId.get(to)));
}

const urls = [`${SITE}/`, ...FULL_EVENTS.map((e) => address(e.id))];
writeFileSync(
  join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `<url><loc>${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
  'utf8'
);

console.log(`${FULL_EVENTS.length} reading pages, ${Object.keys(MOVED).length} moved addresses, sitemap.xml`);
