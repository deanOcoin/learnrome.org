// the files that tell a host how to serve the site, and two rules of the build, have no code of
// their own for a test to sit beside. each check here guards one thing that would otherwise go
// wrong without a word: a header policy that drifts from the page's, a preview address left
// open, a security contact that has expired, a stylesheet built from files outside the app

import { describe, expect, it } from 'vitest';
import page from '../../index.html?raw';
import headers from '../../public/_headers?raw';
import securityTxt from '../../public/.well-known/security.txt?raw';
import manifestText from '../../public/manifest.webmanifest?raw';
import wrangler from '../../wrangler.jsonc?raw';
import buildCorpus from '../../scripts/build-corpus.mjs?raw';
import buildWorld from '../../scripts/build-world.mjs?raw';
import proseAudit from '../../scripts/prose-audit.mjs?raw';

// the 37 features browsers ship that the app has no use for (checked against src/ on 2026-12-01)
const DENIED = [
  'accelerometer', 'autoplay', 'bluetooth', 'browsing-topics', 'camera', 'captured-surface-control', 'clipboard-read',
  'clipboard-write', 'compute-pressure', 'cross-origin-isolated', 'display-capture', 'encrypted-media', 'fullscreen', 'gamepad',
  'geolocation', 'gyroscope', 'hid', 'identity-credentials-get', 'idle-detection', 'keyboard-map', 'local-fonts', 'magnetometer',
  'microphone', 'midi', 'otp-credentials', 'payment', 'picture-in-picture', 'publickey-credentials-create',
  'publickey-credentials-get', 'screen-wake-lock', 'serial', 'speaker-selection', 'storage-access', 'sync-xhr', 'usb',
  'window-management', 'xr-spatial-tracking',
];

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
    // the same as the page's own tag, which wins over the header in an html page
    expect(value('referrer-policy')).toBe('no-referrer');
    expect(value('cross-origin-opener-policy')).toBe('same-origin');
    expect(value('cross-origin-resource-policy')).toBe('same-origin');
    expect(value('origin-agent-cluster')).toBe('?1');
    expect(value('x-permitted-cross-domain-policies')).toBe('none');
    // every shipped feature the app does not use, which is all of them. experimental names are
    // left out: one a browser later drops turns into a console line on every page load
    // but writing the clipboard, for this site alone: Share copies the address where there is no
    // share sheet (most desktops), as it does on the live host, which never denied it
    expect(value('permissions-policy')).toBe(DENIED.map((f) => (f === 'clipboard-write' ? `${f}=(self)` : `${f}=()`)).join(', '));
    // the device's own share sheet is what Share uses (src/lib/share.ts), so it is never named here
    expect(value('permissions-policy')).not.toMatch(/web-share/);
    expect(value('strict-transport-security')).toMatch(/^max-age=\d{8,}/);
    // preload is a promise for every subdomain that takes months to take back
    expect(value('strict-transport-security')).not.toMatch(/preload/i);
  });

  it('lets other sites show the social card and the icon, and nothing else', () => {
    // a link preview drawn by the reader's own browser, or another site showing the icon, is a
    // cross-site request; same-origin on everything else keeps a script or a tile from being read
    // any block that names the header counts, a bare "! Cross-Origin-Resource-Policy" too: that
    // line alone takes the protection off whatever its path matches. only the first /* is exempt
    const names = (r: { lines: string[] }) => r.lines.filter((l) => /^!?\s*cross-origin-resource-policy\b/i.test(l));
    expect(names(all!)).toEqual(['Cross-Origin-Resource-Policy: same-origin']);
    const open = rules.filter((r) => r !== all && names(r).length > 0);
    expect(open.map((r) => r.path).sort()).toEqual(['/favicon.svg', '/og.png']);
    for (const r of open) {
      expect(r.lines, r.path).toEqual(['! Cross-Origin-Resource-Policy', 'Cross-Origin-Resource-Policy: cross-origin']);
      // a block takes away only what a block above it gave
      expect(rules.indexOf(r), r.path).toBeGreaterThan(rules.indexOf(all!));
    }
  });

  it('keeps Cache-Control out of the catch-all', () => {
    // a path that matches two blocks is sent both values, so one here would be glued onto the
    // year /assets/ gets and onto every other block's own
    expect(all?.lines.filter((l) => /^cache-control:/i.test(l))).toEqual([]);
    const cache = (path: string) => rules.find((r) => r.path === path)?.lines.filter((l) => /^cache-control:/i.test(l));
    expect(cache('/assets/*')).toEqual(['Cache-Control: public, max-age=31536000, immutable']);
    expect(cache('/earth/*')?.[0]).toMatch(/max-age=2592000\b/);
    expect(cache('/sky/*')?.[0]).toMatch(/max-age=2592000\b/);
    // the tile manifest first drops what /earth/* gave it, then asks to be checked each time.
    // the drop only reaches a block above it: below, the manifest is sent both values
    expect(rules.find((r) => r.path === '/earth/manifest.json')?.lines).toEqual(['! Cache-Control', 'Cache-Control: no-cache']);
    const at = (path: string) => rules.findIndex((r) => r.path === path);
    expect(at('/earth/*')).toBeGreaterThanOrEqual(0);
    expect(at('/earth/manifest.json'), 'keep /earth/manifest.json below /earth/* in public/_headers').toBeGreaterThan(at('/earth/*'));
  });

  it('stays inside the limits of the hosts that read it', () => {
    // Cloudflare: at most 100 rules, 2,000 characters a line. past either, lines are dropped
    expect(rules.length).toBeLessThanOrEqual(100);
    for (const line of headers.split('\n')) expect(line.length, line.slice(0, 60)).toBeLessThanOrEqual(2000);
    for (const r of rules) expect(r.lines.length, `${r.path} has no headers`).toBeGreaterThan(0);
  });
});

