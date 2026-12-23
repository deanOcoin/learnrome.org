// check-dist.mjs is the last word on what a build may carry (the last step of `npm run build`). a
// rule that never fires is no rule, so this builds the smallest folder it passes, then plants one
// thing it must refuse at a time: the story player's test hook, the stage lab's, the rulers' sheet
// or the player imported by first paint, the roster's contents in a chunk named for something else,
// a ruler's page the sitemap does not list, html where none belongs, a coin that is more than a coin,
// more at the tiles' old address than 3.2.0 should find there

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

interface Node {
  fs: {
    mkdtempSync(prefix: string): string;
    mkdirSync(p: string, o: { recursive: true }): void;
    writeFileSync(p: string, data: string): void;
    rmSync(p: string, o: { recursive: true; force: true }): void;
  };
  tmp: string;
  run(dir: string): { ok: boolean; out: string };
}

async function node(): Promise<Node> {
  // the names are held in variables because the app's types know nothing of node
  const [fsName, osName, cpName, urlName] = ['node:fs', 'node:os', 'node:child_process', 'node:url'];
  const fs = (await import(/* @vite-ignore */ fsName)) as Node['fs'];
  const { tmpdir } = (await import(/* @vite-ignore */ osName)) as { tmpdir(): string };
  const { spawnSync } = (await import(/* @vite-ignore */ cpName)) as {
    spawnSync(cmd: string, args: string[], o: { encoding: 'utf8' }): { status: number | null; stdout: string; stderr: string };
  };
  const { fileURLToPath } = (await import(/* @vite-ignore */ urlName)) as { fileURLToPath: (u: URL) => string };
  const script = fileURLToPath(new URL('../../scripts/check-dist.mjs', import.meta.url));
  const exec = (globalThis as unknown as { process: { execPath: string } }).process.execPath;
  return {
    fs,
    tmp: tmpdir(),
    run(dir) {
      // --other-commit: compared with nothing in this checkout, so the folder alone decides
      const r = spawnSync(exec, [script, dir, '--other-commit'], { encoding: 'utf8' });
      return { ok: r.status === 0, out: `${r.stdout}\n${r.stderr}` };
    },
  };
}

const POLICY = "default-src 'none'; script-src 'self'";
const page = (body = '', head = '') => `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${POLICY}">${head}</head><body>${body}</body></html>`;

let n: Node;
let root: string;
let made = 0;

// the sitemap's entries: 200 events and 90 rulers, the fewest check-dist takes
const EVENT_LOCS = Array.from({ length: 200 }, (_, i) => `<url><loc>https://learnrome.org/events/e${i}/</loc></url>`).join('');
const RULER_IDS = Array.from({ length: 90 }, (_, i) => `ruler-${String.fromCharCode(97 + (i % 26))}${String.fromCharCode(97 + Math.floor(i / 26))}`);
const sitemap = (rulers: readonly string[] = RULER_IDS) =>
  `<urlset>${EVENT_LOCS}<url><loc>https://learnrome.org/rulers/</loc></url>${rulers.map((id) => `<url><loc>https://learnrome.org/rulers/${id}/</loc></url>`).join('')}</urlset>`;

// a ruler's coin as the build writes it (scripts/lib/coin-svg.mjs), as small as one can be
const COIN =
  '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">\n<defs>\n<radialGradient id="g0" gradientUnits="userSpaceOnUse" fx="36" fy="30" fr="4" cx="50" cy="50" r="52"><stop offset="0" stop-color="#eef2f5"/></radialGradient>\n<path id="p0" d="M1 1L2 2Z"/>\n</defs>\n<g transform="matrix(0.44 0 0 0.44 0 0)">\n<use href="#p0" fill="url(#g0)" opacity="0.5"/>\n<circle cx="50" cy="50" r="40.5" fill="#5d6168" fill-rule="evenodd"/>\n<path d="M0 0A1 1 0 0 1 1 1" fill="none" stroke="#3c3936" stroke-width="0.9" stroke-linejoin="round" stroke-linecap="round"/>\n</g>\n</svg>\n';
const coins = (id: string) => ({ [`rulers/${id}/coin.svg`]: COIN, [`rulers/${id}/coin-small.svg`]: COIN });

