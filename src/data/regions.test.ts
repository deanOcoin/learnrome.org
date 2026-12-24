// regions.json, regions-globe.json and regionMeta.ts are made by scripts/build-regions.mjs from
// scripts/seed and from nothing else. edit one by hand, or change a seed and forget
// npm run build:regions, and the map no longer says what its sources say. this makes that loud,
// the way generated.test.ts does for the corpus and world.test.ts for the world layer

import { describe, expect, it } from 'vitest';
import globe from './regions-globe.json';
import regions from './regions.json';
import type { RegionId } from '../types';

type Run = { status: number | null; stdout: string; stderr: string; error?: Error };

describe('region geometry is current', () => {
  it('matches what the generator makes from scripts/seed', async () => {
    // the generator is a script with its own imports, so it runs as one, in a process of its
    // own. the names are held in variables because the app's types know nothing of node
    const [cp, url] = ['node:child_process', 'node:url'];
    const { spawnSync } = (await import(/* @vite-ignore */ cp)) as {
      spawnSync: (cmd: string, args: string[], opts: { encoding: 'utf8' }) => Run;
    };
    const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
    const node = (globalThis as unknown as { process: { execPath: string } }).process.execPath;
    const script = fileURLToPath(new URL('../../scripts/build-regions.mjs', import.meta.url));

    const run = spawnSync(node, [script, '--check'], { encoding: 'utf8' });
    expect(run.error, 'could not start scripts/build-regions.mjs').toBeUndefined();
    // on a mismatch the script names the stale files and how to rebuild them
    expect(run.status, run.stderr.trim() || run.stdout.trim()).toBe(0);
    expect(run.stdout).toMatch(/checked \d+ regions/);
  }, 120_000);
});

