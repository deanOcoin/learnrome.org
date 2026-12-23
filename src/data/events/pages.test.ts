// the reading pages and the rulers' pages (scripts/lib/pages.mjs) are most of the site's
// documents and are written by hand-rolled templates, so they are rendered here twice: from a
// corpus, a roster and a story that are trying to break out of the markup, and from the real ones.

import { describe, expect, it } from 'vitest';
import { coinSvg, Path } from '../../../scripts/lib/coin-svg.mjs';
import {
  checkIds,
  esc,
  inline,
  outputFolder,
  paragraphs,
  renderSite,
  siteOrigin,
  storyChapters,
  type PageEvent,
  type PageRulers,
} from '../../../scripts/lib/pages.mjs';
import { ENDINGS, ERA_TITLES, groups } from '../../rulers/order';
import { ROSTER } from '../../rulers/roster';
import type { RulerStory } from '../../rulers/stories/types';
import type { QA, Ruler } from '../../rulers/types';
import * as words from '../../rulers/view/model';
import { drawCoinPortrait } from '../../stage/kit/figures/coin';
import type { Caption, Story } from '../../stage/script';
import { ERAS, formatEventDate, formatEventRange, formatYear } from '../../types';
import { FULL_EVENTS } from './full';
import { EVENTS } from './index';
import { MOVED } from './moved';

const SITE = 'https://learnrome.org';
const SHEET = '/assets/index-abc123.css';
const FONT = '/assets/inter-latin-opsz-normal-abc123.woff2';
const POLICY = "default-src 'self'; script-src 'self'";
const real = { eras: ERAS, formatEventDate, formatEventRange, formatYear, site: SITE, sheet: SHEET, font: FONT, policy: POLICY };

// every story written so far, found the way the app finds them (src/rulers/stories/index.ts)
const STORIES: Record<string, RulerStory> = Object.fromEntries(
  Object.entries(import.meta.glob<{ default: RulerStory }>('../../rulers/stories/*/index.ts', { eager: true })).map(([path, m]) => [
    path.split('/').slice(-2)[0],
    m.default,
  ])
);
// each ruler's coin, struck as build-pages strikes it
const strike = (r: Ruler, px: number) => coinSvg(drawCoinPortrait, r.coin, px, r.tier === 'grey');
const RULERS: PageRulers = { roster: ROSTER, stories: STORIES, eras: ERA_TITLES, endings: ENDINGS, words, coin: strike };
const COIN_FILES = ['coin.svg', 'coin-small.svg'];
// a roster of one grey ruler and no story, for the tests that are about the events
const quiet: Ruler = {
  id: 'quiet',
  name: 'Quiet',
  role: 'emperor',
  realm: 'Rome',
  era: 'principate',
  from: 1,
  to: 2,
  came: 'Came.',
  ended: { how: 'natural', line: 'Ended.' },
  tier: 'grey',
  line: 'A line',
  card: 'A card.',
  events: [],
  coin: { beard: 'none', hair: 'short', crown: 'none' },
};
const QUIET: PageRulers = { ...RULERS, roster: [quiet], stories: {} };

// every tag the templates write, as exactly as it is written. a tag that carries anything
// more (an attribute a value broke into) does not match and is left behind
const VALUE = '[^"<>]*';
const TEMPLATE_TAGS = [
  /<!doctype html>/g,
  /<html lang="en">/g,
  /<\/(?:html|head|title|body|header|main|footer|nav|p|h1|h2|h3|ul|li|em|strong|small|span|a|div|blockquote)>/g,
  /<(?:head|title|p|h1|h2|h3|ul|li|em|strong|small|span)>/g,
  /<meta charset="UTF-8">/g,
  new RegExp(`<meta (?:name|property)="[a-z:_-]+" content="${VALUE}">`, 'g'),
  new RegExp(`<meta http-equiv="Content-Security-Policy" content="${VALUE}">`, 'g'),
  /<meta http-equiv="refresh" content="0; url=\/events\/[a-z0-9-]+\/">/g,
  new RegExp(`<link rel="(?:canonical|stylesheet)" href="${VALUE}">`, 'g'),
  new RegExp(`<link rel="preload" href="${VALUE}" as="font" type="font/woff2" crossorigin>`, 'g'),
  /<link rel="icon" href="\/favicon\.svg" type="image\/svg\+xml">/g,
  // the home-screen icon and the manifest that names the site (public/)
  /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png">/g,
  /<link rel="manifest" href="\/manifest\.webmanifest">/g,
  /<body class="lr-page">/g,
  /<(?:header|main|footer|p|ul|li|div|span|blockquote) class="lr-page-[a-z-]+">/g,
  /<nav class="lr-page-turn" aria-label="Previous and next">/g,
  /<nav class="lr-page-eras" aria-label="Eras">/g,
  /<h2 id="[a-z0-9-]+">/g,
  new RegExp(`<a(?: class="lr-page-(?:mark|open|play|see)"| rel="(?:prev|next)")? href="${VALUE}">`, 'g'),
  /<img class="lr-page-coin" src="\/rulers\/[a-z0-9-]+\/coin\.svg" alt="" width="112" height="112">/g,
  /<img class="lr-page-coin" src="\/rulers\/[a-z0-9-]+\/coin-small\.svg" alt="" width="44" height="44" loading="lazy">/g,
  // the sitemap's
  /<\?xml version="1\.0" encoding="UTF-8"\?>/g,
  /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/g,
  /<\/?(?:urlset|url|loc)>/g,
];
const withoutTemplate = (text: string) => TEMPLATE_TAGS.reduce((rest, tag) => rest.replace(tag, ''), text);
// the markup alone: attribute values and the text between tags taken out
const skeleton = (text: string) => text.replace(/"[^"]*"/g, '""').replace(/>[^<]*</g, '><');
const hrefs = (text: string) => [...text.matchAll(/ href="([^"]*)"/g)].map((m) => m[1]);
const srcs = (text: string) => [...text.matchAll(/ src="([^"]*)"/g)].map((m) => m[1]);
// a coin is shapes and colours, nothing else: the tags and attributes the coin drawer writes, each
// value numbers, a colour or a name, a paint or a shape from the file itself (check-dist's rule)
const COIN_TAG = /<\/?(?:svg|defs|g|path|circle|use|radialGradient|linearGradient|stop)(?:\s+(?:xmlns|width|height|viewBox|id|d|transform|fill|fill-rule|stroke|stroke-width|stroke-linejoin|stroke-linecap|opacity|cx|cy|r|fx|fy|fr|x1|y1|x2|y2|gradientUnits|offset|stop-color|href)="[^"<>]*")*\s*\/?>/g;
const coinOk = (svg: string) =>
  svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="') &&
  svg.replace(COIN_TAG, '').trim() === '' &&
  [...svg.matchAll(/\s([a-zA-Z][\w-]*)="([^"]*)"/g)].every(([, k, v]) =>
    k === 'xmlns' ? v === 'http://www.w3.org/2000/svg' : k === 'href' ? /^#p\d+$/.test(v) : /^[a-zA-Z0-9 .,#()-]*$/.test(v) && !/url\((?!#g\d+\))/.test(v)
  );

