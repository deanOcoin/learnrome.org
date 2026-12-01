// the files that tell a host how to serve the site, and two rules of the build, have no code of
// their own for a test to sit beside. each check here guards one thing that would otherwise go
// wrong without a word: a header policy that drifts from the page's, a preview address left
// open, a security contact that has expired, a stylesheet built from files outside the app

import { describe, expect, it } from 'vitest';
import page from '../../index.html?raw';
import headers from '../../public/_headers?raw';
import securityTxt from '../../public/.well-known/security.txt?raw';
import wrangler from '../../wrangler.jsonc?raw';
import buildCorpus from '../../scripts/build-corpus.mjs?raw';
import buildWorld from '../../scripts/build-world.mjs?raw';
import proseAudit from '../../scripts/prose-audit.mjs?raw';

/** the blocks of a _headers file: each path with the lines under it */
function blocks(text: string): { path: string; lines: string[] }[] {
  const out: { path: string; lines: string[] }[] = [];
  for (const raw of text.split('\n')) {
    if (!raw.trim() || raw.trimStart().startsWith('#')) continue;
    if (/^\s/.test(raw)) out[out.length - 1].lines.push(raw.trim());
    else out.push({ path: raw.trim(), lines: [] });
  }
  return out;
}

describe('public/_headers', () => {
  const rules = blocks(headers);
  const all = rules.find((r) => r.path === '/*');

  it("sends the page's own policy, plus frame-ancestors", () => {
    const meta = page.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/)?.[1];
    expect(meta, 'no policy meta tag in index.html').toBeTruthy();
    const sent = rules.flatMap((r) => r.lines.filter((l) => /^content-security-policy:/i.test(l)).map((l) => [r.path, l]));
    expect(sent.length, 'one policy, in the /* block').toBe(1);
    expect(sent[0][0]).toBe('/*');
    // a header policy and the meta one both apply, so a difference blocks whatever only one allows
    expect(sent[0][1], 'edit public/_headers to match the policy in index.html').toBe(
      `Content-Security-Policy: ${meta}; frame-ancestors 'none'`
    );
  });

  it('sets the headers a meta tag cannot, and never asks for the preload list', () => {
    const value = (name: string) => all?.lines.find((l) => l.toLowerCase().startsWith(`${name}:`))?.slice(name.length + 1).trim();
    expect(value('x-frame-options')).toBe('DENY');
    expect(value('x-content-type-options')).toBe('nosniff');
    expect(value('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(value('cross-origin-opener-policy')).toBe('same-origin');
    expect(value('permissions-policy')).toMatch(/geolocation=\(\).*microphone=\(\)/);
    expect(value('strict-transport-security')).toMatch(/^max-age=\d{8,}/);
    // preload is a promise for every subdomain that takes months to take back
    expect(value('strict-transport-security')).not.toMatch(/preload/i);
  });

  it('keeps Cache-Control out of the catch-all', () => {
    // a path that matches two blocks is sent both values, so one here would be glued onto the
    // year /assets/ gets and onto every other block's own
    expect(all?.lines.filter((l) => /^cache-control:/i.test(l))).toEqual([]);
    const cache = (path: string) => rules.find((r) => r.path === path)?.lines.filter((l) => /^cache-control:/i.test(l));
    expect(cache('/assets/*')).toEqual(['Cache-Control: public, max-age=31536000, immutable']);
    expect(cache('/earth/*')?.[0]).toMatch(/max-age=2592000\b/);
    expect(cache('/sky/*')?.[0]).toMatch(/max-age=2592000\b/);
    // the tile manifest first drops what /earth/* gave it, then asks to be checked each time
    expect(rules.find((r) => r.path === '/earth/manifest.json')?.lines).toEqual(['! Cache-Control', 'Cache-Control: no-cache']);
  });

  it('stays inside the limits of the hosts that read it', () => {
    // Cloudflare: at most 100 rules, 2,000 characters a line. past either, lines are dropped
    expect(rules.length).toBeLessThanOrEqual(100);
    for (const line of headers.split('\n')) expect(line.length, line.slice(0, 60)).toBeLessThanOrEqual(2000);
    for (const r of rules) expect(r.lines.length, `${r.path} has no headers`).toBeGreaterThan(0);
  });
});

describe('wrangler.jsonc', () => {
  // comments out, strings kept whole
  const config = JSON.parse(wrangler.replace(/("(?:[^"\\]|\\.)*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '$1')) as Record<string, unknown>;

  it('is static files only, with no code to run', () => {
    expect(config).not.toHaveProperty('main');
    expect(config.assets).toEqual({ directory: './dist', html_handling: 'auto-trailing-slash', not_found_handling: '404-page' });
  });

  it('opens no address but the one the deployer names', () => {
    // either switch left on publishes the site, or any uploaded version of it, on a second name
    expect(config.workers_dev, 'set "workers_dev": false in wrangler.jsonc').toBe(false);
    expect(config.preview_urls, 'set "preview_urls": false in wrangler.jsonc').toBe(false);
    expect(config.send_metrics).toBe(false);
    for (const key of ['route', 'routes', 'account_id']) expect(config, `${key} belongs on the command line`).not.toHaveProperty(key);
  });
});

