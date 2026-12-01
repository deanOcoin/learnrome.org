// the words of the reading pages: data in, strings out, no file work, so the test suite can
// render the corpus (and a hostile one) without a build. scripts/build-pages.mjs reads the
// inputs and writes what renderSite returns.

import { isAbsolute, relative, resolve, sep } from 'node:path';

// ids are folder names, link targets and sitemap entries, so their shape is checked here
// and not left to a test in another file
export const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// canonical addresses have to be absolute. a fork on another host sets SITE_URL. only the
// origin is kept: every link in the pages starts at the root, so a path could not be honoured
export function siteOrigin(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`SITE_URL: ${JSON.stringify(value)} is not a URL`);
  }
  const local = url.protocol === 'http:' && url.hostname === 'localhost';
  if (url.protocol !== 'https:' && !local) throw new Error(`SITE_URL: ${JSON.stringify(value)} has to be https`);
  // a parsed host can still carry a quote
  if (!/^https?:\/\/[a-z0-9.-]+(:\d+)?$/.test(url.origin)) throw new Error(`SITE_URL: ${JSON.stringify(value)} has a host that cannot be written into a page`);
  return url.origin;
}

// the folder the pages go into, which has its events/ folder replaced: never one outside the project
export function outputFolder(root, arg) {
  const out = resolve(root, arg);
  const rel = relative(root, out);
  if (!rel || rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) throw new Error(`build-pages: ${JSON.stringify(arg)} is not a folder inside the project`);
  return out;
}

export function checkIds(events, moved) {
  const ids = new Set();
  for (const e of events) {
    if (typeof e.id !== 'string' || !ID.test(e.id)) throw new Error(`build-pages: event id ${JSON.stringify(e.id)} cannot be an address`);
    if (ids.has(e.id)) throw new Error(`build-pages: event id ${e.id} is used twice`);
    ids.add(e.id);
  }
  // entries, not a lookup: a key named like something on Object.prototype is still only a key
  for (const [from, to] of Object.entries(moved)) {
    if (!ID.test(from)) throw new Error(`moved.ts: the old address ${JSON.stringify(from)} cannot be an address`);
    if (typeof to !== 'string' || !ID.test(to)) throw new Error(`moved.ts: ${from} points at ${JSON.stringify(to)}, which cannot be an address`);
    if (ids.has(from) || !ids.has(to)) throw new Error(`moved.ts: ${from} -> ${to} does not hold`);
  }
}

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// the corpus marks Latin and titles with *asterisks* and carries no other markup (Inline.tsx)
export const inline = (s) => esc(s).replace(/(?<![*\w])\*([^*\n]+)\*(?![*\w])/g, '<em>$1</em>');
export const plain = (s) => s.replace(/(?<![*\w])\*([^*\n]+)\*(?![*\w])/g, '$1');
export const paragraphs = (s) =>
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

