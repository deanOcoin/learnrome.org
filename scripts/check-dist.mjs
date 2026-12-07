// reads a finished build and refuses it if it is not the site the readme describes. the last
// step of `npm run build`, so both workflows run it; runnable alone on any build folder:
//   node scripts/check-dist.mjs [folder]      (default dist)
//   node scripts/check-dist.mjs --other-commit <folder>
// the second for a build of another commit (a release, the live site): it skips the comparisons
// with this checkout's index.html and public/, which only hold for a build of this tree.
// it is plain node with no dependencies, so it can read a build nothing else has touched.
// what it refuses, and why:
//  - a page whose policy is not index.html's, or that runs inline script: the policy is the
//    site's one wall, and a page that drifts from it is the page an injection would pick
//  - the globe's or a story's test hook (__globe, __story, __stage) or the dev-only audit view in
//    a script: a debug build (one made with VITE_GLOBE_DEBUG=1, an .env.local, or the dev mode)
//    must never be the one that goes out
//  - source maps, regular-expression lookbehind (a syntax error in the browsers just under the
//    build target, which takes the whole chunk down), an address on another host. that last is
//    a string check and cannot be complete: a host put together at run time, or encoded, passes
//    it. it is a first line only; the policy pinned in section 1 is what stops the request
//  - three.js, the prose, or the rulers (their sheet, the story player, the roster, the stage) in
//    what index.html loads before anything is asked for
//  - a file nobody wrote, or a missing one: what is in the folder is public/, what vite wrote
//    and index.html, a chunk or a stylesheet refers to, and the reading pages
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const otherCommit = args.includes('--other-commit');
const dist = resolve(args.find((a) => !a.startsWith('--')) || join(root, 'dist'));

// addresses that may appear in a script or stylesheet: xml namespaces (names, not requests),
// react's error decoder in its messages, tailwind's licence banner, the maintainer's profile
const OFF_SITE_ALLOWED = /^https?:\/\/(www\.w3\.org\/|react\.dev\/errors\/|tailwindcss\.com$|github\.com\/deanOcoin$)/;
// files the deploy adds beside a build (deploy/release-manifest.mjs), not the build's own
const ADDED_BY_DEPLOY = new Set(['build-id.txt', 'release.json']);

const problems = [];
const bad = (msg) => problems.push(msg);

if (!existsSync(join(dist, 'index.html'))) {
  console.error(`check-dist: no index.html in ${dist}`);
  process.exit(1);
}

const walk = (base, dir = '', out = []) => {
  for (const name of readdirSync(join(base, dir))) {
    const p = dir ? `${dir}/${name}` : name;
    if (statSync(join(base, p)).isDirectory()) walk(base, p, out);
    else out.push(p);
  }
  return out;
};
const files = walk(dist);
const has = new Set(files);
const text = (p) => readFileSync(join(dist, p), 'utf8');
const html = files.filter((f) => f.endsWith('.html'));
const assets = files.filter((f) => f.startsWith('assets/'));
const scripts = assets.filter((f) => f.endsWith('.js'));
const sheets = assets.filter((f) => f.endsWith('.css'));

