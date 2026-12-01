// the reading pages (scripts/lib/pages.mjs) are most of the site's documents and are written
// by hand-rolled templates, so they are rendered here twice: from a corpus that is trying to
// break out of the markup, and from the real one.

import { describe, expect, it } from 'vitest';
import { checkIds, esc, inline, outputFolder, renderSite, siteOrigin, type PageEvent } from '../../../scripts/lib/pages.mjs';
import { ERAS, formatEventDate, formatEventRange } from '../../types';
import { FULL_EVENTS } from './full';
import { EVENTS } from './index';
import { MOVED } from './moved';

const SITE = 'https://learnrome.org';
const SHEET = '/assets/index-abc123.css';
const POLICY = "default-src 'self'; script-src 'self'";
const real = { eras: ERAS, formatEventDate, formatEventRange, site: SITE, sheet: SHEET, policy: POLICY };

// every tag the templates write, as exactly as it is written. a tag that carries anything
// more (an attribute a value broke into) does not match and is left behind
const VALUE = '[^"<>]*';
const TEMPLATE_TAGS = [
  /<!doctype html>/g,
  /<html lang="en">/g,
  /<\/(?:html|head|title|body|header|main|footer|nav|p|h1|h2|ul|li|em|small|span|a)>/g,
  /<(?:head|title|p|h1|h2|ul|li|em|small|span)>/g,
  /<meta charset="UTF-8">/g,
  new RegExp(`<meta (?:name|property)="[a-z:_-]+" content="${VALUE}">`, 'g'),
  new RegExp(`<meta http-equiv="Content-Security-Policy" content="${VALUE}">`, 'g'),
  /<meta http-equiv="refresh" content="0; url=\/events\/[a-z0-9-]+\/">/g,
  new RegExp(`<link rel="(?:canonical|stylesheet)" href="${VALUE}">`, 'g'),
  /<link rel="icon" href="\/favicon\.svg" type="image\/svg\+xml">/g,
  /<body class="lr-page">/g,
  /<(?:header|main|footer|p|ul) class="lr-page-[a-z-]+">/g,
  /<nav class="lr-page-turn" aria-label="Before and next">/g,
  new RegExp(`<a(?: class="lr-page-(?:mark|open)"| rel="(?:prev|next)")? href="${VALUE}">`, 'g'),
  // the sitemap's
  /<\?xml version="1\.0" encoding="UTF-8"\?>/g,
  /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/g,
  /<\/?(?:urlset|url|loc)>/g,
];
const withoutTemplate = (text: string) => TEMPLATE_TAGS.reduce((rest, tag) => rest.replace(tag, ''), text);
// the markup alone: attribute values and the text between tags taken out
const skeleton = (text: string) => text.replace(/"[^"]*"/g, '""').replace(/>[^<]*</g, '><');
const hrefs = (text: string) => [...text.matchAll(/ href="([^"]*)"/g)].map((m) => m[1]);

