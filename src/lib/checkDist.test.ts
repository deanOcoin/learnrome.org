// check-dist.mjs is the last word on what a build may carry (the last step of `npm run build`). a
// rule that never fires is no rule, so this builds the smallest folder it passes, then plants one
// thing it must refuse at a time: the story player's test hook, the stage lab's, the rulers' sheet
// or the player imported by first paint, the roster's contents in a chunk named for something else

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

/** the smallest build check-dist passes, with `files` written over it */
function build(files: Record<string, string> = {}): string {
  const dir = `${root}/b${made++}`;
  const all: Record<string, string> = {
    'index.html': page('', '<script type="module" crossorigin src="/assets/index-Ab12.js"></script>'),
    'assets/index-Ab12.js': 'console.log("the shell");\n',
    '404.html': page('Not here'),
    'events/index.html': page('Every event'),
    'sitemap.xml': `<urlset>${Array.from({ length: 200 }, (_, i) => `<url><loc>https://learnrome.org/events/e${i}/</loc></url>`).join('')}</urlset>`,
    ...Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`events/e${i}/index.html`, page(`Event ${i}`)])),
    ...files,
  };
  for (const [p, text] of Object.entries(all)) {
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
afterAll(() => {
  if (root) n.fs.rmSync(root, { recursive: true, force: true });
});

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