// 1. every page: index.html's policy, exactly one, and no script that is not a file of ours
const policyOf = (h) => [...h.matchAll(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]*)"/gi)].map((m) => m[1]);
const indexHtml = text('index.html').replace(/<!--[\s\S]*?-->/g, '');
const [POLICY, ...extra] = policyOf(indexHtml);
if (!POLICY || extra.length) bad(`index.html: ${extra.length + (POLICY ? 1 : 0)} policies, not one`);
// and the built page carries the policy its source has, when the source is here to compare
if (!otherCommit && existsSync(join(root, 'index.html'))) {
  const source = policyOf(readFileSync(join(root, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, ''));
  if (source.length === 1 && source[0] !== POLICY) bad("index.html: the built policy is not the source's");
}
for (const f of html) {
  const h = text(f).replace(/<!--[\s\S]*?-->/g, '');
  const policies = policyOf(h);
  if (policies.length !== 1 || policies[0] !== POLICY) bad(`${f}: policy is not index.html's (${policies.length} found)`);
  for (const m of h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (m[2].trim() || !/\ssrc="\/assets\/[^"]+\.js"/.test(m[1])) bad(`${f}: inline script, or a script that is not ours`);
  }
  for (const tag of h.matchAll(/<[a-z][^>]*>/gi)) {
    if (/\son[a-z]+\s*=/i.test(tag[0])) bad(`${f}: inline event handler: ${tag[0].slice(0, 80)}`);
    if (/^<(base|iframe|object|embed|form|style)\b/i.test(tag[0]) || /\sstyle\s*=/i.test(tag[0])) bad(`${f}: a tag the site never uses: ${tag[0].slice(0, 80)}`);
  }
  if (/javascript\s*:/i.test(h)) bad(`${f}: a javascript: address`);
  // every attribute that takes an address; srcset holds a list of them
  const addresses = [
    ...[...h.matchAll(/\s(?:src|href|action|formaction|poster|data|background)="([^"]*)"/gi)].map((m) => m[1]),
    ...[...h.matchAll(/\s(?:srcset|imagesrcset)="([^"]*)"/gi)].flatMap((m) => m[1].split(',').map((c) => c.trim().split(/\s+/)[0])),
  ];
  for (const a of addresses) {
    if (!/^(\/(?!\/)|#|https:\/\/learnrome\.org\/|https:\/\/github\.com\/deanOcoin$)/.test(a)) bad(`${f}: address off the site: ${a}`);
  }
  for (const m of h.matchAll(/content="((?:[a-z][a-z0-9+.-]*:)?\/\/[^"]*)"/gi)) {
    if (!m[1].startsWith('https://learnrome.org/')) bad(`${f}: names another host: ${m[1]}`);
  }
}

// 2. scripts and stylesheets: nothing from a debug build, no source map, no lookbehind, no host
// but the ones above
for (const f of assets) if (/AuditView/.test(f) || /\.map$/.test(f)) bad(`${f}: a file a public build never has`);
for (const f of [...scripts, ...sheets]) {
  const s = text(f);
  if (s.includes('__globe')) bad(`${f}: the globe's test hook is in this build (made with VITE_GLOBE_DEBUG=1, or an .env file?)`);
  // the story player's and the stage lab's hooks, gated the same way as the globe's
  for (const hook of ['__story', '__stage']) if (s.includes(hook)) bad(`${f}: a story's test hook (${hook}) is in this build (made with VITE_GLOBE_DEBUG=1, or an .env file?)`);
  if (s.includes('dev=audit') || s.includes('AuditView')) bad(`${f}: the dev-only audit view is in this build`);
  if (s.includes('sourceMappingURL')) bad(`${f}: points at a source map`);
  if (/\(\?<[=!]/.test(s)) bad(`${f}: a regular-expression lookbehind`);
  for (const m of s.matchAll(/(?:\b(?:https?|wss?):)?\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}[^\s"'`)\\]*/gi)) {
    // a bare //x.y inside code is a comment or a regular expression more often than an address;
    // only a scheme, or a // that opens a string, names a host
    const opens = /["'`(]$/.test(s.slice(Math.max(0, m.index - 1), m.index));
    if (!/^(https?|wss?):/i.test(m[0]) && !opens) continue;
    if (!OFF_SITE_ALLOWED.test(m[0])) bad(`${f}: names another host: ${m[0].slice(0, 80)}`);
  }
  // the pattern above only sees a whole dotted name ending in letters, and the pattern above
  // vetted those, so after a scheme any other host fails: an address literal (203.0.113.7,
  // [2001:db8::1], 127.1, 0x7f.0.0.1), a name with no dot (localhost), a trailing dot, a user
  // name before an @, a template (`https://${h}`), and a bare scheme, which is how an address
  // joined at run time begins. so a bare "https://" fails too: code that needs to test for a
  // scheme should use a regular expression (/^https:\/\//) rather than loosen this rule
  for (const m of s.matchAll(/\b(?:https?|wss?):\/\/(\[[^\]\s"'`]*\]|[^\s"'`)\\/:?#]*)[^\s"'`)\\]*/gi)) {
    if (!/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(m[1])) bad(`${f}: names an address literal or a host that is not a plain name: ${m[0].slice(0, 80)}`);
  }
  // a string or a css url() that opens with // takes the page's own scheme to whatever host
  // follows: a dotted name is caught above, anything else here ("//localhost", url(//10.0.0.1),
  // "//" + parts). a bare "//" string fails for the same reason a bare scheme does
  for (const m of s.matchAll(/["'`(](\/\/(?!\/)[^\s"'`)\\]*)/g)) {
    if (!/^\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/i.test(m[1])) bad(`${f}: a protocol-relative address: ${m[1].slice(0, 80)}`);
  }
}

// 3. first paint: the entry, what it imports without being asked, and what index.html preloads
const entry = /<script\b[^>]*\ssrc="\/(assets\/[^"]+\.js)"/.exec(indexHtml)?.[1];
if (!entry || !has.has(entry)) bad(`index.html: no entry script, or it is missing (${entry})`);
else {
  const first = new Set([entry]);
  // a module preload, or a plain preload of a script, is fetched with the page
  for (const [tag] of indexHtml.matchAll(/<link\b[^>]*>/g)) {
    if (!/\srel="modulepreload"/.test(tag) && !(/\srel="preload"/.test(tag) && /\sas="script"/.test(tag))) continue;
    const href = /\shref="\/(assets\/[^"]+)"/.exec(tag)?.[1];
    if (href) first.add(href);
  }
  const todo = [...first];
  while (todo.length) {
    const p = todo.pop();
    if (!has.has(p)) {
      bad(`first paint asks for ${p}, which is not in the build`);
      continue;
    }
    // a static import, minified: import{a as b}from"./x.js" or import"./x.js". import("./x.js")
    // is a dynamic one and is left out on purpose
    for (const m of text(p).matchAll(/\b(?:import|export)\s*(?:[\w$\s{},*]*?\bfrom\s*)?["']\.\/([^"']+\.js)["']/g)) {
      const q = `assets/${m[1]}`;
      if (!first.has(q)) first.add(q), todo.push(q);
    }
  }
  for (const p of first) {
    // by name: the globe's chunks, and the rulers' (the sheet, the player, the index that brings
    // the roster, the stage and its lab), each a chunk of its own that only a press should fetch
    if (/^assets\/(three|Globe|prose|world\.gen|regions-globe|RulersSheet|StoryPlayer|rulerIndex|roster|Stage|stage|DevLab)[-.]/.test(p)) bad(`first paint loads ${p}`);
    else if (has.has(p) && /WebGLRenderer|\bTHREE\b/.test(text(p))) bad(`first paint loads three.js, in ${p}`);
    // and by what is in them, for a chunk named after something else (a shared one is named after
    // its first module): the looks a story can take are named in the roster, the stage's styles
    // and every story, and nowhere a first paint needs them
    else if (has.has(p) && /\bgold-mosaic\b|\bvase-black\b/.test(text(p))) bad(`first paint loads the rulers' roster, the stage or a story, in ${p}`);
  }
  const bytes = [...first].filter((p) => has.has(p)).reduce((n, p) => n + statSync(join(dist, p)).size, 0);
  console.log(`first paint: ${first.size} scripts, ${bytes} bytes`);
}

// 4. every file accounted for. public/ is copied as it is; under assets/, every file is one a
// page, a chunk or a stylesheet refers to; the reading pages are one per id in the sitemap,
// plus the moved addresses, which say where they went
const publicDir = join(root, 'public');
// for another commit's build, whatever is outside assets/ and the pages is taken to be public/'s
const fromPublic = otherCommit
  ? files.filter((f) => !f.startsWith('assets/') && !f.endsWith('.html') && f !== 'sitemap.xml' && !ADDED_BY_DEPLOY.has(f))
  : existsSync(publicDir)
    ? walk(publicDir)
    : [];
if (!otherCommit) {
  for (const f of fromPublic) {
    if (!has.has(f)) bad(`${f}: in public/ but not in the build`);
    else if (!readFileSync(join(publicDir, f)).equals(readFileSync(join(dist, f)))) bad(`${f}: differs from public/${f}`);
  }
}
const referenced = new Set();
for (const f of [...html, ...scripts, ...sheets]) {
  for (const m of text(f).matchAll(/assets\/([\w.-]+\.\w+)/g)) referenced.add(`assets/${m[1]}`);
  // a chunk names the files beside it as ./x.js
  if (f.startsWith('assets/')) for (const m of text(f).matchAll(/["'`]\.\/([\w.-]+\.\w+)["'`]/g)) referenced.add(`assets/${m[1]}`);
}
for (const f of assets) if (!referenced.has(f)) bad(`${f}: nothing refers to it (left over from another build?)`);
for (const f of referenced) if (!has.has(f) && /\.(js|css|woff2?)$/.test(f)) bad(`${f}: referred to but not in the build`);

const sitemap = has.has('sitemap.xml') ? text('sitemap.xml') : '';
if (!sitemap) bad('no sitemap.xml: were the reading pages built (node scripts/build-pages.mjs)?');
const listed = new Set([...sitemap.matchAll(/\/events\/([a-z0-9-]+)\/</g)].map((m) => m[1]));
const pages = html.filter((f) => f.startsWith('events/') && f !== 'events/index.html');
let moved = 0;
for (const f of pages) {
  const id = /^events\/([a-z0-9]+(?:-[a-z0-9]+)*)\/index\.html$/.exec(f)?.[1];
  if (!id) bad(`${f}: html where none belongs`);
  else if (!listed.has(id)) {
    if (/<meta http-equiv="refresh" content="0; url=\/events\/[a-z0-9-]+\/">/.test(text(f))) moved++;
    else bad(`${f}: a reading page the sitemap does not list`);
  }
}
for (const id of listed) if (!has.has(`events/${id}/index.html`)) bad(`events/${id}/: in the sitemap, no page`);
if (listed.size < 200) bad(`only ${listed.size} reading pages`);
const own = new Set([...fromPublic, ...assets, ...pages, 'index.html', '404.html', 'events/index.html', 'sitemap.xml']);
for (const f of files) {
  if (own.has(f)) continue;
  if (ADDED_BY_DEPLOY.has(f)) console.log(`${f}: added by the deploy, not the build`);
  else bad(`${f}: a file the build did not write`);
}
for (const f of ['404.html', 'events/index.html']) if (!has.has(f)) bad(`${f}: missing`);

console.log(
  `${files.length} files: ${fromPublic.length} from public/, ${assets.length} under assets/, ${pages.length} reading pages (${listed.size} entries, ${moved} moved), ${html.length} html in all`
);
if (problems.length) {
  console.error(problems.slice(0, 40).join('\n'));
  if (problems.length > 40) console.error(`... and ${problems.length - 40} more`);
  console.error(`check-dist: ${problems.length} problem(s) in ${dist}`);
  process.exit(1);
}
console.log('check-dist: ok');
