// public/earth is some 50 MB of images nobody can read in a diff, and it is most of what a visitor
// downloads. this holds every file to the sha-256 it had when the tiles were last built
// (scripts/earth-tiles.sha256), so a tile that is added, dropped or repainted fails here and
// shows up as a changed line in a text file. npm run build:earth rewrites the list; after
// changing a tile by hand, run node scripts/earth-sums.mjs yourself
//
// the second test does not lean on the list: whatever the sums say, a tile has to be a plain
// lossy WebP of the size the manifest gives, and the folder has to hold the manifest's set exactly

import { describe, expect, it } from 'vitest';
import sums from '../../scripts/earth-tiles.sha256?raw';
import built from '../lib/earth.gen.json?raw';

// the app's tsconfig has no node types, so the two calls this needs are typed here
type Entry = { name: string; parentPath: string; isDirectory(): boolean; isFile(): boolean };
type Fs = {
  readFileSync(path: string): Uint8Array;
  readdirSync(path: string, options: { recursive: true; withFileTypes: true }): Entry[];
};
const fsName = 'node:fs';
const urlName = 'node:url';
const fs = (await import(/* @vite-ignore */ fsName)) as Fs;
const { fileURLToPath } = (await import(/* @vite-ignore */ urlName)) as { fileURLToPath(url: URL): string };

const earth = fileURLToPath(new URL('../../public/earth', import.meta.url));

// every entry under public/earth that is not a folder, as a path relative to it.
// a symbolic link or anything else that is not a regular file is named with a mark, so it can
// never match a line of the list
function listed(): string[] {
  return fs
    .readdirSync(earth, { recursive: true, withFileTypes: true })
    .filter((e) => !e.isDirectory())
    .map((e) => `${e.parentPath}/${e.name}`.slice(earth.length + 1).split('\\').join('/') + (e.isFile() ? '' : ' (not a regular file)'))
    .sort();
}

const TILE_OR_MANIFEST = /^(manifest\.json|[ct]\/\d+\/\d+\/\d+\.webp)$/;

async function sha256(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes as unknown as ArrayBuffer);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

type Box = { level: number; x0: number; x1: number; y0: number; y1: number; slope?: number };
type Manifest = { tile: number; slope: number; color: { global: number; boxes: Box[] }; terrain: { global: number; boxes: Box[] } };

function manifestSet(m: Manifest): string[] {
  // a box can stand at a level the whole planet has: its tiles take the place of those
  const out = new Set<string>(['manifest.json']);
  for (const [dir, set] of [['c', m.color], ['t', m.terrain]] as const) {
    for (let L = 0; L <= set.global; L++) {
      for (let x = 0; x < 2 ** (L + 1); x++) for (let y = 0; y < 2 ** L; y++) out.add(`${dir}/${L}/${x}/${y}.webp`);
    }
    for (const b of set.boxes) {
      for (let x = b.x0; x <= b.x1; x++) for (let y = b.y0; y <= b.y1; y++) out.add(`${dir}/${b.level}/${x}/${y}.webp`);
    }
  }
  return [...out].sort();
}

// what is wrong with a tile as a file, or null. a tile is RIFF/WEBP holding one 'VP8 ' chunk
// and nothing else: no extended header, so no alpha, colour profile, metadata or animation
function tileFault(b: Uint8Array, width: number, height: number): string | null {
  const text = (at: number) => String.fromCharCode(b[at], b[at + 1], b[at + 2], b[at + 3]);
  const u32 = (at: number) => (b[at] | (b[at + 1] << 8) | (b[at + 2] << 16) | (b[at + 3] << 24)) >>> 0;
  if (b.length < 30 || text(0) !== 'RIFF' || text(8) !== 'WEBP') return 'not a WebP file';
  if (u32(4) !== b.length - 8) return 'the RIFF length is not the file length';
  if (text(12) !== 'VP8 ') return `first chunk is ${JSON.stringify(text(12))}`;
  const size = u32(16);
  if (20 + size + (size & 1) !== b.length) return 'something follows the image chunk';
  if (b[20] & 1) return 'not a key frame';
  if (b[23] !== 0x9d || b[24] !== 0x01 || b[25] !== 0x2a) return 'no VP8 start code';
  const w = b[26] | (b[27] << 8);
  const h = b[28] | (b[29] << 8);
  if (w !== width || h !== height) return `${w & 0x3fff}x${h & 0x3fff}, expected ${width}x${height}`;
  return null;
}

