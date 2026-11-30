// prints the world as the app shows it in a given year: the corpus's Roman and rival regions,
// every world polity active then, every place standing and what it was called, and how much of
// the planet the Mediterranean knew. for checking the world layer by eye, or by a reviewer.
// reads the compiled file, so run npm run build:world first
//
//   node scripts/world-digest.mjs -216            plain text
//   node scripts/world-digest.mjs -216 --json     the same, as JSON

import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const year = Number(process.argv[2]);
if (!Number.isInteger(year) || year === 0) {
  console.error('usage: node scripts/world-digest.mjs <year, negative for BCE> [--json]');
  process.exit(1);
}
const asJson = process.argv.includes('--json');

// the app's own code answers the questions, so the digest can't drift from what's drawn
const entry = `
export { World } from './src/globe/world.ts';
export { inRing } from './src/globe/geo.ts';
export { EVENTS } from './src/data/events/index.ts';
export { buildControlTimeline } from './src/lib/resolveControl.ts';
export { snapToEvent } from './src/lib/dateParser.ts';
export { REGION_META } from './src/data/regionMeta.ts';
export { regionName } from './src/data/regionNames.ts';
`;
const out = await build({ stdin: { contents: entry, resolveDir: root, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));

const world = new m.World(JSON.parse(readFileSync(join(root, 'src/data/world/generated/world.gen.json'), 'utf8')));
// the words (phase notes, zone glosses) are compiled into a file of their own
world.addNotes(JSON.parse(readFileSync(join(root, 'src/data/world/generated/world-notes.gen.json'), 'utf8')));
const geo = JSON.parse(readFileSync(join(root, 'src/data/regions.json'), 'utf8'));
const fmt = (y) => (y < 0 ? `${-y} BCE` : `${y} CE`);
const r1 = (n) => Math.round(n * 10) / 10;

const { index } = m.snapToEvent(m.EVENTS, year);
const ev = m.EVENTS[index];
const control = m.buildControlTimeline(m.EVENTS).stateAt(index);

const regions = geo.features.map((f) => ({ id: f.id, polys: f.geometry.coordinates }));
const regionAt = (pt) => regions.find((r) => r.polys.some((p) => m.inRing(pt, p[0]) && !p.slice(1).some((h) => m.inRing(pt, h))));

const roman = [];
const rival = [];
for (const [id, s] of Object.entries(control)) {
  if (s === 'unshown' || s === 'lost') continue;
  const name = m.regionName(id, s, m.REGION_META[id]?.name ?? id, year);
  (s.startsWith('rival-') ? rival : roman).push({ id, name, status: s });
}

const active = world.active(year);
const polities = active.map((a) => ({
  id: a.polity.id,
  name: a.phase.name ?? a.polity.name,
  family: a.polity.family,
  kind: a.polity.kind,
  rank: a.polity.rank,
  phase: a.index,
  span: [a.phase.from, a.phase.to],
  note: a.phase.note,
  label: a.phase.label.map(r1),
  areaKm2: a.phase.areaKm2,
  known: a.known,
  // a polity whose label sits in a corpus region is drawn under the corpus there
  under: (() => {
    const r = regionAt(a.phase.label);
    return r && control[r.id] !== 'unshown' && control[r.id] !== 'lost' ? `${r.id} (${control[r.id]})` : null;
  })(),
}));

const places = world.places(year).map(({ place, name, formerly }) => {
  const r = regionAt(place.at);
  const rs = r ? control[r.id] : null;
  const holder = r && rs && rs !== 'unshown' && rs !== 'lost' ? `corpus:${r.id} (${rs})` : world.polityAt(place.at, year, active)?.polity.id ?? '(none)';
  return { id: place.id, name, formerly, rank: place.rank, at: place.at.map(r1), holder, known: world.isKnown(place.at, year) };
});

const zones = world.data.zones.map((z) => ({ name: z.name, gloss: z.gloss, known: z.knownFrom != null && z.knownFrom <= year, knownFrom: z.knownFrom }));

const digest = { year, nearestEvent: { id: ev.id, title: ev.title, year: ev.year }, roman, rival, polities, places, zones };

if (asJson) {
  console.log(JSON.stringify(digest, null, 1));
} else {
  console.log(`THE WORLD IN ${fmt(year)}   (the corpus is at its nearest event: ${ev.title}, ${fmt(ev.year)})\n`);
  console.log(`Roman (${roman.length}): ${roman.map((r) => `${r.name} [${r.status}]`).join('; ')}\n`);
  console.log(`Held by Rome's rivals, per the corpus (${rival.length}): ${rival.map((r) => `${r.name} [${r.status.slice(6)}]`).join('; ')}\n`);
  console.log(`World polities active (${polities.length}), great powers first:`);
  for (const p of polities) {
    console.log(`  r${p.rank} ${p.name}  (${p.id}#${p.phase}, ${p.family} ${p.kind}, ${fmt(p.span[0])} to ${fmt(p.span[1])}, ~${Math.round(p.areaKm2 / 1000)}k km², label ${p.label.join(',')}${p.known ? '' : ', not yet known'}${p.under ? `, under corpus ${p.under}` : ''})${p.note ? `  note: ${p.note}` : ''}`);
  }
  console.log(`\nPlaces standing (${places.length}):`);
  for (const p of places) console.log(`  r${p.rank} ${p.name}${p.formerly ? ` (formerly ${p.formerly})` : ''}  [${p.id} at ${p.at.join(',')}]  held by ${p.holder}${p.known ? '' : ', not yet known'}`);
  console.log(`\nKnown to the Mediterranean world: ${zones.filter((z) => z.known).map((z) => z.name).join('; ') || '(no zones authored)'}`);
  console.log(`Not yet known: ${zones.filter((z) => !z.known).map((z) => `${z.name}${z.knownFrom != null ? ` (from ${fmt(z.knownFrom)})` : ''}`).join('; ')}`);
}
