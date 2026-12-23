// the page's own policy is the one protection that travels with the files whatever a host sends,
// and the reading pages copy it from the built index.html. nothing else reads index.html, so an
// edit that loosens the policy, adds an inline script or points at another site would pass every
// other check. the policy is written out here in full on purpose: changing it means changing
// this file too, and public/_headers (src/lib/hosting.test.ts)

import { describe, expect, it } from 'vitest';
import page from '../../index.html?raw';
import buildPages from '../../scripts/build-pages.mjs?raw';
import { coinSvg } from '../../scripts/lib/coin-svg.mjs';
import { renderSite, type PageEvent } from '../../scripts/lib/pages.mjs';
import { ENDINGS, ERA_TITLES } from '../rulers/order';
import type { RulerStory } from '../rulers/stories/types';
import type { Ruler } from '../rulers/types';
import * as words from '../rulers/view/model';
import { drawCoinPortrait } from '../stage/kit/figures/coin';
import { ERAS, formatEventDate, formatEventRange, formatYear } from '../types';

const POLICY =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; " +
  // manifest-src lets the page's own home-screen manifest be read (it falls back to default-src)
  "manifest-src 'self'; worker-src 'none'; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'; trusted-types 'none'";

// comments can hold anything, and say what the tags mean; only the markup counts
const markup = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '');
// a '>' inside a quoted value does not end the tag, or an attribute after it goes unread
const tags = (html: string) => [...markup(html).matchAll(/<[a-z](?:"[^"]*"|'[^']*'|[^'">])*>/gi)].map((m) => m[0]);
const policies = (html: string) =>
  tags(html)
    .filter((t) => /http-equiv\s*=\s*["']?content-security-policy/i.test(t))
    .map((t) => /\bcontent="([^"]*)"/.exec(t)?.[1]);
const referrers = (html: string) =>
  tags(html)
    .filter((t) => /\bname\s*=\s*["']?referrer/i.test(t))
    .map((t) => /\bcontent="([^"]*)"/.exec(t)?.[1]);

describe('index.html', () => {
  it('carries one policy, the one written here', () => {
    expect(policies(page)).toEqual([POLICY]);
  });

  it('states the policy before anything it governs', () => {
    const html = markup(page);
    const at = html.search(/http-equiv="Content-Security-Policy"/);
    expect(at).toBeGreaterThan(0);
    // a script or a stylesheet above the tag would load before the policy applies
    expect(html.slice(0, at)).not.toMatch(/<script|<style|<link[^>]*stylesheet/i);
  });

  it('loads one script, a module from a file', () => {
    const html = markup(page);
    expect([...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => [m[0].slice(0, m[0].indexOf('>') + 1), m[1]])).toEqual([
      ['<script type="module" src="/src/main.tsx">', ''],
    ]);
    expect(html.match(/<script\b/gi)).toHaveLength(1);
  });

  it('has no inline style and no handler', () => {
    expect(markup(page)).not.toMatch(/<style\b/i);
    for (const tag of tags(page)) {
      expect(tag).not.toMatch(/\sstyle\s*=/i);
      expect(tag).not.toMatch(/\son[a-z]+\s*=/i);
      expect(tag).not.toMatch(/(?:javascript|data|vbscript):/i);
    }
  });

  it('names no site but its own', () => {
    const html = markup(page);
    const absolute = [...html.matchAll(/[a-z][a-z0-9+.-]*:\/\/[^\s"'<>]*/gi)].map((m) => m[0]);
    expect(absolute.length).toBeGreaterThan(0);
    for (const url of absolute) expect(url).toMatch(/^https:\/\/learnrome\.org\//);
    // an address that starts with two slashes is another host too
    for (const tag of tags(page)) expect(tag).not.toMatch(/\s(?:href|src|content|action)\s*=\s*["']?\/\//i);
  });

  it('sends no referrer', () => {
    // the address names the open event (?e=), and every tile request would carry it
    expect(referrers(page)).toEqual(['no-referrer']);
  });
});

describe('the reading pages and the rulers’ pages', () => {
  const event = (id: string, year: number): PageEvent => ({
    id,
    year,
    era: ERAS[0].id,
    reliability: 'contested',
    title: 'A title',
    headline: 'A headline.',
    body: 'A body.',
    whyItMatters: 'A reason.',
    sources: [],
  });
  // a ruler with a story and one without, so every part a ruler's page can have is written
  const ruler = (id: string, tier: Ruler['tier']): Ruler => ({
    id,
    name: 'A name',
    role: 'emperor',
    realm: 'Rome',
    era: 'principate',
    from: 1,
    to: 2,
    came: 'Came.',
    ended: { how: 'natural', line: 'Ended.' },
    tier,
    line: 'A line',
    land: { gained: 10, note: 'A note.', basis: 'A basis.' },
    deaths: { figure: 10, counts: 'Counts.', source: 'A source', modern: 'A view.', when: 'reign' },
    events: ['one-1ce'],
    coin: { beard: 'none', hair: 'short', crown: 'none' },
    ...(tier === 'featured' ? { story: { minutes: 3, style: 'relief' as const } } : { card: 'A card.' }),
  });
  const story: RulerStory = {
    story: {
      id: 'told',
      style: 'relief',
      sources: ['A source'],
      scenes: [
        { kind: 'card', id: 'a', dur: 6, captions: [{ at: 0, dur: 4, text: 'Said.' }, { at: 1, dur: 4, text: 'Here.', kind: 'title' }], sources: [], card: { title: 'A card', figure: { value: '1', label: 'a figure' } } },
        { kind: 'card', id: 'b', dur: 6, chapter: 'A chapter', captions: [{ at: 0, dur: 4, text: 'Quoted.', kind: 'quote', who: 'Someone' }, { at: 2, dur: 4, text: 'Aside.', kind: 'aside' }], sources: [], card: {} },
      ],
    },
    qa: [{ q: 'A question?', a: 'An answer.', events: ['two-2ce'] }],
  };
  const files = renderSite({
    events: [event('one-1ce', 1), event('two-2ce', 2)],
    moved: { 'old-1ce': 'one-1ce' },
    eras: ERAS,
    formatEventDate,
    formatEventRange,
    formatYear,
    site: 'https://learnrome.org',
    sheet: '/assets/index-abc123.css',
    font: '/assets/inter-abc123.woff2',
    // what build-pages.mjs reads from the built index.html
    policy: policies(page)[0]!,
    rulers: {
      roster: [ruler('told', 'featured'), ruler('untold', 'featured'), ruler('grey', 'grey')],
      stories: { told: story },
      eras: ERA_TITLES,
      endings: ENDINGS,
      words,
      coin: (r, px) => coinSvg(drawCoinPortrait, r.coin, px, r.tier === 'grey'),
    },
  });
  const html = [...files].filter(([path]) => path.endsWith('.html'));
  const svg = [...files].filter(([path]) => path.endsWith('.svg'));

  it('are every kind the build writes', () => {
    expect(html.map(([path]) => path).sort()).toEqual([
      '404.html',
      'events/index.html',
      'events/old-1ce/index.html',
      'events/one-1ce/index.html',
      'events/two-2ce/index.html',
      'rulers/grey/index.html',
      'rulers/index.html',
      'rulers/told/index.html',
      'rulers/untold/index.html',
    ]);
  });

  it("carry the app's policy and send no referrer", () => {
    for (const [path, text] of html) {
      expect(policies(text), path).toEqual([POLICY]);
      expect(referrers(text), path).toEqual(['no-referrer']);
      expect(text, path).not.toMatch(/<script|<style|\sstyle=|\son[a-z]+=/i);
    }
  });

  it("show each ruler's coin as a file of the site's own, which runs nothing and names nothing", () => {
    expect(svg.map(([path]) => path).sort()).toEqual(
      ['grey', 'told', 'untold'].flatMap((id) => [`rulers/${id}/coin-small.svg`, `rulers/${id}/coin.svg`]).sort()
    );
    for (const [path, text] of html) for (const m of text.matchAll(/<img\b[^>]*\ssrc="([^"]*)"/g)) expect(files.has(m[1].slice(1)), `${path}: ${m[1]}`).toBe(true);
    for (const [path, text] of svg) {
      expect(text, path).not.toMatch(/<script|<style|<foreignObject|<image|\sstyle=|\son[a-z]+=/i);
      // the namespace is a name, not a request; every reference stays inside the file
      expect(text.replace(' xmlns="http://www.w3.org/2000/svg"', ''), path).not.toMatch(/:\/\/|\/\/|javascript:|data:/i);
      for (const m of text.matchAll(/\shref="([^"]*)"/g)) expect(m[1], path).toMatch(/^#p\d+$/);
    }
  });

  it('take the policy from the built page, not a copy of their own', () => {
    // build-pages' own pattern, run on index.html, must find the policy written here
    const read = /\bconst policy = \/(.+)\/\.exec\(index\)\?\.\[1\];/.exec(buildPages);
    expect(read, 'scripts/build-pages.mjs should read the policy with const policy = /…/.exec(index)?.[1];').toBeTruthy();
    expect(new RegExp(read![1]).exec(page)?.[1]).toBe(POLICY);
    // and hand renderSite that value, under its own name, with nothing set anywhere else
    const call = /renderSite\(\{([^}]*)\}\)/.exec(buildPages)?.[1] ?? '';
    expect(call.split(',').map((a) => a.trim())).toContain('policy');
    expect(buildPages.match(/\bpolicy\s*[:=]/g)).toEqual(['policy =']);
  });
});
