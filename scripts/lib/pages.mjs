// the words of the reading pages and the rulers' pages: data in, strings out, no file work, so
// the test suite can render the corpus and the roster (and hostile ones) without a build.
// scripts/build-pages.mjs reads the inputs and writes what renderSite returns.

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

// the rulers are checked as the corpus is, before a page is made: a ruler's id is a folder name
// and an address, and whatever a page links has to be a page. known(id) is the entry an event
// id is told in now (a moved one's new home), or nothing
export function checkRulers({ roster, stories, eras, endings, words, coin }, known) {
  if (typeof coin !== 'function') throw new Error('build-pages: no way to strike the rulers\' coins');
  const featured = new Map();
  const ids = new Set();
  for (const r of roster) {
    if (typeof r.id !== 'string' || !ID.test(r.id)) throw new Error(`build-pages: ruler id ${JSON.stringify(r.id)} cannot be an address`);
    if (ids.has(r.id)) throw new Error(`build-pages: ruler id ${r.id} is used twice`);
    ids.add(r.id);
    if (r.tier === 'featured') featured.set(r.id, r);
    else if (r.tier !== 'grey') throw new Error(`build-pages: ${r.id} is neither featured nor grey`);
    if (!Object.hasOwn(eras, r.era)) throw new Error(`build-pages: ${r.id} is in no era the pages know`);
    // an era's name is the list's anchor for it (/rulers/#late)
    if (!ID.test(r.era)) throw new Error(`build-pages: ${r.id}'s era ${JSON.stringify(r.era)} cannot be an address`);
    if (!endings.some((e) => e.how === r.ended.how)) throw new Error(`build-pages: ${r.id} ended in no way the pages know`);
    if (!Number.isInteger(r.from) || !Number.isInteger(r.to)) throw new Error(`build-pages: ${r.id} has years that are not whole numbers`);
    for (const e of r.events) if (!known(e)) throw new Error(`build-pages: ${r.id} links ${JSON.stringify(e)}, which is no entry`);
  }
  // entries, not a lookup, as for moved addresses
  for (const [id, s] of Object.entries(stories)) {
    if (!ID.test(id)) throw new Error(`build-pages: a story called ${JSON.stringify(id)} cannot be an address`);
    const r = featured.get(id);
    if (!r) throw new Error(`build-pages: a story for ${id}, who is no featured ruler`);
    if (s.story.id !== id) throw new Error(`build-pages: the story filed under ${id} says it is ${JSON.stringify(s.story.id)}'s`);
    if (!r.story || !Object.hasOwn(words.LOOKS, r.story.style)) throw new Error(`build-pages: ${id}'s story has no look the pages know`);
    if (!(r.story.minutes > 0)) throw new Error(`build-pages: ${id}'s story has no length`);
    for (const q of s.qa) for (const e of q.events ?? []) if (!known(e)) throw new Error(`build-pages: a question about ${id} links ${JSON.stringify(e)}, which is no entry`);
  }
}

