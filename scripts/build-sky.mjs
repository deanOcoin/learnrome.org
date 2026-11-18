// packs the Yale Bright Star Catalogue (5th ed., public domain) into public/sky/stars.bin:
// every star to about magnitude 6.5, J2000 positions, the globe precesses them to the year shown.
// per star, four little-endian uint16: right ascension, declination, magnitude, B-V colour

import { gunzipSync } from 'node:zlib';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const text = gunzipSync(readFileSync(join(root, '.cache/earth-src/bsc5.dat.gz'))).toString('latin1');

const stars = [];
for (const line of text.split('\n')) {
  if (line.length < 114) continue;
  const f = (a, b) => line.slice(a - 1, b).trim();
  if (!f(76, 77) || !f(103, 107)) continue;
  const ra = ((+f(76, 77) + +f(78, 79) / 60 + +f(80, 83) / 3600) * 15 * Math.PI) / 180;
  const dec = ((f(84, 84) === '-' ? -1 : 1) * (+f(85, 86) + +f(87, 88) / 60 + +f(89, 90) / 3600) * Math.PI) / 180;
  const mag = +f(103, 107);
  const bv = f(110, 114) === '' ? 0.6 : +f(110, 114);
  if (!Number.isFinite(ra) || !Number.isFinite(dec) || !Number.isFinite(mag)) continue;
  stars.push([ra, dec, mag, bv]);
}
stars.sort((a, b) => a[2] - b[2]);

const buf = Buffer.alloc(stars.length * 8);
stars.forEach(([ra, dec, mag, bv], i) => {
  const q = (v) => Math.max(0, Math.min(65535, Math.round(v)));
  buf.writeUInt16LE(q((ra / (2 * Math.PI)) * 65535), i * 8);
  buf.writeUInt16LE(q(((dec + Math.PI / 2) / Math.PI) * 65535), i * 8 + 2);
  buf.writeUInt16LE(q((mag + 2) * 1000), i * 8 + 4);
  buf.writeUInt16LE(q((bv + 0.5) * 10000), i * 8 + 6);
});
const out = join(root, 'public/sky/stars.bin');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, buf);
console.log(`${stars.length} stars, brightest ${stars[0][2]}, faintest ${stars[stars.length - 1][2]}, ${buf.length} bytes`);