describe('the home-screen icon', () => {
  const manifest = JSON.parse(manifestText) as {
    name: string;
    short_name: string;
    start_url: string;
    scope: string;
    display: string;
    background_color: string;
    theme_color: string;
    icons: { src: string; sizes: string; type: string; purpose: string }[];
  };
  // the pattern for a comment is put together from parts: the scan for hidden text reads this
  // file too, and takes a comment's opening mark outside markup for one
  const comments = new RegExp(`<${'!--'}[\\s\\S]*?--${'>'}`, 'g');
  // why the page's policy names manifest-src: like worker-src, it would otherwise fall back to
  // default-src 'none', and the browser would refuse the manifest and say so in the console
  const tags = [...page.replace(comments, '').matchAll(/<(?:link|meta)\b[^>]*>/g)].map((m) => m[0].replace(/\s+/g, ' '));

  it('is linked from the page, with the manifest that names the site', () => {
    expect(tags).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png" />');
    expect(tags).toContain('<link rel="manifest" href="/manifest.webmanifest" />');
    // the page's policy lets its own manifest be read, and nothing wider than that
    expect(page).toContain("; manifest-src 'self';");
  });

  it('names the site, in its own colours, and changes nothing about how it opens', () => {
    expect(manifest.name).toBe('LearnRome');
    expect(manifest.short_name).toBe('LearnRome');
    expect(manifest.start_url).toBe('/');
    expect(manifest.scope).toBe('/');
    // a page in the browser, as it is from a link: no window of its own, no lost Back button
    expect(manifest.display).toBe('browser');
    const theme = tags.find((t) => t.includes('name="theme-color"'));
    expect(theme, 'no theme-color in index.html').toBeTruthy();
    const colour = /content="(#[0-9a-f]{6})"/.exec(theme!)?.[1];
    expect(manifest.theme_color).toBe(colour);
    expect(manifest.background_color).toBe(colour);
    // nothing in it reaches off the site: every address starts at the root
    expect(manifestText).not.toMatch(/\/\/|https?:/);
  });

  it('has every picture it names, at the size it says', async () => {
    const [fs, url] = ['node:fs', 'node:url'];
    const { readFileSync } = (await import(/* @vite-ignore */ fs)) as { readFileSync: (path: string) => Uint8Array };
    const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
    // a png says its width and height in the eight bytes after its first chunk's name
    const size = (file: string) => {
      const b = readFileSync(fileURLToPath(new URL(`../../public${file}`, import.meta.url)));
      const at = (i: number) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
      expect([...b.slice(0, 8)], file).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      return `${at(16)}x${at(20)}`;
    };
    expect(manifest.icons.map((i) => `${i.src} ${i.sizes} ${i.purpose}`)).toEqual([
      '/icon-192.png 192x192 any',
      '/icon-512.png 512x512 any',
      '/icon-maskable-512.png 512x512 maskable',
    ]);
    for (const icon of manifest.icons) {
      expect(icon.type).toBe('image/png');
      expect(size(icon.src), icon.src).toBe(icon.sizes);
    }
    // the size iOS asks for
    expect(size('/apple-touch-icon.png')).toBe('180x180');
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
    // an environment block carries its own copy of every switch above, which this test never reads
    expect(config, 'no env block in wrangler.jsonc').not.toHaveProperty('env');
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

// read from disk: vitest hands back an empty string for a stylesheet imported with ?raw.
// the names are held in variables because the app's types know nothing of node
async function readSheets(): Promise<Map<string, string>> {
  const [fs, url] = ['node:fs', 'node:url'];
  const { readFileSync, readdirSync } = (await import(/* @vite-ignore */ fs)) as {
    readFileSync: (path: string, encoding: 'utf8') => string;
    readdirSync: (path: string) => string[];
  };
  const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
  const at = (rel: string) => fileURLToPath(new URL(rel, import.meta.url));
  const sheets = new Map([['src/index.css', readFileSync(at('../index.css'), 'utf8')]]);
  for (const name of readdirSync(at('../styles/')).filter((n) => n.endsWith('.css')).sort()) {
    sheets.set(`src/styles/${name}`, readFileSync(at(`../styles/${name}`), 'utf8'));
  }
  return sheets;
}

describe('the build', () => {
  it('gives every test room on a busy machine', ({ task }) => {
    // the slowest test (globe.test.ts, about half a second) passed the old five-second limit by
    // ten times and still went red when agents ran suites side by side (test-gaps-8)
    expect(task.timeout).toBeGreaterThanOrEqual(20_000);
  });

  it('makes the stylesheet from the app alone', async () => {
    const sheets = await readSheets();
    const stylesheet = sheets.get('src/index.css')!;
    expect(stylesheet.length).toBeGreaterThan(1000);
    // without source(none) tailwind reads every file in the folder that git does not ignore,
    // and a class-shaped word in a note or a script becomes a rule on the public site
    const imports = [...stylesheet.matchAll(/@import\s+['"]tailwindcss['"]([^;]*);/g)].map((m) => m[1].trim());
    expect(imports, "src/index.css must start from @import 'tailwindcss' source(none);").toEqual(['source(none)']);
    const sources = [...stylesheet.matchAll(/^@source\s+([^;]+);/gm)].map((m) => m[1].trim().replace(/"/g, "'"));
    // src/ and index.html. anything more reaches outside the app
    expect(sources.sort()).toEqual(["'../index.html'", "'./'"]);
    // a sheet src/index.css imports widens the scan just as well
    expect(sheets.size).toBeGreaterThan(1);
    for (const [name, text] of sheets) {
      if (name === 'src/index.css') continue;
      expect(text.match(/@(?:source|config|plugin)\b[^;]*/g), `${name} may not tell tailwind where to look`).toBeNull();
    }
  });

  it('keeps the way out of the loading screen', async () => {
    // a browser that cannot run the app sees only the splash; after twelve seconds, by css alone,
    // a line points it at the reading pages
    expect(page).toMatch(/<p class="lr-splash-late">[^<]*<a href="\/events\/">Every entry<\/a>[^<]*<\/p>/);
    const rule = /\.lr-splash-late\s*\{([^}]*)\}/.exec((await readSheets()).get('src/index.css')!)?.[1] ?? '';
    expect(rule).toMatch(/visibility:\s*hidden/);
    expect(rule).toMatch(/animation:[^;]*\b12s\b/);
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