// a quote is set in quotation marks unless the writer put them in already, as the player sets it
const quoted = (s) => (/^["“‘']/.test(s) ? s : `“${s}”`);

// names in a line: 'a', 'a and b', 'a, b and c'
const listed = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

// the story as text, as the player's "Read instead" has it (src/rulers/player/model.ts): a
// chapter opens wherever a scene names one, and the first scene opens one whether it names it
// or not. a scene is a paragraph here: its place and date first, as a dateline (on screen they
// stand over the picture a beat into it), a card's words, the narration run together, and a quote
// or a note on the evidence set apart where it falls
export function storyChapters(story) {
  const chapters = [];
  story.scenes.forEach((s, i) => {
    if (i === 0 || s.chapter !== undefined) chapters.push({ title: s.chapter ?? '', scenes: [] });
    chapters[chapters.length - 1].scenes.push(s);
  });
  return chapters;
}

function sceneText(s) {
  const out = [];
  // the sort is stable, so captions that start together keep their written order
  const caps = [...s.captions].sort((a, b) => a.at - b.at);
  for (const c of caps) if (c.kind === 'title') out.push(`<p class="lr-page-place">${inline(c.text)}</p>`);
  if (s.kind === 'card') {
    const { title, lines = [], figure } = s.card;
    if (title) out.push(`<p class="lr-page-card">${inline(title)}</p>`);
    for (const l of lines) out.push(`<p>${inline(l)}</p>`);
    if (figure) out.push(`<p class="lr-page-tally"><strong>${inline(figure.value)}</strong> ${inline(figure.label)}${figure.note ? `. ${inline(figure.note)}` : ''}</p>`);
  }
  let said = [];
  const flush = () => {
    if (said.length) out.push(`<p>${said.map(inline).join(' ')}</p>`);
    said = [];
  };
  for (const c of caps) {
    const kind = c.kind ?? 'say';
    if (kind === 'title') continue;
    if (kind === 'say') {
      said.push(c.text);
      continue;
    }
    flush();
    if (kind === 'quote') out.push(`<blockquote class="lr-page-quote"><p>${inline(quoted(c.text))}</p>${c.who ? `\n<p class="lr-page-who">${inline(c.who)}</p>` : ''}</blockquote>`);
    else if (kind === 'aside') out.push(`<p class="lr-page-aside">${inline(c.text)}</p>`);
    else throw new Error(`build-pages: a caption of a kind the pages do not know (${JSON.stringify(kind)})`);
  }
  flush();
  return out.join('\n');
}

// every file the build adds, as a map from its path inside the build folder to its text.
// events: the corpus in order. moved: old id -> the entry that tells it now. eras, formatEventDate,
// formatEventRange and formatYear are the app's own (src/types.ts). site: an origin from siteOrigin.
// sheet, font and policy: the stylesheet's and the font's addresses and the policy, all read from the
// built index.html.
// rulers: the roster in time order (src/rulers/roster.ts), the stories written so far by id
// (src/rulers/stories/<id>/), the eras' titles and the endings' labels (order.ts) and the sheet's
// own way of saying a reign and its figures (src/rulers/view/model.ts), so the two say it alike,
// and coin(ruler, px), which gives the ruler's coin as an svg file (scripts/lib/coin-svg.mjs)
export function renderSite({ events, moved, eras, formatEventDate, formatEventRange, formatYear, site, sheet, font, policy, rulers }) {
  if (typeof formatYear !== 'function') throw new Error('build-pages: no formatYear to write a year the way the app does');
  checkIds(events, moved);
  if (site !== siteOrigin(site)) throw new Error(`build-pages: ${JSON.stringify(site)} is not an origin`);
  if (!/^\/assets\/[\w.-]+\.css$/.test(sheet)) throw new Error(`build-pages: ${JSON.stringify(sheet)} is not the built stylesheet`);
  if (!/^\/assets\/[\w.-]+\.woff2$/.test(font)) throw new Error(`build-pages: ${JSON.stringify(font)} is not the built font`);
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

  // an event id as a page links it: the entry it is told in now, a moved one's new home included
  const byId = new Map(events.map((e) => [e.id, e]));
  const toldIn = (id) => (typeof id !== 'string' || !ID.test(id) ? undefined : byId.get(Object.hasOwn(moved, id) ? moved[id] : id));
  checkRulers(rulers, toldIn);
  const { roster, stories, endings, words } = rulers;
  // the rulers whose pages link an entry, in the roster's order, so the entry links them back
  const rulersOf = new Map();
  for (const r of roster) {
    for (const id of r.events) {
      const at = toldIn(id).id;
      const list = rulersOf.get(at) ?? [];
      if (!list.includes(r)) list.push(r);
      rulersOf.set(at, list);
    }
  }

  function head({ title, description, canonical, extra = '' }) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="theme-color" content="#03050b">
<meta name="color-scheme" content="dark">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n` : ''}${extra}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="${font}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${sheet}">
</head>`;
  }

  const mark = '<a class="lr-page-mark" href="/">Learn<span>Rome</span></a>';
  const top = (href, word) => `<header class="lr-page-top">
${mark}
<a class="lr-page-open" href="${href}">${word}</a>
</header>`;

  // the foot's way into the app carries what the page is about (to), so a reader who came for
  // Cannae lands on Cannae and not on the opening at 1000 BCE
  const foot = (more = '', to = '/') => `<footer class="lr-page-foot">
<p>LearnRome is Roman history told on a globe that changes as you move through time. <a href="${to}">Open the globe</a>.${more}</p>
</footer>`;
  const everyEntry = ' <a href="/events/">Every entry</a>.';
  const everyRuler = ' <a href="/rulers/">Every ruler</a>.';

  function turn(e, rel, word) {
    if (!e) return '';
    return `<a rel="${rel}" href="/events/${e.id}/"><small>${word}</small>${esc(plain(e.title))}, ${esc(formatEventDate(e))}</a>`;
  }

  // what the gold button on an entry's page says it shows: the entry's own year, as the app writes
  // it. an entry that runs longer than a century ('476 to 1453 CE') is no one year, and naming its
  // first would be true and odd, so there it is just "it"
  const seen = (e) => (e.yearEnd != null && e.yearEnd - e.year > 100 ? 'it' : esc(formatYear(e.year)));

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
    // the rulers whose reign the entry is in or about, each a page of their own
    const who = rulersOf.get(e.id) ?? [];
    const ruled = who.length
      ? `<h2>Rulers</h2>
<ul class="lr-page-list">
${who.map((r) => `<li><span>${esc(words.reignRange(r))}</span> <a href="/rulers/${r.id}/">${esc(r.name)}</a></li>`).join('\n')}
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
<p class="lr-page-watch"><a class="lr-page-see" href="/?e=${e.id}">See ${seen(e)} on the globe</a></p>
${paragraphs(e.body)}
<h2>Why it matters</h2>
${paragraphs(e.whyItMatters)}
${mistake}${ruled}${sources}</main>
<nav class="lr-page-turn" aria-label="Previous and next">
${turn(before, 'prev', 'Previous')}
${turn(next, 'next', 'Next')}
</nav>
${foot(everyEntry, `/?e=${e.id}`)}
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
${foot(everyEntry, `/?e=${e.id}`)}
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
${foot(everyRuler)}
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
<p class="lr-page-links"><a href="/">Open the globe</a> <a href="/events/">Every entry</a> <a href="/rulers/">Every ruler</a></p>
</main>
</body>
</html>
`;
  }

  /* ---------------------------------------------------------------- the rulers */

  const rulerAddress = (id) => `${site}/rulers/${id}/`;
  // each ruler's coin, struck by the app's own drawing (scripts/lib/coin-svg.mjs): large beside
  // the name on the ruler's page, small in the list. two drawings rather than one scaled, since the
  // coin thins its fine lines and its lettering on a small coin, as the app's list does
  const COINS = { 'coin.svg': 112, 'coin-small.svg': 44 };
  const coinOf = (r, file) => {
    const svg = rulers.coin(r, COINS[file]);
    if (typeof svg !== 'string' || !svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" ')) throw new Error(`build-pages: ${r.id}'s coin is not an svg`);
    return svg;
  };
  const coinImg = (r, file, lazy) =>
    `<img class="lr-page-coin" src="/rulers/${r.id}/${file}" alt="" width="${COINS[file]}" height="${COINS[file]}"${lazy ? ' loading="lazy"' : ''}>`;
  const storyOf = (r) => (r.tier === 'featured' && Object.hasOwn(stories, r.id) ? stories[r.id] : null);
  const endingOf = (r) => endings.find((e) => e.how === r.ended.how).label;
  // an entry a page links, by its title, at the address that tells it now
  const entryLink = (id) => {
    const e = toldIn(id);
    return `<a href="/events/${e.id}/">${inline(e.title)}</a>`;
  };

  function rulerTurn(r, rel, word) {
    if (!r) return '';
    return `<a rel="${rel}" href="/rulers/${r.id}/"><small>${word}</small>${esc(r.name)}, ${esc(words.reignRange(r))}</a>`;
  }

  // the reign's figures as the sheet's page gives them: what each counts, who claims it and what
  // historians make of it, an unknown said as one and never as nought
  function measures(r) {
    const he = words.pronoun(r);
    const out = [];
    if (r.land) {
      const fig = words.figureFor(r, 'land');
      const when = r.land.when ? words.whenWords(r, r.land.when) : null;
      out.push(`<div class="lr-page-measure">
<h3>Land won${when ? ` <span>${esc(when)}</span>` : ''}</h3>
<p class="lr-page-figure">${fig ? (fig.nought ? 'None' : esc(fig.text)) : 'No fair figure'}</p>
${r.land.lost ? `<p class="lr-page-basis">Lost ${esc(words.formatArea(r.land.lost))}</p>\n` : ''}${r.land.regained ? `<p class="lr-page-basis">Won back from other Romans: ${esc(words.formatArea(r.land.regained))}</p>\n` : ''}<p>${inline(words.tidy(r.land.note))}</p>
<p class="lr-page-basis">${inline(words.tidy(r.land.basis))}</p>
</div>`);
    }
    if (r.deaths) {
      const d = r.deaths;
      const fig = words.figureFor(r, 'deaths');
      const by = fig && !fig.nought && fig.by ? ` <small>${esc(words.sayBy(fig.by))}</small>` : '';
      out.push(`<div class="lr-page-measure">
<h3>Deaths in war <span>${esc(words.whenWords(r, d.when) ?? '')}</span></h3>
<p class="lr-page-figure">${fig ? (fig.nought ? 'None' : esc(fig.text)) : 'No figure'}${by}</p>
<p class="lr-page-claim"><span>What is counted</span>${inline(d.counts)}</p>
<p class="lr-page-basis">${inline(d.source)}</p>
<p class="lr-page-modern"><span>What historians think</span>${inline(d.modern)}</p>
</div>`);
    }
    const years = words.figureFor(r, 'years');
    const traditional = r.legend ? `${Math.abs(r.to - r.from)} years, by tradition` : 'Unknown';
    const basis = r.legend
      ? `Tradition gives ${he === 'she' ? 'her' : 'him'} these years. The reign is known only from stories written down centuries later.`
      : `${words.datesLine(r)}.`;
    out.push(`<div class="lr-page-measure">
<h3>Years on the throne</h3>
<p class="lr-page-figure">${esc(years ? years.text : traditional)}</p>
<p class="lr-page-basis">${inline(basis)}</p>
</div>`);
    return `<h2>The reign in figures</h2>
<p class="lr-page-note">Estimates, each with where it comes from.</p>
<div class="lr-page-measures">
${out.join('\n')}
</div>
`;
  }

  function storyText(s, r) {
    const chapters = storyChapters(s.story).map(
      (c) => `${c.title ? `<h3>${inline(c.title)}</h3>\n` : ''}${c.scenes.map(sceneText).filter(Boolean).join('\n')}`
    );
    return `<h2>The story</h2>
<p class="lr-page-note">On LearnRome it is told ${esc(words.LOOKS[r.story.style])}. These are its words, chapter by chapter.</p>
${chapters.join('\n')}
`;
  }

  function questions(s, r) {
    if (!s.qa.length) return '';
    const qa = s.qa.map((x) => {
      const more = (x.events ?? []).map(entryLink);
      return `<h3>${inline(x.q)}</h3>
${paragraphs(x.a)}${more.length ? `\n<p class="lr-page-more">Read more in ${listed(more)}.</p>` : ''}`;
    });
    return `<h2>Questions about ${esc(r.name)}</h2>
${qa.join('\n')}
`;
  }

  function rulerPage(r, before, next) {
    const s = storyOf(r);
    const he = words.pronoun(r);
    const him = he === 'she' ? 'her' : 'him';
    const title = `${r.name}, ${words.reignRange(r)} · LearnRome`;
    // what a search result or a shared link says under the name: the line, and who and when
    const description = plain(`${words.sentence(r.line)} ${words.roleAndRealm(r)}, ${words.reignRange(r)}.`);
    const social = `<meta property="og:type" content="article">
<meta property="og:site_name" content="LearnRome">
<meta property="og:title" content="${esc(r.name)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(rulerAddress(r.id))}">
<meta property="og:image" content="${esc(site)}/og.png">
<meta name="twitter:card" content="summary_large_image">
`;
    // the era is left to the list: beside the role it mostly says the same thing twice ('King of
    // Rome · Rome's kings'), and the years place the reign already
    const date = [words.reignRange(r), words.roleAndRealm(r), ...(r.legend ? ['Legend'] : [])].map(esc).join(' · ');
    const watch = s
      ? `<p class="lr-page-watch"><a class="lr-page-play" href="/?r=${r.id}&amp;play">Watch the story</a> <span>${esc(words.storyLength(r.story.minutes))}</span></p>\n`
      : '';
    const partners = r.with?.length ? `\n<p>Ruling with ${him}: ${esc(listed(r.with))}.</p>` : '';
    const entries = r.events.length
      ? `<h2>In the timeline</h2>
<ul class="lr-page-list">
${r.events.map((id) => `<li><span>${esc(formatEventRange(toldIn(id)))}</span> ${entryLink(id)}</li>`).join('\n')}
</ul>
`
      : '';
    const sources = s?.story.sources.length
      ? `<h2>Sources</h2>
<ul>
${s.story.sources.map((x) => `<li>${inline(x)}</li>`).join('\n')}
</ul>
`
      : '';
    return `${head({ title, description, canonical: rulerAddress(r.id), extra: social })}
<body class="lr-page">
${top(`/?r=${r.id}`, 'Open in the app')}
<main class="lr-page-main">
<div class="lr-page-hero">
${coinImg(r, 'coin.svg', false)}
<div class="lr-page-title">
<p class="lr-page-date">${date}</p>
<h1>${esc(r.name)}</h1>
${r.full && r.full !== r.name ? `<p class="lr-page-full">${esc(r.full)}</p>\n` : ''}</div>
</div>
<p class="lr-page-lead">${inline(words.sentence(r.line))}</p>
${watch}${r.card ? `${paragraphs(r.card)}\n` : ''}<h2>How ${he} came to power</h2>
<p>${inline(r.came)}</p>${partners}
<h2>How it ended</h2>
<p><span class="lr-page-tag">${esc(endingOf(r))}</span> ${inline(r.ended.line)}</p>
${s ? storyText(s, r) + questions(s, r) : ''}${measures(r)}${entries}${sources}</main>
<nav class="lr-page-turn" aria-label="Previous and next">
${rulerTurn(before, 'prev', 'Previous')}
${rulerTurn(next, 'next', 'Next')}
</nav>
${foot(everyRuler, `/?r=${r.id}`)}
</body>
</html>
`;
  }

  // every ruler by era, the eras in time order (the West before Constantinople where both begin in
  // 395, as the eras are listed), each keeping the roster's own order, as the sheet groups them. the
  // list is long, so the eras' names at its head go straight to each
  function rulerContents() {
    const order = Object.keys(rulers.eras);
    const runs = order
      .map((era) => ({ era, list: roster.filter((r) => r.era === era) }))
      .filter((g) => g.list.length)
      .map((g) => ({ ...g, first: Math.min(...g.list.map((r) => r.from)), last: Math.max(...g.list.map((r) => r.to)) }))
      .sort((a, b) => a.first - b.first || order.indexOf(a.era) - order.indexOf(b.era));
    const rows = runs.map(({ era, list, first, last }) => {
      const items = list.map((r) => {
        // how it ended, and the story's length where there is one to watch
        const story = storyOf(r) ? ` <span class="lr-page-story">story, ${esc(words.storyLength(r.story.minutes))}</span>` : '';
        return `<li${r.tier === 'grey' ? ' class="lr-page-grey"' : ''}><span>${esc(words.reignRange(r))}</span> ${coinImg(r, 'coin-small.svg', true)} <p><a href="/rulers/${r.id}/">${esc(r.name)}</a> ${inline(words.sentence(r.line))} <small>${esc(endingOf(r))}${story}</small></p></li>`;
      });
      return `<h2 id="${era}">${esc(rulers.eras[era])} <span>${esc(words.datesLine({ from: first, to: last }))}</span></h2>
<ul class="lr-page-rulers">
${items.join('\n')}
</ul>`;
    });
    const written = roster.filter((r) => storyOf(r)).length;
    const lead = `Every ruler of Rome from the kings to 476, and the Greeks who shaped it.${
      written ? ` ${words.numberWords(written, true)} of the ${words.numberWords(roster.length)} have a story, and their pages tell it in words.` : ''
    }`;
    return `${head({
      title: 'Every ruler · LearnRome',
      description: `The ${roster.length} rulers of LearnRome in order, era by era, each with a page of their own.`,
      canonical: `${site}/rulers/`,
    })}
<body class="lr-page">
${top('/?r=', 'Open in the app')}
<main class="lr-page-main">
<h1>Every ruler</h1>
<p class="lr-page-lead">${esc(lead)}</p>
<nav class="lr-page-eras" aria-label="Eras">
${runs.map(({ era }) => `<a href="#${era}">${esc(rulers.eras[era])}</a>`).join('\n')}
</nav>
${rows.join('\n')}
</main>
${foot(everyEntry)}
</body>
</html>
`;
  }

  function sitemap() {
    const urls = [`${site}/`, `${site}/events/`, ...events.map((e) => address(e.id)), `${site}/rulers/`, ...roster.map((r) => rulerAddress(r.id))];
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `<url><loc>${esc(u)}</loc></url>`)
      .join('\n')}\n</urlset>\n`;
  }

  const files = new Map();
  events.forEach((e, i) => files.set(`events/${e.id}/index.html`, page(e, events[i - 1], events[i + 1])));
  for (const [from, to] of Object.entries(moved)) files.set(`events/${from}/index.html`, movedPage(byId.get(to)));
  files.set('events/index.html', contents());
  roster.forEach((r, i) => {
    files.set(`rulers/${r.id}/index.html`, rulerPage(r, roster[i - 1], roster[i + 1]));
    for (const file of Object.keys(COINS)) files.set(`rulers/${r.id}/${file}`, coinOf(r, file));
  });
  files.set('rulers/index.html', rulerContents());
  files.set('404.html', missing());
  files.set('sitemap.xml', sitemap());
  return files;
}