describe('public/.well-known/security.txt', () => {
  const fields = securityTxt
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]);
  const values = (name: string) => fields.filter(([k]) => k === name).map(([, v]) => v);

  it('has the fields RFC 9116 asks for', () => {
    expect(values('Contact')).toEqual(['https://github.com/deanOcoin/learnrome.org/security/advisories/new']);
    expect(values('Expires').length, 'exactly one Expires').toBe(1);
    expect(values('Canonical')).toEqual(['https://learnrome.org/.well-known/security.txt']);
    expect(values('Policy')).toEqual(['https://github.com/deanOcoin/learnrome.org/blob/main/SECURITY.md']);
    expect(values('Preferred-Languages')).toEqual(['en']);
  });

  it('does not expire within thirty days', () => {
    const expires = Date.parse(values('Expires')[0]);
    expect(Number.isNaN(expires), 'Expires is not a date').toBe(false);
    const days = Math.floor((expires - Date.now()) / 86_400_000);
    // an expired file tells a reporter to trust nothing in it
    expect(
      days,
      `public/.well-known/security.txt expires in ${days} days: set its Expires line to a date about a year from today, in the form 2027-11-30T00:00:00.000Z`
    ).toBeGreaterThan(30);
  });
});

describe('the build', () => {
  it('makes the stylesheet from the app alone', async () => {
    // read from disk: vitest hands back an empty string for a stylesheet imported with ?raw.
    // the names are held in variables because the app's types know nothing of node
    const [fs, url, sheet] = ['node:fs', 'node:url', '../index.css'];
    const { readFileSync } = (await import(/* @vite-ignore */ fs)) as { readFileSync: (path: string, encoding: 'utf8') => string };
    const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
    const stylesheet = readFileSync(fileURLToPath(new URL(sheet, import.meta.url)), 'utf8');
    expect(stylesheet.length).toBeGreaterThan(1000);
    // without source(none) tailwind reads every file in the folder that git does not ignore,
    // and a class-shaped word in a note or a script becomes a rule on the public site
    const imports = [...stylesheet.matchAll(/@import\s+['"]tailwindcss['"]([^;]*);/g)].map((m) => m[1].trim());
    expect(imports, "src/index.css must start from @import 'tailwindcss' source(none);").toEqual(['source(none)']);
    const sources = [...stylesheet.matchAll(/^@source\s+([^;]+);/gm)].map((m) => m[1].trim().replace(/"/g, "'"));
    // src/ and index.html. anything more reaches outside the app
    expect(sources.sort()).toEqual(["'../index.html'", "'./'"]);
  });

  it('keeps the generators off shared temporary files', () => {
    // each used to bundle to one fixed name under node_modules/.tmp and delete it afterwards,
    // so two runs at once (npm run dev beside npm run build) lost each other's file
    const scripts = { 'build-corpus': buildCorpus, 'build-world': buildWorld, 'prose-audit': proseAudit };
    for (const [name, source] of Object.entries(scripts)) {
      // booleans, or a failure prints the whole script
      expect(/\boutfile\s*:|\bwriteFileSync\([^)]*\.tmp/.test(source), `scripts/${name}.mjs writes its bundle to a file`).toBe(false);
      expect(/\bwrite: false\b/.test(source), `scripts/${name}.mjs should bundle with write: false`).toBe(true);
    }
  });
});