// every file the build adds, as a map from its path inside the build folder to its text.
// events: the corpus in order. moved: old id -> the entry that tells it now. eras, formatEventDate
// and formatEventRange are the app's own (src/types.ts). site: an origin from siteOrigin.
// sheet and policy: the stylesheet's address and the policy, both read from the built index.html
export function renderSite({ events, moved, eras, formatEventDate, formatEventRange, site, sheet, policy }) {
  checkIds(events, moved);
  if (site !== siteOrigin(site)) throw new Error(`build-pages: ${JSON.stringify(site)} is not an origin`);
  if (!/^\/assets\/[\w.-]+\.css$/.test(sheet)) throw new Error(`build-pages: ${JSON.stringify(sheet)} is not the built stylesheet`);
  if (!policy || /[<>"]/.test(policy)) throw new Error('build-pages: the policy cannot be written into a page');

  const eraNames = new Map(eras.map((e) => [e.id, e.name]));
  const eraName = (id) => {
    if (!eraNames.has(id)) throw new Error(`build-pages: no era called ${JSON.stringify(id)}`);
    return eraNames.get(id);
  };
  const reliability = (e) => {
    if (!Object.hasOwn(RELIABILITY, e.reliability)) throw new Error(`build-pages: ${e.id} has no reliability the pages know`);
    return RELIABILITY[e.reliability];
  };
  const address = (id) => `${site}/events/${id}/`;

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
${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n` : ''}${extra}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${sheet}">
</head>`;
  }

  const mark = '<a class="lr-page-mark" href="/">Learn<span>Rome</span></a>';
  const top = (href, word) => `<header class="lr-page-top">
${mark}
<a class="lr-page-open" href="${href}">${word}</a>
</header>`;

  const foot = (more = '') => `<footer class="lr-page-foot">
<p>LearnRome is Roman history told on a globe that changes as you move through time. <a href="/">Open the globe</a>.${more}</p>
</footer>`;
  const everyEntry = ' <a href="/events/">Every entry</a>.';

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
<meta property="og:url" content="${esc(address(e.id))}">
<meta property="og:image" content="${esc(site)}/og.png">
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
${top(`/?e=${e.id}`, 'Open on the globe')}
<main class="lr-page-main">
<p class="lr-page-date">${esc(date)} · ${esc(eraName(e.era))} · ${reliability(e)}</p>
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
${foot(everyEntry)}
</body>
</html>
`;
  }

  // the old address answers, says where its story is told now and takes the reader there
  function movedPage(e) {
    const to = `/events/${e.id}/`;
    return `${head({
      title: `${plain(e.title)} · LearnRome`,
      description: plain(e.headline),
      canonical: address(e.id),
      extra: `<meta name="robots" content="noindex">\n<meta http-equiv="refresh" content="0; url=${to}">\n`,
    })}
<body class="lr-page">
${top(`/?e=${e.id}`, 'Open on the globe')}
<main class="lr-page-main">
<p>This is now told as part of <a href="${to}">${inline(e.title)}, ${esc(formatEventDate(e))}</a>.</p>
</main>
${foot(everyEntry)}
</body>
</html>
`;
  }

  // a contents page: the corpus in its own order, a heading wherever the era changes
  function contents() {
    const rows = [];
    let era;
    for (const e of events) {
      if (e.era !== era) {
        if (era !== undefined) rows.push('</ul>');
        rows.push(`<h2>${esc(eraName(e.era))}</h2>`, '<ul class="lr-page-list">');
        era = e.era;
      }
      rows.push(`<li><span>${esc(formatEventRange(e))}</span> <a href="/events/${e.id}/">${inline(e.title)}</a></li>`);
    }
    if (era !== undefined) rows.push('</ul>');
    return `${head({
      title: 'Every entry · LearnRome',
      description: `The ${events.length} entries of LearnRome in order, era by era, each a page of its own.`,
      canonical: `${site}/events/`,
    })}
<body class="lr-page">
${top('/', 'Open the globe')}
<main class="lr-page-main">
<h1>Every entry</h1>
${rows.join('\n')}
</main>
${foot()}
</body>
</html>
`;
  }

  // what a static host answers with when nothing is at the address. it can be served from any
  // path, so every link in it starts at the root, and it names no canonical address
  function missing() {
    return `${head({
      title: 'Nothing at this address · LearnRome',
      description: 'Nothing at this address.',
      extra: '<meta name="robots" content="noindex">\n',
    })}
<body class="lr-page">
<header class="lr-page-top">
${mark}
</header>
<main class="lr-page-main">
<h1>Nothing at this address</h1>
<p>The page may have moved, or the link may be mistyped.</p>
<p class="lr-page-links"><a href="/">Open the globe</a> <a href="/events/">Every entry</a></p>
</main>
</body>
</html>
`;
  }

  function sitemap() {
    const urls = [`${site}/`, `${site}/events/`, ...events.map((e) => address(e.id))];
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `<url><loc>${esc(u)}</loc></url>`)
      .join('\n')}\n</urlset>\n`;
  }

  const files = new Map();
  events.forEach((e, i) => files.set(`events/${e.id}/index.html`, page(e, events[i - 1], events[i + 1])));
  const byId = new Map(events.map((e) => [e.id, e]));
  for (const [from, to] of Object.entries(moved)) files.set(`events/${from}/index.html`, movedPage(byId.get(to)));
  files.set('events/index.html', contents());
  files.set('404.html', missing());
  files.set('sitemap.xml', sitemap());
  return files;
}