describe('reading pages from hostile data', () => {
  // everything a field could use to leave its place: closing tags for what the templates
  // open, a script, a handler, both quotes, a bare and a ready-made ampersand, a comment,
  // a javascript: address, emphasis round markup, a doubled and an unclosed asterisk, a
  // paragraph break, and a whole refresh tag behind a quote
  const nasty = (field: string) =>
    `${field} </title></h1></p></em></a></li></ul></main><script>alert(1)</script> <img src=x onerror="alert(2)"> ` +
    `'single' "double" & &amp; &lt; <!-- note --> javascript:alert(3) *<b onclick="x">bold</b>* **twice** ` +
    `"*quoted*" *open\n\nnext <svg/onload=alert(4)>  "><meta http-equiv="refresh" content="0;url=https://evil.example"> ` +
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

  // a roster and a story as hostile as the corpus: every word a reader sees comes from a field
  const ruler = (id: string, more: Partial<Ruler> = {}): Ruler => ({
    id,
    name: nasty('name'),
    full: nasty('full'),
    role: nasty('role'),
    realm: nasty('realm'),
    era: 'principate',
    from: 1,
    to: 3,
    span: nasty('span'),
    came: nasty('came'),
    ended: { how: 'murdered', line: nasty('ended') },
    tier: 'featured',
    line: nasty('line'),
    card: nasty('card'),
    land: { gained: 1000, lost: 10, regained: 20, note: nasty('landnote'), basis: nasty('basis'), when: 'both' },
    deaths: { figure: 5000, counts: nasty('counts'), source: nasty('source'), modern: nasty('modern'), when: 'before' },
    events: ['one-1ce', 'old-2ce'],
    coin: { beard: 'none', hair: 'short', crown: 'none' },
    story: { minutes: 3.5, style: 'cinema' },
    with: [nasty('with'), nasty('with2')],
    ...more,
  });
  const roster = [
    ruler('two-ruler', { era: 'kings', from: -700, to: -680, legend: true, full: undefined, card: undefined, land: undefined, deaths: undefined, with: undefined, story: { minutes: 3, style: 'relief' } }),
    ruler('one-ruler'),
    ruler('three-ruler', { era: 'late', from: 300, to: 310, tier: 'grey', story: undefined, ended: { how: 'natural', line: nasty('ended3') }, deaths: { ...ruler('x').deaths!, figure: null } }),
  ];
  const caption = (at: number, kind: Caption['kind'], field: string, who?: string): Caption => ({ at, dur: 4, text: nasty(field), kind, ...(who ? { who: nasty(who) } : {}) });
  const story: Story = {
    id: 'one-ruler',
    style: 'cinema',
    sources: [nasty('storysource')],
    scenes: [
      {
        kind: 'stage',
        id: 'a',
        dur: 10,
        captions: [caption(1, 'say', 'say1'), caption(5, 'title', 'place1'), caption(6, undefined, 'say2')],
        sources: [],
        set: { sky: { preset: 'dusk' } },
        camera: { keys: [] },
        cast: [],
      },
      {
        kind: 'card',
        id: 'b',
        dur: 8,
        chapter: nasty('chapter1'),
        captions: [caption(1, 'quote', 'quote1', 'who1'), caption(3, 'aside', 'aside1')],
        sources: [],
        card: { title: nasty('cardtitle'), lines: [nasty('cardline')], figure: { value: nasty('value'), label: nasty('label'), note: nasty('fignote') } },
      },
      { kind: 'globe', id: 'c', dur: 8, chapter: nasty('chapter2'), captions: [caption(0, 'say', 'say3')], sources: [], year: 2, shots: [] },
    ],
  };
  const qa: QA[] = [
    { q: nasty('q1'), a: nasty('a1'), events: ['two-2ce', 'old-2ce'] },
    { q: nasty('q2'), a: nasty('a2') },
  ];
  const rulers: PageRulers = {
    roster,
    stories: { 'one-ruler': { story, qa } },
    eras: { kings: nasty('erakings'), principate: nasty('eraprincipate'), late: nasty('eralate') },
    endings: ENDINGS.map((e) => ({ how: e.how, label: nasty(`end${e.how}`) })),
    words: { ...words, LOOKS: { ...words.LOOKS, cinema: nasty('look') } },
    coin: strike,
  };
  const input = { ...real, events, moved, eras, rulers };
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
  // every string in the rulers' inputs tamed the same way: ids, eras and kinds carry none of the four
  const tameAll = <T,>(v: T): T =>
    (typeof v === 'string'
      ? tame(v)
      : Array.isArray(v)
        ? v.map(tameAll)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tameAll(x)]))
          : v) as T;
  const tamed = renderSite({
    ...input,
    events: events.map(tameEvent),
    eras: eras.map((e) => ({ ...e, name: tame(e.name) })),
    rulers: { ...rulers, roster: tameAll(roster), stories: tameAll(rulers.stories), eras: tameAll(rulers.eras), endings: tameAll(rulers.endings), words: { ...words, LOOKS: tameAll(rulers.words.LOOKS) } },
  });

  it('writes every kind of page', () => {
    expect([...files.keys()].sort()).toEqual(
      [
        '404.html',
        'events/index.html',
        'events/old-2ce/index.html',
        'events/one-1ce/index.html',
        'events/three-3ce/index.html',
        'events/two-2ce/index.html',
        'rulers/index.html',
        'rulers/one-ruler/index.html',
        'rulers/three-ruler/index.html',
        'rulers/two-ruler/index.html',
        ...['one-ruler', 'two-ruler', 'three-ruler'].flatMap((id) => COIN_FILES.map((f) => `rulers/${id}/${f}`)),
        'sitemap.xml',
      ].sort()
    );
  });

  it('carries the hostile text, escaped, in every field', () => {
    const page = files.get('events/one-1ce/index.html')!;
    for (const field of ['datenote', 'title', 'headline', 'body', 'why', 'claim', 'correction', 'author', 'work', 'note', 'author2', 'work2', 'era', 'name'])
      expect(page, field).toContain(`${field} &lt;/title&gt;`);
    expect(page).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(page).toContain('<em>&lt;b onclick=&quot;x&quot;&gt;bold&lt;/b&gt;</em>');
    expect(files.get('events/index.html')!).toContain('era2 &lt;/title&gt;');
  });

  it("carries a ruler's hostile text, escaped, in every field", () => {
    const page = files.get('rulers/one-ruler/index.html')!;
    for (const field of [
      'name', 'full', 'Role', 'realm', 'span', 'came', 'ended', 'line', 'card', 'landnote', 'basis', 'counts', 'source', 'modern', 'with', 'with2',
      'endmurdered', 'look', 'storysource', 'say1', 'place1', 'say2', 'chapter1', 'quote1', 'who1', 'aside1', 'cardtitle',
      'cardline', 'value', 'label', 'fignote', 'chapter2', 'say3', 'q1', 'a1', 'q2', 'a2',
    ])
      expect(page, field).toContain(`${field} &lt;/title&gt;`);
    expect(page).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(page).toContain('<em>&lt;b onclick=&quot;x&quot;&gt;bold&lt;/b&gt;</em>');
    // the head's words are the same, escaped and without emphasis
    const head = page.slice(0, page.indexOf('</head>'));
    expect(head).toContain('<title>name &lt;/title&gt;');
    expect(head).toContain('<meta name="description" content="line &lt;/title&gt;');
    const grey = files.get('rulers/three-ruler/index.html')!;
    for (const field of ['card', 'ended3', 'endnatural']) expect(grey, field).toContain(`${field} &lt;/title&gt;`);
    const list = files.get('rulers/index.html')!;
    for (const field of ['name', 'line', 'erakings', 'eraprincipate', 'eralate', 'endmurdered', 'endnatural']) expect(list, field).toContain(`${field} &lt;/title&gt;`);
    // an era's name twice over, as its heading and as the way down to it
    expect(list.match(/erakings &lt;\/title&gt;/g)).toHaveLength(2);
  });

  it('leaves nothing in a page but the tags the templates write', () => {
    for (const [path, text] of files) {
      if (path.endsWith('.svg')) continue;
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
    const ok =
      /^(?:\/|\/events\/|\/events\/[a-z0-9-]+\/|\/\?e=[a-z0-9-]+|\/rulers\/|\/rulers\/[a-z0-9-]+\/|\/\?r=(?:[a-z0-9-]+(?:&amp;play)?)?|\/favicon\.svg|\/apple-touch-icon\.png|\/manifest\.webmanifest|\/assets\/index-abc123\.css|\/assets\/inter-latin-opsz-normal-abc123\.woff2|https:\/\/learnrome\.org\/(?:events|rulers)\/(?:[a-z0-9-]+\/)?|#[a-z0-9-]+)$/;
    for (const [path, text] of files) {
      for (const href of hrefs(text).filter((h) => !path.endsWith('.svg') || !/^#p\d+$/.test(h))) expect(href, path).toMatch(ok);
      // and shows nothing but a coin the build writes beside it
      for (const src of srcs(text)) expect(files.has(src.slice(1)) && /^\/rulers\/[a-z0-9-]+\/coin(?:-small)?\.svg$/.test(src), `${path}: ${src}`).toBe(true);
      for (const m of text.matchAll(/http-equiv="refresh" content="([^"]*)"/g)) expect(m[1], path).toBe('0; url=/events/two-2ce/');
      expect(text.match(/http-equiv="refresh"/g)?.length ?? 0, path).toBe(path === 'events/old-2ce/index.html' ? 1 : 0);
    }
  });

  it("strikes each ruler's coins from its features alone, whatever the roster's words", () => {
    for (const r of roster) {
      for (const f of COIN_FILES) {
        const svg = files.get(`rulers/${r.id}/${f}`)!;
        expect(coinOk(svg), `${r.id} ${f}`).toBe(true);
        expect(svg, `${r.id} ${f}`).toBe(strike(r, f === 'coin.svg' ? 112 : 44));
      }
    }
    expect(files.get('rulers/one-ruler/index.html')).toContain('<img class="lr-page-coin" src="/rulers/one-ruler/coin.svg" alt="" width="112" height="112">');
  });

  it('sends a link to a moved entry straight to the entry that tells it now', () => {
    const page = files.get('rulers/one-ruler/index.html')!;
    expect(hrefs(page)).not.toContain('/events/old-2ce/');
    expect(hrefs(page).filter((h) => h === '/events/two-2ce/')).toHaveLength(3);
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
  const render = (more: Partial<Parameters<typeof renderSite>[0]>) => () => renderSite({ ...real, events: [good], moved: {}, rulers: QUIET, ...more });
  // a featured ruler with a story of one scene, for what can go wrong in either
  const lead: Ruler = { ...quiet, id: 'lead', tier: 'featured', card: undefined, events: ['a-1ce'], story: { minutes: 3, style: 'relief' } };
  const scene: Story['scenes'][number] = { kind: 'card', id: 's', dur: 6, captions: [{ at: 0, dur: 4, text: 'Said.' }], sources: [], card: {} };
  const told: RulerStory = { story: { id: 'lead', style: 'relief', scenes: [scene], sources: [] }, qa: [{ q: 'Q?', a: 'A.', events: ['a-1ce'] }] };
  const rulers = (more: Partial<PageRulers>) => render({ rulers: { ...QUIET, roster: [lead, quiet], stories: { lead: told }, ...more } });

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
    expect(render({ font: 'https://evil.example/x.woff2' })).toThrow(/font/);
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

  it('renders the plain roster and story it is about to break', () => {
    expect(rulers({})).not.toThrow();
  });

  it('a ruler id that cannot be an address, or one used twice', () => {
    for (const id of ['a"b', 'a"><script>alert(1)</script>', '../../x', 'a/b', 'a b', 'Trajan', 'a--b', '-a', 'a-', '', '__proto__', 'a.b', 'aé'])
      expect(rulers({ roster: [lead, { ...quiet, id }] }), JSON.stringify(id)).toThrow(/cannot be an address/);
    expect(rulers({ roster: [lead, quiet, { ...quiet }] })).toThrow(/used twice/);
  });

  it("a ruler's era, ending, tier or years the pages do not know", () => {
    expect(rulers({ roster: [lead, { ...quiet, era: 'constructor' as Ruler['era'] }] })).toThrow(/no era/);
    // an era's name is an anchor in the list, so it has to be an id as well as an era
    expect(rulers({ eras: { ...ERA_TITLES, 'a" onclick="x': 'Odd' }, roster: [lead, { ...quiet, era: 'a" onclick="x' as Ruler['era'] }] })).toThrow(/cannot be an address/);
    expect(rulers({ roster: [lead, { ...quiet, ended: { how: 'constructor' as Ruler['ended']['how'], line: 'x' } }] })).toThrow(/ended in no way/);
    expect(rulers({ roster: [lead, { ...quiet, tier: 'minor' as Ruler['tier'] }] })).toThrow(/neither featured nor grey/);
    expect(rulers({ roster: [lead, { ...quiet, from: 1.5 }] })).toThrow(/whole numbers/);
    expect(rulers({ roster: [lead, { ...quiet, to: '2' as unknown as number }] })).toThrow(/whole numbers/);
  });

  it('a link to an entry the corpus does not have', () => {
    for (const id of ['no-such-1ce', 'constructor', '__proto__', '../a-1ce', 'a-1ce"><script>', 'https://evil.example/'])
      expect(rulers({ roster: [lead, { ...quiet, events: [id] }] }), JSON.stringify(id)).toThrow(/no entry/);
    expect(rulers({ stories: { lead: { ...told, qa: [{ q: 'Q?', a: 'A.', events: ['no-such-1ce'] }] } } })).toThrow(/no entry/);
    // a moved address is a fine link: it is told in another entry now
    expect(render({ moved: { 'old-1ce': 'a-1ce' }, rulers: { ...QUIET, roster: [{ ...quiet, events: ['old-1ce'] }] } })).not.toThrow();
  });

  it('a story for no featured ruler, under a name that is no id, or filed under another', () => {
    expect(rulers({ stories: { lead: told, quiet: { ...told, story: { ...told.story, id: 'quiet' } } } })).toThrow(/no featured ruler/);
    expect(rulers({ stories: { nobody: { ...told, story: { ...told.story, id: 'nobody' } } } })).toThrow(/no featured ruler/);
    expect(rulers({ stories: JSON.parse('{"__proto__":{"story":{"id":"lead"},"qa":[]}}') })).toThrow(/cannot be an address/);
    expect(rulers({ stories: { 'a"b': told } })).toThrow(/cannot be an address/);
    expect(rulers({ stories: { lead: { ...told, story: { ...told.story, id: 'quiet' } } } })).toThrow(/says it is/);
  });

  it('no way to strike the coins, or a coin that is not an svg', () => {
    expect(rulers({ coin: undefined as unknown as PageRulers['coin'] })).toThrow(/coins/);
    expect(rulers({ coin: () => '<html><script>alert(1)</script>' })).toThrow(/not an svg/);
  });

  it('a story with a look or a length the pages do not know, or a caption of a kind they do not', () => {
    expect(rulers({ roster: [{ ...lead, story: { minutes: 3, style: 'constructor' as 'relief' } }, quiet] })).toThrow(/no look/);
    expect(rulers({ roster: [{ ...lead, story: undefined }, quiet] })).toThrow(/no look/);
    expect(rulers({ roster: [{ ...lead, story: { minutes: 0, style: 'relief' } }, quiet] })).toThrow(/no length/);
    const odd = { ...scene, captions: [{ at: 0, dur: 4, text: 'x', kind: 'shout' as Caption['kind'] }] };
    expect(rulers({ stories: { lead: { ...told, story: { ...told.story, scenes: [odd] } } } })).toThrow(/kind the pages do not know/);
  });
});

describe('reading pages from the corpus', () => {
  const files = renderSite({ ...real, events: FULL_EVENTS, moved: MOVED, rulers: RULERS });
  const ids = FULL_EVENTS.map((e) => e.id);
  const pageOf = (id: string) => files.get(`events/${id}/index.html`)!;
  const count = (text: string, tag: RegExp) => text.match(tag)?.length ?? 0;

  it('writes a page for every event the app shows and every ruler, and for nothing else', () => {
    expect(ids).toEqual(EVENTS.map((e) => e.id));
    const expected = [...ids, ...Object.keys(MOVED)]
      .map((id) => `events/${id}/index.html`)
      .concat(ROSTER.flatMap((r) => [`rulers/${r.id}/index.html`, ...COIN_FILES.map((f) => `rulers/${r.id}/${f}`)]))
      .concat('events/index.html', 'rulers/index.html', '404.html', 'sitemap.xml');
    expect([...files.keys()].sort()).toEqual(expected.sort());
    expect(files.size).toBe(ids.length + Object.keys(MOVED).length + ROSTER.length * 3 + 4);
  });

  it('gives each page one heading, its own address and its own title', () => {
    for (const e of FULL_EVENTS) {
      const page = pageOf(e.id);
      expect(count(page, /<h1>/g), e.id).toBe(1);
      expect(page, e.id).toContain(`<link rel="canonical" href="${SITE}/events/${e.id}/">`);
      expect(page, e.id).toContain(`<meta property="og:url" content="${SITE}/events/${e.id}/">`);
      expect(page, e.id).toContain(`<a class="lr-page-open" href="/?e=${e.id}">Open on the globe</a>`);
      // the way into the app under the first paragraph names the entry's own year, and the foot's
      // link carries the entry too: neither drops a reader at the opening
      // an entry longer than a century is no one year: its button says "it"
      const seen = e.yearEnd != null && e.yearEnd - e.year > 100 ? 'it' : formatYear(e.year);
      expect(page, e.id).toContain(`<p class="lr-page-watch"><a class="lr-page-see" href="/?e=${e.id}">See ${seen} on the globe</a></p>`);
      expect(page.slice(page.indexOf('<footer')), e.id).toContain(`<a href="/?e=${e.id}">Open the globe</a>`);
      expect(page, e.id).not.toContain('noindex');
      expect(count(page, /<h2>Sources<\/h2>/g), e.id).toBe(e.sources.length ? 1 : 0);
      expect(count(page, /<h2>A common mistake<\/h2>/g), e.id).toBe(e.misconception ? 1 : 0);
    }
    expect(count(files.get('events/index.html')!, /<h1>/g)).toBe(1);
    expect(count(files.get('404.html')!, /<h1>/g)).toBe(1);
  });

  it('names the year on the way into the app, except for an entry longer than a century', () => {
    expect(pageOf('cannae-216bce')).toContain('>See 216 BCE on the globe</a>');
    const long = FULL_EVENTS.filter((e) => e.yearEnd != null && e.yearEnd - e.year > 100);
    expect(long.length).toBeGreaterThan(0);
    for (const e of long) {
      expect(pageOf(e.id), e.id).toContain(`<a class="lr-page-see" href="/?e=${e.id}">See it on the globe</a>`);
      expect(pageOf(e.id), e.id).not.toMatch(/>See \d+ (?:BCE|CE) on the globe</);
    }
    // a span of a century or less keeps its first year
    const short = FULL_EVENTS.find((e) => e.yearEnd != null && e.yearEnd !== e.year && e.yearEnd - e.year <= 100)!;
    expect(pageOf(short.id), short.id).toContain(`>See ${formatYear(short.year)} on the globe</a>`);
  });

  it('is made of the templates and nothing else, and the coins of shapes and colours', () => {
    for (const [path, text] of files) {
      if (path.endsWith('.svg')) expect(coinOk(text), path).toBe(true);
      else expect(withoutTemplate(text), path).not.toMatch(/[<>"]|&(?!(?:amp|lt|gt|quot);)/);
    }
  });

  it('links only to pages that exist', () => {
    const known = new Set(ids);
    const rulerIds = new Set(ROSTER.map((r) => r.id));
    for (const [path, text] of files) {
      for (const src of srcs(text)) expect(files.has(src.slice(1)), `${path}: ${src}`).toBe(true);
      if (path.endsWith('.svg')) continue;
      // a way down the page goes to something on it
      for (const href of hrefs(text).filter((h) => h.startsWith('#'))) expect(text, `${path}: ${href}`).toContain(` id="${href.slice(1)}"`);
      for (const href of hrefs(text).filter((h) => !h.startsWith('#'))) {
        const event = /^\/events\/([^/]+)\/$/.exec(href) ?? /^\/\?e=(.+)$/.exec(href);
        const ruler = /^\/rulers\/([^/]+)\/$/.exec(href) ?? /^\/\?r=([^&]+)$/.exec(href);
        const story = /^\/\?r=([^&]+)&amp;play$/.exec(href);
        if (event) expect(known.has(event[1]), `${path}: ${href}`).toBe(true);
        else if (ruler) expect(rulerIds.has(ruler[1]), `${path}: ${href}`).toBe(true);
        else if (story) expect(Object.hasOwn(STORIES, story[1]), `${path}: ${href}`).toBe(true);
        else if (href.startsWith(SITE)) expect(files.has(`${href.slice(SITE.length + 1)}index.html`), `${path}: ${href}`).toBe(true);
        else expect(['/', '/events/', '/rulers/', '/?r=', '/favicon.svg', '/apple-touch-icon.png', '/manifest.webmanifest', SHEET, FONT], `${path}: ${href}`).toContain(href);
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
    // asked for before the sheet that names it
    expect(page.indexOf(`<link rel="preload" href="${FONT}" as="font" type="font/woff2" crossorigin>`)).toBeGreaterThan(0);
    expect(page.indexOf(FONT)).toBeLessThan(page.indexOf(SHEET));
    // it is served from any path, so nothing in it may be relative to where it is
    for (const href of hrefs(page)) expect(href).toMatch(/^\//);
    expect(hrefs(page)).toEqual(expect.arrayContaining(['/', '/events/', '/rulers/']));
  });

  it('lists the globe, the contents, every event, the rulers and every ruler in the sitemap, and no moved address', () => {
    const locs = [...files.get('sitemap.xml')!.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual([
      `${SITE}/`,
      `${SITE}/events/`,
      ...ids.map((id) => `${SITE}/events/${id}/`),
      `${SITE}/rulers/`,
      ...ROSTER.map((r) => `${SITE}/rulers/${r.id}/`),
    ]);
    for (const from of Object.keys(MOVED)) expect(locs).not.toContain(`${SITE}/events/${from}/`);
  });

  it('names the rulers whose pages link an entry, and links them back', () => {
    for (const e of FULL_EVENTS) {
      const named = ROSTER.filter((r) => r.events.some((id) => (MOVED[id] ?? id) === e.id));
      const linked = [...pageOf(e.id).matchAll(/<a href="\/rulers\/([^"]+)\/">/g)].map((m) => m[1]);
      expect(linked, e.id).toEqual(named.map((r) => r.id));
      expect(count(pageOf(e.id), /<h2>Rulers<\/h2>/g), e.id).toBe(named.length ? 1 : 0);
    }
  });

  it('points the contents at the rulers, and the rulers at the contents', () => {
    expect(files.get('events/index.html')!).toContain('<a href="/rulers/">Every ruler</a>');
    expect(files.get('rulers/index.html')!).toContain('<a href="/events/">Every entry</a>');
  });
});

describe("the rulers' pages from the roster and the stories", () => {
  const files = renderSite({ ...real, events: FULL_EVENTS, moved: MOVED, rulers: RULERS });
  const pageOf = (id: string) => files.get(`rulers/${id}/index.html`)!;
  const count = (text: string, tag: RegExp) => text.match(tag)?.length ?? 0;
  const main = (page: string) => page.slice(page.indexOf('<main'), page.indexOf('</main>'));
  // the part of a page under one heading, up to the next of its rank
  const section = (page: string, title: string) => {
    const at = page.indexOf(`<h2>${title}</h2>`);
    if (at < 0) return '';
    const end = page.indexOf('<h2>', at + 4);
    return page.slice(at, end < 0 ? page.indexOf('</main>') : end);
  };
  const written = ROSTER.filter((r) => Object.hasOwn(STORIES, r.id));

  it('has stories only for featured rulers, so every one of them is told', () => {
    expect(written.length).toBe(Object.keys(STORIES).length);
    expect(written.length).toBeGreaterThan(0);
    for (const r of written) expect(r.tier, r.id).toBe('featured');
  });

  it('gives each page one heading, its own address and its ways into the app', () => {
    for (const r of ROSTER) {
      const page = pageOf(r.id);
      expect(count(page, /<h1>/g), r.id).toBe(1);
      expect(page, r.id).toContain(`<h1>${esc(r.name)}</h1>`);
      expect(page, r.id).toContain(`<link rel="canonical" href="${SITE}/rulers/${r.id}/">`);
      expect(page, r.id).toContain(`<meta property="og:url" content="${SITE}/rulers/${r.id}/">`);
      // the address opens the rulers' sheet over the globe, so the button promises the app, not the globe
      expect(page, r.id).toContain(`<a class="lr-page-open" href="/?r=${r.id}">Open in the app</a>`);
      expect(page, r.id).toContain(`<title>${esc(r.name)}, ${esc(words.reignRange(r))} · LearnRome</title>`);
      expect(page, r.id).not.toContain('noindex');
      // the story to watch, only where there is one written
      const watch = `<a class="lr-page-play" href="/?r=${r.id}&amp;play">Watch the story</a>`;
      expect(page.includes(watch), r.id).toBe(Object.hasOwn(STORIES, r.id));
      expect(count(page, /<h2>The story<\/h2>/g), r.id).toBe(Object.hasOwn(STORIES, r.id) ? 1 : 0);
      expect(page, r.id).toContain('<h2>How it ended</h2>');
      expect(page, r.id).toContain('<h2>The reign in figures</h2>');
      // the coin beside the name, the app's own drawing, grey for a ruler in grey
      expect(page, r.id).toContain(`<img class="lr-page-coin" src="/rulers/${r.id}/coin.svg" alt="" width="112" height="112">\n<div class="lr-page-title">`);
      expect(files.get(`rulers/${r.id}/coin.svg`), r.id).toBe(strike(r, 112));
      expect(files.get(`rulers/${r.id}/coin-small.svg`), r.id).toBe(strike(r, 44));
      // a grey ruler's card, and a featured one's none
      if (r.card) expect(page, r.id).toContain(paragraphs(r.card));
    }
  });

  it('tells every word of each story written, chapter by chapter', () => {
    for (const r of written) {
      const { story } = STORIES[r.id];
      const told = section(pageOf(r.id), 'The story');
      const chapters = storyChapters(story);
      expect(chapters.map((c) => c.scenes.length).reduce((a, b) => a + b, 0), r.id).toBe(story.scenes.length);
      // a heading for each chapter that has a title, in order
      expect([...told.matchAll(/<h3>([^<]*(?:<em>[^<]*<\/em>[^<]*)*)<\/h3>/g)].map((m) => m[1]), r.id).toEqual(chapters.filter((c) => c.title).map((c) => inline(c.title)));
      for (const s of story.scenes) {
        for (const c of s.captions) expect(told, `${r.id} ${s.id}: ${c.text}`).toContain(inline(c.text));
        if (s.kind === 'card') for (const l of [s.card.title, ...(s.card.lines ?? [])].filter(Boolean)) expect(told, `${r.id} ${s.id}`).toContain(inline(l!));
      }
      expect(told, r.id).toContain(`On LearnRome it is told ${esc(words.LOOKS[r.story!.style])}.`);
      expect(section(pageOf(r.id), 'Sources'), r.id).toContain(`<li>${inline(story.sources[0])}</li>`);
    }
  });

  it('asks every question after the story and answers it, with the entries it touches', () => {
    for (const r of written) {
      const { qa } = STORIES[r.id];
      const asked = section(pageOf(r.id), `Questions about ${esc(r.name)}`);
      expect([...asked.matchAll(/<h3>([\s\S]*?)<\/h3>/g)].map((m) => m[1]), r.id).toEqual(qa.map((x) => inline(x.q)));
      for (const x of qa) {
        expect(asked, `${r.id}: ${x.q}`).toContain(paragraphs(x.a));
        for (const e of x.events ?? []) expect(asked, `${r.id}: ${x.q}`).toContain(`<a href="/events/${MOVED[e] ?? e}/">`);
      }
    }
  });

  it('gives every figure what it counts, who claims it and what historians make of it', () => {
    for (const r of ROSTER) {
      const figures = section(pageOf(r.id), 'The reign in figures');
      expect(figures, r.id).toContain('<h3>Years on the throne</h3>');
      if (r.land) expect(figures, r.id).toContain(`<p>${inline(words.tidy(r.land.note))}</p>`);
      if (r.deaths) {
        expect(figures, r.id).toContain(`<span>What is counted</span>${inline(r.deaths.counts)}`);
        expect(figures, r.id).toContain(`<p class="lr-page-basis">${inline(r.deaths.source)}</p>`);
        expect(figures, r.id).toContain(`<span>What historians think</span>${inline(r.deaths.modern)}`);
      }
      // an unknown is said as one, never as nought
      if (r.deaths && r.deaths.figure === null) expect(figures, r.id).toContain('<p class="lr-page-figure">No figure</p>');
      if (r.land && r.land.gained === null) expect(figures, r.id).toContain('<p class="lr-page-figure">No fair figure</p>');
    }
  });

  it('lists the entries about the reign, in the corpus order, each a page that exists', () => {
    for (const r of ROSTER) {
      const listed = [...section(pageOf(r.id), 'In the timeline').matchAll(/<a href="\/events\/([^"]+)\/">/g)].map((m) => m[1]);
      expect(listed, r.id).toEqual(r.events.map((e) => MOVED[e] ?? e));
    }
  });

  it('turns to the ruler before and the ruler after, in the roster order', () => {
    const turn = (page: string, rel: string) => new RegExp(`<a rel="${rel}" href="/rulers/([^"]+)/">`).exec(page)?.[1];
    ROSTER.forEach((r, i) => {
      expect(turn(pageOf(r.id), 'prev'), r.id).toBe(ROSTER[i - 1]?.id);
      expect(turn(pageOf(r.id), 'next'), r.id).toBe(ROSTER[i + 1]?.id);
      expect(pageOf(r.id), r.id).toContain('<a href="/rulers/">Every ruler</a>');
    });
  });

  it('lists every ruler once, under its era, as the sheet groups them', () => {
    const page = files.get('rulers/index.html')!;
    expect(page).toContain('<title>Every ruler · LearnRome</title>');
    expect(page).toContain(`<link rel="canonical" href="${SITE}/rulers/">`);
    expect(page).toContain('<a class="lr-page-open" href="/?r=">Open in the app</a>');
    expect(count(page, /<h1>/g)).toBe(1);
    const body = main(page);
    const sheet = groups();
    expect([...body.matchAll(/<h2 id="([^"]+)">([^<]*) <span>/g)].map((m) => [m[1], m[2]])).toEqual(sheet.map((g) => [g.era, esc(g.title)]));
    // the eras' names at the head, in the same order, each going to its heading
    expect([...body.matchAll(/<a href="#([^"]+)">([^<]*)<\/a>/g)].map((m) => [m[1], m[2]])).toEqual(sheet.map((g) => [g.era, esc(g.title)]));
    const sections = body.split('<h2 ').slice(1);
    sheet.forEach((g, i) => {
      expect([...sections[i].matchAll(/<a href="\/rulers\/([^"]+)\/">/g)].map((m) => m[1]), g.title).toEqual(g.rulers.map((r) => r.id));
      expect(sections[i], g.title).toContain(`<span>${esc(words.datesLine({ from: g.first, to: g.last }))}</span>`);
    });
    // a grey ruler's row is quieter, and only a written story is offered
    for (const r of ROSTER) {
      const row = new RegExp(`<li[^>]*><span>[^<]*</span> <img [^>]*> <p><a href="/rulers/${r.id}/">[\\s\\S]*?</li>`).exec(body)?.[0] ?? '';
      expect(row, r.id).toContain(`<img class="lr-page-coin" src="/rulers/${r.id}/coin-small.svg" alt="" width="44" height="44" loading="lazy">`);
      expect(row.startsWith('<li class="lr-page-grey">'), r.id).toBe(r.tier === 'grey');
      expect(row.includes('class="lr-page-story"'), r.id).toBe(Object.hasOwn(STORIES, r.id));
      expect(row, r.id).toContain(`<span>${esc(words.reignRange(r))}</span>`);
      expect(row, r.id).toContain(esc(ENDINGS.find((e) => e.how === r.ended.how)!.label));
    }
  });
});

describe("the rulers' coins as svg (scripts/lib/coin-svg.mjs)", () => {
  // a drawing as small as the case it is about, run the way the coin drawer is
  const draw = (f: (ctx: CanvasRenderingContext2D) => void) => coinSvg((ctx) => f(ctx), quiet.coin, 100, false);
  const body = (svg: string) => svg.slice(svg.indexOf('\n') + 1, svg.lastIndexOf('</svg>')).trim();

  it('writes a whole circle as a circle, and part of one as an arc that ends where the canvas ends it', () => {
    expect(body(draw((c) => (c.beginPath(), c.arc(10, 20, 5, 0, Math.PI * 2), c.fill())))).toBe('<circle cx="10" cy="20" r="5" fill="#000000"/>');
    expect(body(draw((c) => (c.beginPath(), c.arc(0, 0, 10, 0, Math.PI / 2), c.stroke())))).toBe(
      '<path d="M10 0A10 10 0 0 1 0 10" fill="none" stroke="#000000" stroke-width="1" stroke-linejoin="miter" stroke-linecap="butt"/>'
    );
    // the other way round, and from a point the arc has to be joined to with a line
    expect(body(draw((c) => (c.beginPath(), c.moveTo(0, 0), c.arc(0, 0, 10, 0, Math.PI / 2, true), c.fill())))).toMatch(/^<path d="M0 0L10 0A10 10 0 0 0 0 -10A10 10 0 0 0 -10 0A10 10 0 0 0 0 10" /);
    // a moveTo to where a circle starts is the circle's own start, as the coin's dots are drawn
    expect(body(draw((c) => (c.beginPath(), c.moveTo(15, 20), c.arc(10, 20, 5, 0, Math.PI * 2), c.closePath(), c.fill())))).toBe('<circle cx="10" cy="20" r="5" fill="#000000"/>');
  });

  it('keeps the transform, the alpha and the paint each shape was drawn with', () => {
    const svg = draw((c) => {
      c.save();
      c.scale(2, 2);
      c.translate(1, 1.5);
      c.globalAlpha = 0.5;
      c.fillStyle = '#C0703A';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(4, 0);
      c.lineTo(4, 4);
      c.fill();
      c.restore();
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(1, 1);
      c.stroke();
    });
    expect(body(svg)).toBe(
      '<g transform="matrix(2 0 0 2 2 3)">\n<path d="M0 0L4 0L4 4" fill="#c0703a" opacity="0.5"/>\n</g>\n<path d="M0 0L1 1" fill="none" stroke="#000000" stroke-width="1" stroke-linejoin="miter" stroke-linecap="butt"/>'
    );
  });

  it('writes a gradient once, in the space of the shape it fills, and a shape drawn twice once', () => {
    const svg = draw((c) => {
      const p = new Path2D();
      for (let i = 0; i < 30; i++) p.lineTo(i, (i * 7) % 13);
      const g = c.createRadialGradient(36, 30, 4, 50, 50, 52);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#000000');
      c.fillStyle = g;
      c.fill(p);
      c.strokeStyle = '#123456';
      c.stroke(p);
    });
    expect(svg).toContain('<radialGradient id="g0" gradientUnits="userSpaceOnUse" fx="36" fy="30" fr="4" cx="50" cy="50" r="52"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#000000"/></radialGradient>');
    expect(svg).toContain('<path id="p0" d="M0 0L1 7');
    expect(body(svg).split('\n').slice(-2)).toEqual([
      '<use href="#p0" fill="url(#g0)"/>',
      '<use href="#p0" fill="none" stroke="#123456" stroke-width="1" stroke-linejoin="miter" stroke-linecap="butt"/>',
    ]);
  });

  it('refuses what it cannot write as it is, and leaves Path2D as it found it', () => {
    // a shape with nothing in it paints nothing, so its paint is never asked for
    expect(() => draw((c) => ((c.fillStyle = 'red'), c.fill(new Path2D())))).toThrow(/drew nothing/);
    expect(() => draw((c) => (c.beginPath(), c.arc(0, 0, 1, 0, 1), (c.fillStyle = 'red'), c.fill()))).toThrow(/not a colour/);
    expect(() => draw((c) => (c.beginPath(), c.arc(0, 0, 1, 0, 1), (c.fillStyle = 'url(https://evil.example/x)'), c.fill()))).toThrow(/not a colour/);
    expect(() => draw((c) => (c.beginPath(), c.arc(0, 0, 1, 0, 1), (c.strokeStyle = '#fff" onload="alert(1)'), c.stroke()))).toThrow(/not a colour/);
    expect(() => draw((c) => (c.beginPath(), c.moveTo(Number.NaN, 0)))).toThrow(/not a number/);
    expect(() => draw((c) => (c.beginPath(), c.moveTo(0, 0), c.lineTo(1, 1), (c.lineJoin = 'x' as CanvasLineJoin), c.stroke()))).toThrow(/join or cap/);
    expect(() => draw(() => new Path2D('M0 0L1 1'))).toThrow(/from text/);
    // a canvas feature the svg would not draw stops it, by name, rather than drawing a coin unlike the app's
    expect(() => draw((c) => c.clip())).toThrow(/ctx\.clip, which the pages' svg canvas does not draw/);
    expect(() => draw((c) => (c.shadowBlur = 4))).toThrow(/sets ctx\.shadowBlur/);
    expect(() => draw((c) => (c.globalCompositeOperation = 'multiply'))).toThrow(/sets ctx\.globalCompositeOperation/);
    // and a value the canvas ignores is ignored
    expect(body(draw((c) => ((c.globalAlpha = 2), (c.lineWidth = -1), c.beginPath(), c.arc(1, 1, 1, 0, Math.PI * 2), c.stroke())))).toBe(
      '<circle cx="1" cy="1" r="1" fill="none" stroke="#000000" stroke-width="1" stroke-linejoin="miter" stroke-linecap="butt"/>'
    );
    expect(() => draw(() => undefined)).toThrow(/drew nothing/);
    expect(() =>
      draw(() => {
        throw new Error('the drawer broke');
      })
    ).toThrow(/the drawer broke/);
    expect(Object.hasOwn(globalThis, 'Path2D')).toBe(false);
    expect(new Path().d).toBe('');
  });

  it('draws every ruler, and the rule a coin is held to refuses anything a coin does not hold', () => {
    for (const r of ROSTER) for (const px of [112, 44]) expect(coinOk(strike(r, px)), `${r.id} ${px}`).toBe(true);
    const good = strike(ROSTER[0], 44);
    const close = good.lastIndexOf('</svg>');
    const plant = (s: string) => good.slice(0, close) + s + good.slice(close);
    for (const s of [
      '<script>alert(1)</script>',
      '<circle cx="1" cy="1" r="1" onload="alert(1)"/>',
      '<use href="https://evil.example/x.svg#a"/>',
      '<use href="#p0" style="fill:red"/>',
      'a word',
      '<image href="/og.png"/>',
      '<path d="M0 0" fill="url(https://evil.example/x)"/>',
      '<a href="/"><circle cx="1" cy="1" r="1"/></a>',
      '<foreignObject></foreignObject>',
      '<path d="M0 0" fill="javascript:alert(1)"/>',
    ])
      expect(coinOk(plant(s)), s).toBe(false);
    expect(coinOk(good.replace('xmlns="http://www.w3.org/2000/svg"', 'xmlns="https://evil.example/"'))).toBe(false);
  });
});