/** the smallest build check-dist passes, with `files` written over it (a file given as null is left out) */
function build(files: Record<string, string | null> = {}): string {
  const dir = `${root}/b${made++}`;
  const all: Record<string, string | null> = {
    'index.html': page('', '<script type="module" crossorigin src="/assets/index-Ab12.js"></script>'),
    'assets/index-Ab12.js': 'console.log("the shell");\n',
    '404.html': page('Not here'),
    'events/index.html': page('Every event'),
    'rulers/index.html': page('Every ruler'),
    'sitemap.xml': sitemap(),
    ...Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`events/e${i}/index.html`, page(`Event ${i}`)])),
    ...Object.fromEntries(RULER_IDS.map((id) => [`rulers/${id}/index.html`, page(`Ruler ${id}`)])),
    ...Object.assign({}, ...RULER_IDS.map(coins)),
    ...files,
  };
  for (const [p, text] of Object.entries(all)) {
    if (text === null) continue;
    const at = `${dir}/${p}`;
    n.fs.mkdirSync(at.slice(0, at.lastIndexOf('/')), { recursive: true });
    n.fs.writeFileSync(at, text);
  }
  return dir;
}

beforeAll(async () => {
  n = await node();
  root = n.fs.mkdtempSync(`${n.tmp}/check-dist-`);
});
// some four thousand small files to clear away: past the usual ten seconds on a busy disk
afterAll(() => {
  if (root) n.fs.rmSync(root, { recursive: true, force: true });
}, 60_000);