describe('reading pages from hostile data', () => {
  // everything a field could use to leave its place: closing tags for what the templates
  // open, a script, a handler, both quotes, a bare and a ready-made ampersand, a comment,
  // a javascript: address, emphasis round markup, a doubled and an unclosed asterisk, a
  // paragraph break, and a whole refresh tag behind a quote
  const nasty = (field: string) =>
    `${field} </title></h1></p></em></a></li></ul></main><script>alert(1)</script> <img src=x onerror="alert(2)"> ` +
    `'single' "double" & &amp; &lt; <!-- note --> javascript:alert(3) *<b onclick="x">bold</b>* **twice** ` +
    `"*quoted*" *open\n\nnext <svg/onload=alert(4)>  "><meta http-equiv="refresh" content="0;url=https://evil.example"> ` +
    `" href="javascript:alert(5)" x="`;
  const event = (id: string, year: number, more: Partial<PageEvent> = {}): PageEvent => ({
    id,
    year,
    era: 'first',
    reliability: 'contested',
    dateNote: nasty('datenote'),
    title: nasty('title'),
    headline: nasty('headline'),
    body: nasty('body'),
    whyItMatters: nasty('why'),
    misconception: { claim: nasty('claim'), correction: nasty('correction') },
    sources: [
      { author: nasty('author'), work: nasty('work'), note: nasty('note') },
      { author: nasty('author2'), work: nasty('work2') },
    ],
    ...more,
  });
  const events = [
    event('one-1ce', 1),
    event('two-2ce', 2, { era: 'second', title: `*${nasty('title')}*` }),
    event('three-3ce', 3, { era: 'second', misconception: undefined, sources: [] }),
  ];
  const eras = [
    { id: 'first', name: nasty('era') },
    { id: 'second', name: nasty('era2') },
  ];
  const moved = { 'old-2ce': 'two-2ce' };
  const input = { ...real, events, moved, eras };
  const files = renderSite(input);

  // the same corpus with the four characters that mean something in markup swapped for one
  // that means nothing (and that the emphasis rule treats as it treats an entity's edges)
  const tame = (s: string) => s.replace(/[<>"&]/g, '.');
  const tameEvent = (e: PageEvent): PageEvent => ({
    ...e,
    dateNote: tame(e.dateNote!),
    title: tame(e.title),
    headline: tame(e.headline),
    body: tame(e.body),
    whyItMatters: tame(e.whyItMatters),
    misconception: e.misconception && { claim: tame(e.misconception.claim), correction: tame(e.misconception.correction) },
    sources: e.sources.map((s) => ({ author: tame(s.author), work: tame(s.work), note: s.note && tame(s.note) })),
  });
  const tamed = renderSite({ ...input, events: events.map(tameEvent), eras: eras.map((e) => ({ ...e, name: tame(e.name) })) });

  it('writes every kind of page', () => {
    expect([...files.keys()].sort()).toEqual(
      ['404.html', 'events/index.html', 'events/old-2ce/index.html', 'events/one-1ce/index.html', 'events/three-3ce/index.html', 'events/two-2ce/index.html', 'sitemap.xml'].sort()
    );
  });

  it('carries the hostile text, escaped, in every field', () => {
    const page = files.get('events/one-1ce/index.html')!;
    for (const field of ['datenote', 'title', 'headline', 'body', 'why', 'claim', 'correction', 'author', 'work', 'note', 'author2', 'work2', 'era'])
      expect(page, field).toContain(`${field} &lt;/title&gt;`);
    expect(page).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(page).toContain('<em>&lt;b onclick=&quot;x&quot;&gt;bold&lt;/b&gt;</em>');
    expect(files.get('events/index.html')!).toContain('era2 &lt;/title&gt;');
  });

  it('leaves nothing in a page but the tags the templates write', () => {
    for (const [path, text] of files) {
      const rest = withoutTemplate(text);
      expect(rest, path).not.toMatch(/[<>"]/);
      // an ampersand is only ever the start of one of the four entities
      expect(rest, path).not.toMatch(/&(?!(?:amp|lt|gt|quot);)/);
    }
  });

  it('has the same markup as the same corpus with its specials taken out', () => {
    // a value that closed its attribute and wrote a tag of the template's own shape would
    // pass the check above; it cannot pass this one
    expect([...files.keys()]).toEqual([...tamed.keys()]);
    for (const [path, text] of files) expect(skeleton(text), path).toBe(skeleton(tamed.get(path)!));
  });

  it('keeps emphasis out of the head', () => {
    for (const [path, text] of files) {
      if (!path.endsWith('.html')) continue;
      const head = text.slice(0, text.indexOf('</head>'));
      expect(head, path).not.toContain('<em>');
      expect(head.match(/<title>[^<]*<\/title>/g), path).toHaveLength(1);
    }
  });

  it('links nowhere but its own pages', () => {
    const ok = /^(?:\/|\/events\/|\/events\/[a-z0-9-]+\/|\/\?e=[a-z0-9-]+|\/favicon\.svg|\/assets\/index-abc123\.css|https:\/\/learnrome\.org\/events\/(?:[a-z0-9-]+\/)?)$/;
    for (const [path, text] of files) {
      for (const href of hrefs(text)) expect(href, path).toMatch(ok);
      for (const m of text.matchAll(/http-equiv="refresh" content="([^"]*)"/g)) expect(m[1], path).toBe('0; url=/events/two-2ce/');
      expect(text.match(/http-equiv="refresh"/g)?.length ?? 0, path).toBe(path === 'events/old-2ce/index.html' ? 1 : 0);
    }
  });
});

describe('what the generator refuses', () => {
  const good: PageEvent = {
    id: 'a-1ce',
    year: 1,
    era: 'regal',
    reliability: 'contested',
    title: 't',
    headline: 'h',
    body: 'b',
    whyItMatters: 'w',
    sources: [],
  };
  const render = (more: Partial<Parameters<typeof renderSite>[0]>) => () => renderSite({ ...real, events: [good], moved: {}, ...more });

  it('renders the plain case it is about to break', () => {
    expect(render({})).not.toThrow();
  });

  it('an event id that is not lower-case words joined by single hyphens', () => {
    const bad = ['a"b', 'a"><script>alert(1)</script>', '../../x', 'a/b', 'a b', 'A-1ce', 'a--b', '-a', 'a-', '', "a'b", 'a&b', 'a.b', 'a_b', 'a\n', '__proto__', 'aé'];
    for (const id of bad) expect(render({ events: [{ ...good, id }] }), JSON.stringify(id)).toThrow(/cannot be an address/);
    expect(render({ events: [good, { ...good }] })).toThrow(/used twice/);
  });

  it('a moved address whose key or target is not an id', () => {
    for (const key of ['../../index-290bce', '../assets/x-290bce', 'a"><script>alert(1)</script>-290bce', 'UPPER case & spaces 290bce', '/abs/olute/path-290bce', 'x/../a-1ce', ''])
      expect(render({ moved: { [key]: 'a-1ce' } }), JSON.stringify(key)).toThrow(/cannot be an address/);
    // an own key called __proto__, as JSON can make one
    expect(render({ moved: JSON.parse('{"__proto__":"a-1ce"}') })).toThrow(/cannot be an address/);
    for (const to of ['a-1ce/', '../a-1ce', 'a-1ce"', 'https://evil.example/'])
      expect(render({ moved: { 'old-1ce': to } }), JSON.stringify(to)).toThrow(/cannot be an address/);
  });

  it('a moved address that is an event, or that points at none', () => {
    expect(render({ moved: { 'a-1ce': 'a-1ce' } })).toThrow(/does not hold/);
    expect(render({ moved: { 'old-1ce': 'no-such-1ce' } })).toThrow(/does not hold/);
    // a name every object has is still not an event
    expect(render({ moved: { 'old-1ce': 'constructor' } })).toThrow(/does not hold/);
  });

  it('an era or a reliability the pages do not know', () => {
    expect(render({ events: [{ ...good, era: 'constructor' }] })).toThrow(/no era/);
    expect(render({ events: [{ ...good, reliability: 'constructor' }] })).toThrow(/reliability/);
  });

  it('a site address that is not an https origin', () => {
    for (const value of ['', 'not a url', 'learnrome.org', '//learnrome.org', 'javascript:alert(1)//', 'data:text/html,x', 'file:///etc/passwd', 'ftp://learnrome.org', 'http://learnrome.org', 'http://localhost.evil.example', 'https://a"b.example', "https://a'b.example", 'https://a%22b.example'])
      expect(() => siteOrigin(value), JSON.stringify(value)).toThrow(/^SITE_URL: /);
  });

  it('keeps only the origin of a site address', () => {
    expect(siteOrigin('https://learnrome.org')).toBe('https://learnrome.org');
    expect(siteOrigin('https://learnrome.org/')).toBe('https://learnrome.org');
    expect(siteOrigin('HTTPS://Example.ORG:8443/sub/?x=1&y=2#z')).toBe('https://example.org:8443');
    expect(siteOrigin('https://x.example/"><script src="https://evil.example/x.js"></script>')).toBe('https://x.example');
    expect(siteOrigin('https://user:secret@x.example/')).toBe('https://x.example');
    expect(siteOrigin('http://localhost:4404/')).toBe('http://localhost:4404');
    // the pages take an origin and nothing longer
    expect(render({ site: 'https://learnrome.org/' })).toThrow(/not an origin/);
    expect(render({ site: 'https://x.example/"><script>' })).toThrow(/not an origin/);
    expect(render({ site: 'javascript:alert(1)//' })).toThrow(/SITE_URL/);
  });

  it('a stylesheet or policy that did not come from a built index', () => {
    expect(render({ sheet: '/assets/x.css"><script src="/x.js"></script>' })).toThrow(/stylesheet/);
    expect(render({ sheet: 'https://evil.example/x.css' })).toThrow(/stylesheet/);
    expect(render({ policy: 'default-src *"><script>' })).toThrow(/policy/);
    expect(render({ policy: '' })).toThrow(/policy/);
  });

  it('an output folder outside the project', () => {
    const root = '/home/someone/learnrome';
    expect(outputFolder(root, 'dist')).toBe(`${root}/dist`);
    expect(outputFolder(root, '.cache/preview-dist')).toBe(`${root}/.cache/preview-dist`);
    expect(outputFolder(root, 'a/../dist/')).toBe(`${root}/dist`);
    for (const arg of ['..', '../other', '../learnrome-old/dist', 'dist/../..', '/tmp/dist', '/', '.', '', 'dist/..'])
      expect(() => outputFolder(root, arg), JSON.stringify(arg)).toThrow(/not a folder inside the project/);
  });

  it('checks the ids on their own too', () => {
    expect(() => checkIds([{ id: 'a-1ce' }], { 'old-1ce': 'a-1ce' })).not.toThrow();
    expect(() => checkIds([{ id: 'a-1ce' }], { 'old 1ce': 'a-1ce' })).toThrow();
  });
});

describe('reading pages from the corpus', () => {
  const files = renderSite({ ...real, events: FULL_EVENTS, moved: MOVED });
  const ids = FULL_EVENTS.map((e) => e.id);
  const pageOf = (id: string) => files.get(`events/${id}/index.html`)!;
  const count = (text: string, tag: RegExp) => text.match(tag)?.length ?? 0;

  it('writes a page for every event the app shows, and for nothing else', () => {
    expect(ids).toEqual(EVENTS.map((e) => e.id));
    const expected = [...ids, ...Object.keys(MOVED)].map((id) => `events/${id}/index.html`).concat('events/index.html', '404.html', 'sitemap.xml');
    expect([...files.keys()].sort()).toEqual(expected.sort());
    expect(files.size).toBe(ids.length + Object.keys(MOVED).length + 3);
  });

  it('gives each page one heading, its own address and its own title', () => {
    for (const e of FULL_EVENTS) {
      const page = pageOf(e.id);
      expect(count(page, /<h1>/g), e.id).toBe(1);
      expect(page, e.id).toContain(`<link rel="canonical" href="${SITE}/events/${e.id}/">`);
      expect(page, e.id).toContain(`<meta property="og:url" content="${SITE}/events/${e.id}/">`);
      expect(page, e.id).toContain(`<a class="lr-page-open" href="/?e=${e.id}">Open on the globe</a>`);
      expect(page, e.id).not.toContain('noindex');
      expect(count(page, /<h2>Sources<\/h2>/g), e.id).toBe(e.sources.length ? 1 : 0);
      expect(count(page, /<h2>A common mistake<\/h2>/g), e.id).toBe(e.misconception ? 1 : 0);
    }
    expect(count(files.get('events/index.html')!, /<h1>/g)).toBe(1);
    expect(count(files.get('404.html')!, /<h1>/g)).toBe(1);
  });

  it('is made of the templates and nothing else', () => {
    for (const [path, text] of files) expect(withoutTemplate(text), path).not.toMatch(/[<>"]|&(?!(?:amp|lt|gt|quot);)/);
  });

  it('links only to pages that exist', () => {
    const known = new Set(ids);
    for (const [path, text] of files) {
      for (const href of hrefs(text)) {
        const event = /^\/events\/([^/]+)\/$/.exec(href) ?? /^\/\?e=(.+)$/.exec(href);
        if (event) expect(known.has(event[1]), `${path}: ${href}`).toBe(true);
        else if (href.startsWith(SITE)) expect(files.has(`${href.slice(SITE.length + 1)}index.html`), `${path}: ${href}`).toBe(true);
        else expect(['/', '/events/', '/favicon.svg', SHEET], `${path}: ${href}`).toContain(href);
      }
    }
  });

  it('turns to the entry before and the entry after, in the corpus order', () => {
    const turn = (page: string, rel: string) => new RegExp(`<a rel="${rel}" href="/events/([^"]+)/">`).exec(page)?.[1];
    ids.forEach((id, i) => {
      expect(turn(pageOf(id), 'prev'), id).toBe(ids[i - 1]);
      expect(turn(pageOf(id), 'next'), id).toBe(ids[i + 1]);
    });
  });

  it('points every page at the contents', () => {
    for (const id of [...ids, ...Object.keys(MOVED)]) expect(pageOf(id), id).toContain('<a href="/events/">Every entry</a>');
  });

  it('sends a moved address to its entry in one hop and keeps it out of search', () => {
    for (const [from, to] of Object.entries(MOVED)) {
      const page = pageOf(from);
      expect(page, from).toContain(`<meta http-equiv="refresh" content="0; url=/events/${to}/">`);
      expect(page, from).toContain('<meta name="robots" content="noindex">');
      expect(page, from).toContain(`<link rel="canonical" href="${SITE}/events/${to}/">`);
    }
  });

  it('lists every entry once on the contents page, in order, under its era', () => {
    const page = files.get('events/index.html')!;
    expect(page).toContain('<title>Every entry · LearnRome</title>');
    expect(page).toContain(`<link rel="canonical" href="${SITE}/events/">`);
    const main = page.slice(page.indexOf('<main'), page.indexOf('</main>'));
    expect([...main.matchAll(/<a href="\/events\/([^"]+)\/">/g)].map((m) => m[1])).toEqual(ids);
    const used = ERAS.filter((era) => FULL_EVENTS.some((e) => e.era === era.id));
    expect([...main.matchAll(/<h2>([^<]*)<\/h2>/g)].map((m) => m[1])).toEqual(used.map((era) => esc(era.name)));
    // each row sits under its own era's heading
    const sections = main.split('<h2>').slice(1);
    used.forEach((era, i) => {
      const there = [...sections[i].matchAll(/href="\/events\/([^"]+)\/"/g)].map((m) => m[1]);
      expect(there, era.name).toEqual(FULL_EVENTS.filter((e) => e.era === era.id).map((e) => e.id));
    });
    // a date and a title, nothing more: every row, in the corpus's order, in exactly this shape
    const rows = [...main.matchAll(/<li>[\s\S]*?<\/li>/g)].map((m) => m[0]);
    expect(rows).toHaveLength(FULL_EVENTS.length);
    rows.forEach((row, i) => {
      const e = FULL_EVENTS[i];
      expect(row, e.id).toBe(`<li><span>${esc(formatEventRange(e))}</span> <a href="/events/${e.id}/">${inline(e.title)}</a></li>`);
    });
  });

  it('answers a missing address with a page that is kept out of search and claims no address', () => {
    const page = files.get('404.html')!;
    expect(page).toContain('<meta name="robots" content="noindex">');
    expect(page).not.toContain('rel="canonical"');
    expect(page).not.toContain('http-equiv="refresh"');
    expect(page).toContain('<h1>Nothing at this address</h1>');
    expect(page).toContain(`<meta http-equiv="Content-Security-Policy" content="${POLICY}">`);
    expect(page).toContain(`<link rel="stylesheet" href="${SHEET}">`);
    // it is served from any path, so nothing in it may be relative to where it is
    for (const href of hrefs(page)) expect(href).toMatch(/^\//);
    expect(hrefs(page)).toEqual(expect.arrayContaining(['/', '/events/']));
  });

  it('lists the globe, the contents and every event in the sitemap, and no moved address', () => {
    const locs = [...files.get('sitemap.xml')!.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual([`${SITE}/`, `${SITE}/events/`, ...ids.map((id) => `${SITE}/events/${id}/`)]);
    for (const from of Object.keys(MOVED)) expect(locs).not.toContain(`${SITE}/events/${from}/`);
  });
});