// 2,500 files off a busy disk can take far longer than vitest's five seconds (55 s was seen on a
// loaded machine), and a guard that times out teaches people to ignore it
const UNHURRIED = 300_000;

describe('public/earth is the tile set that was built', () => {
  it('has every pinned file with its pinned sha-256, and no other', { timeout: UNHURRIED }, async () => {
    const want = new Map<string, string>();
    for (const line of sums.split('\n')) {
      if (!line) continue;
      const m = /^([0-9a-f]{64}) {2}(\S+)$/.exec(line);
      expect(m, `scripts/earth-tiles.sha256: unreadable line ${JSON.stringify(line.slice(0, 90))}`).not.toBeNull();
      expect(want.has(m![2]), `scripts/earth-tiles.sha256 names ${m![2]} twice`).toBe(false);
      want.set(m![2], m![1]);
    }
    expect(want.size).toBeGreaterThan(1900);

    const have = listed();
    const added = have.filter((f) => !want.has(f));
    const here = new Set(have);
    const missing = [...want.keys()].filter((f) => !here.has(f));
    const changed: string[] = [];
    for (const f of have) {
      if (want.has(f) && (await sha256(fs.readFileSync(`${earth}/${f}`))) !== want.get(f)) changed.push(f);
    }
    // a file that is not a tile (a finder .DS_Store) is never to be pinned: git ignores it, so a
    // list that named it would fail on every other checkout. earth-sums refuses it too
    const strays = added.filter((f) => !TILE_OR_MANIFEST.test(f));
    const hint = strays.length
      ? `not a tile or the manifest, delete it: ${strays.map((f) => `public/earth/${f}`).join(', ')}`
      : 'if the tiles were rebuilt on purpose: node scripts/earth-sums.mjs, and read the diff';
    expect({ added, missing, changed }, hint).toEqual({ added: [], missing: [], changed: [] });
  });

  it('is the set the globe asks for: its own copy of the manifest is this one', () => {
    expect(new TextDecoder().decode(fs.readFileSync(`${earth}/manifest.json`))).toBe(built);
  });

  it('holds exactly the files the manifest describes, each a plain WebP of the right size', { timeout: UNHURRIED }, () => {
    const manifest = JSON.parse(new TextDecoder().decode(fs.readFileSync(`${earth}/manifest.json`))) as Manifest;
    expect(listed(), 'public/earth must hold the manifest and its tiles and nothing else').toEqual(manifestSet(manifest));
    const faults: string[] = [];
    for (const f of manifestSet(manifest)) {
      if (f === 'manifest.json') continue;
      // colour is a square; terrain carries two slope squares above a water mask, side by side or,
      // where a box says its slopes are as wide as the tile, one above the other
      const [dir, L, x, y] = f.replace('.webp', '').split('/');
      const [l, i, j] = [Number(L), Number(x), Number(y)];
      const tall = manifest.terrain.boxes.some((b) => b.slope === manifest.tile && b.level === l && i >= b.x0 && i <= b.x1 && j >= b.y0 && j <= b.y1);
      const height = dir === 'c' ? manifest.tile : tall ? manifest.tile * 3 : manifest.tile + manifest.slope;
      const fault = tileFault(fs.readFileSync(`${earth}/${f}`), manifest.tile, height);
      if (fault) faults.push(`${f}: ${fault}`);
    }
    expect(faults).toEqual([]);
  });
});