describe('check-dist', () => {
  it('passes the smallest build it should', () => {
    const r = n.run(build());
    expect(r.out).toContain('check-dist: ok');
    expect(r.ok).toBe(true);
  });

  it('refuses a build carrying the story player’s test hook, or the stage lab’s', () => {
    for (const hook of ['__story', '__stage', '__globe']) {
      const r = n.run(build({ 'assets/index-Ab12.js': `window.${hook}={open(){}};\n` }));
      expect(r.ok, hook).toBe(false);
      expect(r.out, hook).toContain(`assets/index-Ab12.js: ${hook === '__globe' ? "the globe's test hook" : `a story's test hook (${hook})`}`);
    }
    // in a lazy chunk as much as in the entry
    const lazy = n.run(
      build({
        'assets/index-Ab12.js': 'const p=()=>import("./StoryPlayer-Cd34.js");\n',
        'assets/StoryPlayer-Cd34.js': 'if(location.search.includes("debug=story"))window.__story={};\n',
      })
    );
    expect(lazy.ok).toBe(false);
    expect(lazy.out).toContain("assets/StoryPlayer-Cd34.js: a story's test hook (__story)");
  });

  it('lets the sheet and the player be chunks a press fetches', () => {
    const r = n.run(
      build({
        'assets/index-Ab12.js': 'const a=()=>import("./RulersSheet-Ef56.js"),b=()=>import("./StoryPlayer-Cd34.js"),c=()=>import("./rulerIndex-Gh78.js");\n',
        'assets/RulersSheet-Ef56.js': 'export default 1;\n',
        'assets/StoryPlayer-Cd34.js': 'export default 2;\n',
        'assets/rulerIndex-Gh78.js': 'export const s="gold-mosaic";\n',
      })
    );
    expect(r.out).toContain('check-dist: ok');
    expect(r.ok).toBe(true);
  });

  it('refuses the sheet, the player, the roster’s index or the stage in first paint, by name', () => {
    for (const name of ['RulersSheet-Ef56', 'StoryPlayer-Cd34', 'rulerIndex-Gh78', 'Stage-Ij90', 'stage-Ij90', 'roster-Kl12']) {
      const r = n.run(build({ 'assets/index-Ab12.js': `import"./${name}.js";\n`, [`assets/${name}.js`]: 'export default 1;\n' }));
      expect(r.ok, name).toBe(false);
      expect(r.out, name).toContain(`first paint loads assets/${name}.js`);
    }
  });

  it("takes a page for each ruler the sitemap lists, and refuses html anywhere else", () => {
    const refused = (files: Record<string, string | null>, said: string) => {
      const r = n.run(build(files));
      expect(r.ok, said).toBe(false);
      expect(r.out, said).toContain(said);
    };
    refused({ 'rulers/nobody/index.html': page('Nobody') }, "rulers/nobody/index.html: a ruler's page the sitemap does not list");
    refused({ 'rulers/a/b/index.html': page('Deeper') }, 'rulers/a/b/index.html: html where none belongs');
    refused({ 'rulers/Trajan/index.html': page('Upper case') }, 'rulers/Trajan/index.html: html where none belongs');
    refused({ 'rulers/trajan.html': page('No folder') }, 'rulers/trajan.html: html where none belongs');
    refused({ 'rulers/-a/index.html': page('A hyphen first') }, 'rulers/-a/index.html: html where none belongs');
    refused({ 'emperors/index.html': page('Elsewhere') }, 'emperors/index.html: a file the build did not write');
    refused({ 'sitemap.xml': sitemap([...RULER_IDS, 'ghost']) }, 'rulers/ghost/: in the sitemap, no page');
    refused({ [`rulers/${RULER_IDS[0]}/index.html`]: null, 'sitemap.xml': sitemap(RULER_IDS.slice(1)) }, "only 89 rulers' pages");
    refused({ 'rulers/index.html': null }, 'rulers/index.html: missing');
    // a ruler's page is held to every rule a reading page is
    refused({ [`rulers/${RULER_IDS[0]}/index.html`]: page('<script>alert(1)</script>') }, `rulers/${RULER_IDS[0]}/index.html: inline script`);
    refused({ [`rulers/${RULER_IDS[0]}/index.html`]: page('<a href="https://evil.example/">x</a>') }, `rulers/${RULER_IDS[0]}/index.html: address off the site`);
    refused({ [`rulers/${RULER_IDS[0]}/index.html`]: page('<p style="color:red">x</p>') }, `rulers/${RULER_IDS[0]}/index.html: a tag the site never uses`);
    refused({ [`rulers/${RULER_IDS[0]}/index.html`]: '<!doctype html><p>no policy</p>' }, `rulers/${RULER_IDS[0]}/index.html: policy is not index.html's`);
  });

  it('takes a coin that is shapes and colours, and refuses one that is anything more', () => {
    const at = `rulers/${RULER_IDS[0]}/coin.svg`;
    const plant = (s: string) => COIN.replace('</g>', `${s}\n</g>`);
    const ok = n.run(build({ [`rulers/${RULER_IDS[0]}/index.html`]: page(`<img class="lr-page-coin" src="/${at}" alt="" width="112" height="112">`) }));
    expect(ok.out).toContain('check-dist: ok');
    expect(ok.out).toContain("90 rulers' pages and 180 coins");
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
    ]) {
      const r = n.run(build({ [at]: plant(s) }));
      expect(r.ok, s).toBe(false);
      expect(r.out, s).toContain(`${at}: holds what no coin does`);
    }
    const other = n.run(build({ [at]: '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>' }));
    expect(other.out).toContain(`${at}: not a coin the build drew`);
    // one missing, one under a name no coin has, one for a ruler the sitemap does not list
    const missing = n.run(build({ [at]: null }));
    expect(missing.out).toContain(`${at}: missing`);
    const odd = n.run(build({ [`rulers/${RULER_IDS[0]}/coin-large.svg`]: COIN, 'rulers/nobody/coin.svg': COIN }));
    expect(odd.out).toContain(`rulers/${RULER_IDS[0]}/coin-large.svg: a file the build did not write`);
    expect(odd.out).toContain('rulers/nobody/coin.svg: a file the build did not write');
    // and a page shows only what is in the build
    const ghost = n.run(build({ [`rulers/${RULER_IDS[0]}/index.html`]: page(`<img src="/rulers/${RULER_IDS[0]}/coin-large.svg" alt="">`) }));
    expect(ghost.out).toContain(`rulers/${RULER_IDS[0]}/index.html: shows rulers/${RULER_IDS[0]}/coin-large.svg, which is not in the build`);
    for (const r of [missing, odd, ghost]) expect(r.ok).toBe(false);
  });

  it("lets another commit's build from before the rulers be, and holds one with any of them to all", () => {
    const none = Object.fromEntries([
      ['rulers/index.html', null],
      ...RULER_IDS.flatMap((id) => [`rulers/${id}/index.html`, `rulers/${id}/coin.svg`, `rulers/${id}/coin-small.svg`].map((p) => [p, null])),
    ]);
    const before = n.run(build({ ...none, 'sitemap.xml': sitemap([]).replace('<url><loc>https://learnrome.org/rulers/</loc></url>', '') }));
    expect(before.out).toContain("no rulers' pages: a build from before them");
    expect(before.ok).toBe(true);
    const some = n.run(build({ ...none, 'sitemap.xml': sitemap([RULER_IDS[0]]), [`rulers/${RULER_IDS[0]}/index.html`]: page('One') }));
    expect(some.ok).toBe(false);
    expect(some.out).toContain("only 1 rulers' pages");
    expect(some.out).toContain('rulers/index.html: missing');
  });

  it('takes the coarsest tiles and the stars where 3.2.0 looks for them, and nothing more there', () => {
    // two kinds, three levels, every tile of each
    const coarse = ['c', 't'].flatMap((kind) => [0, 1, 2].flatMap((L) => Array.from({ length: 2 ** (2 * L + 1) }, (_, i) => `${kind}/${L}/${i >> L}/${i % 2 ** L}.webp`)));
    const stands: Record<string, string | null> = {
      'assets/index-Ab12.js': 'const s="/assets/stars-Op56.bin";\n',
      'assets/stars-Op56.bin': 'the stars',
      'assets/earth-0123abcd/c/3/0/0.webp': 'a finer tile',
      ...Object.fromEntries(coarse.flatMap((f) => [`assets/earth-0123abcd/${f}`, `earth/${f}`].map((p) => [p, f]))),
      'earth/manifest.json': '{"version":1,"tile":512,"slope":256,"slopeK":20,"color":{"global":2,"boxes":[]},"terrain":{"global":2,"boxes":[]}}',
      'sky/stars.bin': 'the stars',
    };
    const ok = n.run(build(stands));
    expect(ok.out).toContain('check-dist: ok');
    expect(ok.out).toContain("85 tiles, 86 at 3.2.0's addresses");
    const more = n.run(build({ ...stands, 'earth/c/3/0/0.webp': 'a finer tile', 'earth/readme.txt': 'a note', 'sky/other.bin': 'the stars' }));
    for (const f of ['earth/c/3/0/0.webp', 'earth/readme.txt', 'sky/other.bin']) expect(more.out).toContain(`${f}: more than 3.2.0 should find there`);
    // one missing, one repainted, a manifest that promises finer ones, other stars
    const wrong = { 'earth/t/2/7/3.webp': null, 'earth/c/0/1/0.webp': 'another picture', 'earth/manifest.json': stands['earth/manifest.json']!.replace('"global":2', '"global":4'), 'sky/stars.bin': 'other stars' };
    const spoiled = n.run(build({ ...stands, ...wrong }));
    for (const f of Object.keys(wrong)) expect(spoiled.out).toContain(`${f}: missing, or not what 3.2.0 should find there`);
    for (const r of [more, spoiled]) expect(r.ok).toBe(false);
    // a build from before the tiles went under assets/ keeps its whole set there
    const before = n.run(build({ 'earth/c/3/0/0.webp': 'a finer tile', 'earth/manifest.json': '{}', 'sky/stars.bin': 'the stars' }));
    expect(before.out).toContain('check-dist: ok');
  });

  it('refuses the roster, the stage or a story in first paint by what is in it, whatever the chunk is called', () => {
    const r = n.run(
      build({
        'assets/index-Ab12.js': 'import{R as r}from"./index-Mn34.js";\n',
        'assets/index-Mn34.js': 'export const R=[{id:"justinian",story:{minutes:4,style:"gold-mosaic"}}];\n',
      })
    );
    expect(r.ok).toBe(false);
    expect(r.out).toContain("first paint loads the rulers' roster, the stage or a story, in assets/index-Mn34.js");
  });
});
