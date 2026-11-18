// compares an era module against its committed version: structure must be untouched,
// facts must survive, and the voice rules in docs/content/VOICE.md get counted.
//
//   node scripts/prose-audit.mjs src/data/events/regal.ts [--base HEAD]
//
// exits 1 on a structural change or a validator floor, everything else is a warning

import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const file = process.argv[2];
if (!file) {
  console.error('usage: node scripts/prose-audit.mjs <era module> [--base <rev>]');
  process.exit(2);
}
const baseAt = process.argv.indexOf('--base');
const base = baseAt > 0 ? process.argv[baseAt + 1] : 'HEAD';
const rel = resolve(root, file).replace(root + '/', '');

const STRUCT = ['id', 'year', 'yearEnd', 'dateNote', 'era', 'weight', 'reliability', 'tags', 'control', 'markers', 'connects', 'nonTerritorial', 'spatialFocus', 'movements'];
const BANNED = ['pivotal', 'crucial', 'seismic', 'watershed', 'profound', 'testament', 'tapestry', 'delve', 'underscore', 'realm', 'poised', 'forever changed', 'would go on to', 'the stage was set', 'little did', 'it is worth noting', "it's worth noting", 'notably', 'indeed', 'ultimately', 'in short'];
const SPELLED = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 };

async function load(source, tag) {
  const dir = join(root, 'node_modules/.tmp/prose-audit');
  mkdirSync(dir, { recursive: true });
  const src = join(dirname(join(root, rel)), `.audit-${tag}-${basename(rel)}`);
  writeFileSync(src, source);
  const out = join(dir, `${tag}.mjs`);
  try {
    await build({ entryPoints: [src], outfile: out, bundle: true, format: 'esm', platform: 'node', logLevel: 'silent' });
  } finally {
    rmSync(src, { force: true });
  }
  const mod = await import(pathToFileURL(out).href + `?t=${Date.now()}`);
  rmSync(out, { force: true });
  const arr = Object.values(mod).find((v) => Array.isArray(v) && v[0]?.id);
  if (!arr) throw new Error(`${tag}: no event array exported`);
  return arr;
}

const oldSrc = execFileSync('git', ['show', `${base}:${rel}`], { cwd: root, encoding: 'utf8' });
const { readFileSync } = await import('node:fs');
const newSrc = readFileSync(join(root, rel), 'utf8');
const before = await load(oldSrc, 'old');
const after = await load(newSrc, 'new');

const words = (s) => (s ?? '').trim().split(/\s+/).filter(Boolean).length;
const paras = (s) => (s ?? '').split(/\n\s*\n/).filter((p) => p.trim());
const dashes = (s) => ((s ?? '').match(/—/g) ?? []).length;

function prose(e) {
  return [e.title, e.headline, e.body, e.whyItMatters, e.misconception?.claim, e.misconception?.correction, ...(e.sources ?? []).map((s) => s.note)].filter(Boolean).join('\n');
}