type Polys = number[][][][];
const inRing = (x: number, y: number, r: number[][]) => {
  let inside = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [ax, ay] = r[i];
    const [bx, by] = r[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
};
const holds = (mp: Polys, x: number, y: number) => mp.some(([out, ...holes]) => inRing(x, y, out) && !holes.some((h) => inRing(x, y, h)));
/** whose land a spot is, in the globe's tint or in the regions a press finds */
const ownerIn = (all: [string, Polys][], [x, y]: [number, number]) => all.find(([, mp]) => holds(mp, x, y))?.[0] ?? 'nobody';

// the build bends every border to a river, a crest or a wall, or lets it wander. these spots lie close
// to one: both banks of a frontier river, either side of a wall, coasts a border is drawn just off.
// the first bending gave Dover to Gaul, the shore of the Marmara to Asia and half of Euboea to nobody,
// and no other check saw it
const SPOTS: [string, [number, number], RegionId][] = [
  ['Dubris (Dover)', [1.29, 51.14], 'britannia-south'],
  ['Ponteland, north of the wall in its middle', [-1.74, 55.05], 'britannia-north'],
  ['Balmuildy, a fort on the Antonine Wall', [-4.219, 55.911], 'britannia-north'],
  ['Cowal, across the Clyde', [-5.05, 56.05], 'caledonia'],
  ['Weissenburg, inside the Raetian limes', [10.965, 49.03], 'agri-decumates'],
  ['Augusta Treverorum', [6.64, 49.76], 'gallia-belgica'],
  ['Divodurum (Metz)', [6.18, 49.12], 'gallia-belgica'],
  ['Segodunum of the free Ruteni', [2.57, 44.35], 'gallia-aquitania'],
  ['Iuvavum, east of the Inn', [13.05, 47.8], 'noricum'],
  ['Octodurus in the Valais', [7.07, 46.1], 'raetia'],
  ['Augusta Praetoria, south of the crest', [7.32, 45.74], 'cisalpina'],
  ['Pola in Istria', [13.85, 44.87], 'venetia'],
  ['Emona', [14.51, 46.05], 'venetia'],
  ['Poetovio', [15.87, 46.42], 'pannonia'],
  ['Neviodunum', [15.49, 45.92], 'pannonia'],
  ['Ravenna, in Caesar’s province', [12.2, 44.42], 'cisalpina'],
  ['Ariminum, over the Rubicon', [12.57, 44.06], 'umbria'],
  ['the land behind Ancona', [13.47, 43.55], 'picenum'],
  ['Paestum, past the Silarus', [15.0, 40.42], 'lucania-bruttium'],
  ['the Altars of the Philaeni', [18.7, 30.33], 'africa-proconsularis'],
  ['Apulum', [23.57, 46.07], 'dacia'],
  ['Romula on the Olt', [24.4, 44.12], 'dacia'],
  ['Oreus at the west end of Euboea', [23.12, 38.93], 'achaea'],
  ['Demetrias', [22.93, 39.34], 'macedonia'],
  ['the land behind Dyrrhachium', [19.6, 41.35], 'epirus'],
  ['Lemnos', [25.25, 39.92], 'rhodes-aegean'],
  ['Philomelium', [31.42, 38.35], 'asia'],
  ['Antioch of Pisidia', [31.19, 38.31], 'galatia'],
  ['Samosata', [38.5, 37.55], 'commagene'],
  ['Rhinocolura on the road to Raphia', [33.8, 31.12], 'aegyptus'],
  ['Vindolanda, behind the wall', [-2.36, 54.99], 'britannia-south'],
  ['Inchtuthil, beyond the Forth', [-3.42, 56.54], 'caledonia'],
  ['Kintyre', [-5.6, 55.45], 'caledonia'],
  ['Shetland', [-1.2, 60.3], 'caledonia'],
  ['the coast north of the old Rhine', [4.68, 52.45], 'germania-magna'],
  ['Colonia Agrippina', [6.96, 50.94], 'germania-inferior'],
  ['Haltern, across the Rhine', [7.18, 51.74], 'germania-magna'],
  ['Argentorate', [7.75, 48.58], 'germania-superior'],
  ['Vindonissa', [8.22, 47.48], 'germania-superior'],
  ['Augusta Vindelicum', [10.9, 48.37], 'raetia'],
  ['Castra Regina', [12.1, 49.02], 'raetia'],
  ['Aquincum', [19.05, 47.56], 'pannonia'],
  ['the Iazyges’ plain, across the Danube', [19.7, 46.6], 'hunnic-heartland'],
  ['Novae', [25.39, 43.61], 'moesia'],
  ['Drobeta, the Dacian end of the bridge', [22.66, 44.63], 'dacia'],
  ['Genava', [6.15, 46.2], 'gallia-narbonensis'],
  ['the south shore of Lake Geneva', [6.6, 46.36], 'gallia-narbonensis'],
  ['Corfinium', [13.84, 42.12], 'samnium'],
  ['Beneventum', [14.78, 41.13], 'samnium'],
  ['Capua', [14.25, 41.09], 'campania'],
  ['Messana', [15.53, 38.19], 'sicilia'],
  ['Rhegium, across the strait', [15.66, 38.1], 'magna-graecia'],
  ['the middle of Euboea', [23.9, 38.6], 'achaea'],
  ['Carystus at its south end', [24.42, 38.03], 'achaea'],
  ['the north shore of the Marmara', [27.7, 41.05], 'thracia'],
  ['Sestos on the Hellespont', [26.42, 40.24], 'thracia'],
  ['Amida', [40.23, 37.91], 'osroene'],
  ['Nisibis', [41.21, 37.07], 'mesopotamia-north'],
  ['Dura-Europos', [40.73, 34.75], 'middle-euphrates'],
  ['Edessa, beyond the Euphrates', [38.79, 37.15], 'osroene'],
  ['Zeugma, on the near bank', [37.87, 37.06], 'syria'],
  ['Antioch', [36.16, 36.2], 'syria'],
  ['Damascus', [36.3, 33.51], 'syria'],
  ['Tyre', [35.21, 33.27], 'syria'],
  ['Tiberias', [35.54, 32.79], 'judaea'],
  ['Petra', [35.44, 30.33], 'arabia-petraea'],
  ['Tarsus', [34.9, 36.92], 'cilicia'],
  ['Ancyra', [32.86, 39.94], 'galatia'],
  ['Caesarea of Cappadocia', [35.48, 38.72], 'cappadocia'],
  ['Nicomedia', [29.92, 40.77], 'bithynia-pontus'],
  ['the land behind Byzantium', [28.85, 41.05], 'thracia'],
  ['Ephesus', [27.34, 37.94], 'asia'],
  ['Pergamon', [27.18, 39.13], 'asia'],
  ['Chios', [26.13, 38.37], 'rhodes-aegean'],
  ['Serdica, south of the Haemus', [23.32, 42.7], 'thracia'],
  ['Carnuntum', [16.86, 48.12], 'pannonia'],
  ['Veii, across the Tiber', [12.4, 42.02], 'etruria'],
  ['Rome', [12.48, 41.89], 'latium'],
  ['Perusia', [12.39, 43.11], 'etruria'],
  ['Lugdunum', [4.82, 45.77], 'gallia-lugdunensis'],
  ['Emporion', [3.11, 42.14], 'hispania-tarraconensis'],
  ['Numantia', [-2.45, 41.81], 'hispania-interior'],
  // the north-west: the Douro (Pliny 4.112), the lower Esla and the Cea, and the hills over Segisama
  ['Bracara Augusta', [-8.43, 41.55], 'asturia-gallaecia'],
  ['Lucus Augusti', [-7.56, 43.01], 'asturia-gallaecia'],
  ['Brigantium', [-8.4, 43.36], 'asturia-gallaecia'],
  ['Asturica Augusta', [-6.06, 42.46], 'asturia-gallaecia'],
  ['Legio', [-5.57, 42.6], 'asturia-gallaecia'],
  ['Lancia of the Astures', [-5.42, 42.53], 'asturia-gallaecia'],
  ['Brigaecium by the Esla', [-5.55, 42.02], 'asturia-gallaecia'],
  ['Juliobriga of the Cantabri', [-4.07, 42.98], 'asturia-gallaecia'],
  ['Amaya, a hillfort of the southern Cantabri', [-4.16, 42.64], 'asturia-gallaecia'],
  ['the bank across the Douro from Miranda', [-6.2, 41.45], 'lusitania'],
  ['the Vaccaei’s bank of it, by the Esla’s mouth', [-5.88, 41.56], 'hispania-interior'],
  ['Pallantia of the Vaccaei', [-4.53, 42.01], 'hispania-interior'],
  ['Segisama of the Turmogi', [-4.04, 42.42], 'hispania-interior'],
  ['Virovesca of the Autrigones', [-3.32, 42.55], 'hispania-interior'],
  ['Flaviobriga', [-3.21, 43.37], 'hispania-tarraconensis'],
  ['Emerita Augusta', [-6.35, 38.92], 'lusitania'],
  ['Pelusium', [32.55, 31.03], 'aegyptus'],
  ['Egypt’s shore of the Red Sea', [33.4, 28.0], 'aegyptus'],
];

describe('every spot is on the side it was drawn on', () => {
  const tint = Object.entries((globe as unknown as { fills: Record<string, Polys> }).fills);
  const pressed = (regions as unknown as { features: { id: string; geometry: { coordinates: Polys } }[] }).features.map((f): [string, Polys] => [f.id, f.geometry.coordinates]);
  it.each(SPOTS)('%s', (_, at, id) => {
    expect(ownerIn(tint, at), 'in the tint').toBe(id);
    expect(ownerIn(pressed, at), 'to a press').toBe(id);
  });
  // they had no color in any Roman year (they are under the size a press answers for)
  it('colors the small islands south of Sicily', () => {
    for (const at of [[14.4, 35.89], [14.25, 36.05], [11.99, 36.79]] as [number, number][]) expect(ownerIn(tint, at), `${at}`).toBe('sicilia');
  });
  // the free Dacians lived in Moldavia and the plain east of the Olt, outside the province
  it('keeps Dacia to Transylvania, the Banat and Oltenia', () => {
    for (const at of [[27.59, 47.16], [26.38, 46.93], [26.1, 44.43]] as [number, number][]) expect(ownerIn(tint, at), `${at}`).not.toBe('dacia');
  });
});