// numbers (spelled or digits) and capitalised words that aren't sentence-initial
function facts(text) {
  const out = new Set();
  for (const m of text.matchAll(/\d[\d,]*(\.\d+)?/g)) out.add(m[0].replace(/,/g, ''));
  for (const m of text.toLowerCase().matchAll(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](one|two|three|four|five|six|seven|eight|nine))?\b/g)) {
    out.add(String(SPELLED[m[1]] + (m[2] ? SPELLED[m[2]] : 0)));
  }
  const sentences = text.split(/(?<=[.!?])\s+|\n+/);
  for (const s of sentences) {
    const toks = s.split(/\s+/);
    toks.forEach((t, i) => {
      const w = t.replace(/^[“"'‘(]+|[”"'’),.;:!?]+$/g, '').replace(/['’]s$/, '');
      if (i > 0 && /^[A-Z][a-zà-ÿ]{2,}/.test(w) && !/^(The|This|That|These|Those|When|Then|And|But|For|What|It|In|On|At|By|As|If|So|Of|To|Rome's|Romans?)$/.test(w)) out.add(w.toLowerCase());
    });
  }
  return out;
}

function haystack(text) {
  const t = text.toLowerCase().replace(/[’]/g, "'");
  const nums = new Set([...facts(text)].filter((f) => /^\d/.test(f)));
  return { has: (f) => (/^\d/.test(f) ? nums.has(f) || t.includes(f) : t.includes(f)) };
}

let hard = 0;
let soft = 0;
const report = [];
const byId = new Map(after.map((e) => [e.id, e]));
if (before.length !== after.length) {
  report.push(`STRUCT event count ${before.length} -> ${after.length}`);
  hard++;
}

let dashesBefore = 0;
let dashesAfter = 0;
for (const o of before) {
  const n = byId.get(o.id);
  if (!n) {
    report.push(`STRUCT ${o.id}: missing in new version`);
    hard++;
    continue;
  }
  const lines = [];
  for (const k of STRUCT) {
    if (JSON.stringify(o[k]) !== JSON.stringify(n[k])) {
      lines.push(`  STRUCT ${k} changed`);
      hard++;
    }
  }
  const os = (o.sources ?? []).map((s) => `${s.author}|${s.work}`).join('\n');
  const ns = (n.sources ?? []).map((s) => `${s.author}|${s.work}`).join('\n');
  if (os !== ns) {
    lines.push('  STRUCT sources author/work changed');
    hard++;
  }
  if (!!o.misconception !== !!n.misconception) {
    lines.push('  STRUCT misconception added or removed');
    hard++;
  }

  // validator floors, mirrored from src/data/events/validate.test.ts
  const floor = n.weight === 3 ? 300 : n.weight === 2 ? 180 : 90;
  if (words(n.body) < floor) {
    lines.push(`  FLOOR body ${words(n.body)} words < ${floor}`);
    hard++;
  }
  if (words(paras(n.body)[0]) > 230) {
    lines.push(`  FLOOR first paragraph ${words(paras(n.body)[0])} words > 230`);
    hard++;
  }
  if (words(n.whyItMatters) < 30) {
    lines.push('  FLOOR whyItMatters under 30 words');
    hard++;
  }
  if ((n.headline ?? '').length <= 20) {
    lines.push('  FLOOR headline too short');
    hard++;
  }

  const ratio = words(n.body) / Math.max(1, words(o.body));
  if (ratio < 0.85 || ratio > 1.2) {
    lines.push(`  length body ${words(o.body)} -> ${words(n.body)} (${Math.round(ratio * 100)}%)`);
    soft++;
  }
  if (Math.abs(paras(n.body).length - paras(o.body).length) > 1) {
    lines.push(`  length paragraphs ${paras(o.body).length} -> ${paras(n.body).length}`);
    soft++;
  }

  const hay = haystack(prose(n));
  const lost = [...facts(prose(o))].filter((f) => !hay.has(f));
  if (lost.length) {
    lines.push(`  facts? ${lost.join(', ')}`);
    soft++;
  }

  const text = prose(n);
  dashesBefore += dashes(prose(o));
  dashesAfter += dashes(text);
  if (/—|–/.test(n.headline ?? '')) {
    lines.push('  voice: dash in headline');
    soft++;
  }
  for (const [i, p] of [...paras(n.body), ...paras(n.whyItMatters)].entries()) {
    if (dashes(p) > 1) {
      lines.push(`  voice: ${dashes(p)} em dashes in paragraph ${i + 1}`);
      soft++;
    }
  }
  const low = text.toLowerCase();
  const banned = BANNED.filter((b) => new RegExp(`\\b${b}\\b`).test(low));
  if (banned.length) {
    lines.push(`  voice: ${banned.join(', ')}`);
    soft++;
  }
  const anti = text.match(/\b(?:not|never)\b[^.;:]{1,90}[;,]\s*(?:but|it was|it is|it's|they were)\b/gi) ?? [];
  const anti2 = text.match(/\b(?:wasn't|isn't|weren't|didn't)\b[^.;]{1,70};\s*it\b/gi) ?? [];
  if (anti.length + anti2.length) {
    lines.push(`  voice: possible antithesis x${anti.length + anti2.length}: "${[...anti, ...anti2][0].slice(0, 80)}"`);
    soft++;
  }
  if (lines.length) report.push(`${o.id}\n${lines.join('\n')}`);
}

console.log(report.join('\n') || 'no findings');
console.log(`\n${rel}: ${before.length} events, em dashes ${dashesBefore} -> ${dashesAfter}, ${hard} structural/floor problem(s), ${soft} warning(s)`);
process.exit(hard ? 1 : 0);
