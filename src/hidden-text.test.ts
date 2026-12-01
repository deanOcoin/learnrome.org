// a reviewer reads a diff and an agent reads the raw file, and the two can differ: an html
// comment in markdown never renders, a bidi control reorders what the eye sees, a zero-width
// character or a look-alike letter from another script is invisible in review. this runs
// scripts/check-hidden-text.mjs over every file git tracks (and new ones it would add), so a pull
// request that brings any of them in fails npm test. the rules, and the few hits a person has
// read and kept, are in that script

import { describe, expect, it } from 'vitest';

type Finding = { file: string; line: number; col: number; rule: string; detail: string; context: string; lineHash: string };
type Scanner = {
  scanText(name: string, text: string): Finding[];
  scanFiles(root: string, names: string[]): { findings: Finding[]; scanned: number; skipped: number };
  unaccepted(findings: Finding[], accepted?: { file: string; rule: string; line?: string; why: string }[]): Finding[];
  listTracked(root: string): string[];
  SELF_TEST: [string, string, string | null][];
  ACCEPTED: { file: string; rule: string; line?: string; why: string }[];
};
// the app's tsconfig has no node types, so the calls this needs are typed here
type Entry = { name: string; isDirectory(): boolean; isFile(): boolean };
type Fs = { readdirSync(path: string, options: { withFileTypes: true }): Entry[] };

const fsName = 'node:fs';
const urlName = 'node:url';
const fs = (await import(/* @vite-ignore */ fsName)) as Fs;
const { fileURLToPath } = (await import(/* @vite-ignore */ urlName)) as { fileURLToPath(url: URL): string };
const scanner = (await import(/* @vite-ignore */ new URL('../scripts/check-hidden-text.mjs', import.meta.url).href)) as Scanner;

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');

// without git (a copy of the tree, git not installed) the files are found by walking, leaving
// out what git ignores and the private folders a checkout may hold
const SKIP = new Set(['node_modules', 'dist', '.git', '.cache', '.claude', '.wrangler', 'deploy']);
function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(`${root}/${dir}`, { withFileTypes: true })) {
    const p = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) {
      if (!SKIP.has(e.name)) walk(p, out);
    } else if (e.isFile() && !/\.(local|pem)$|^\.DS_Store$/.test(e.name)) out.push(p);
  }
  return out;
}
function files(): string[] {
  try {
    const listed = scanner.listTracked(root);
    if (listed.length) return listed;
  } catch {
    // no git here: walk instead
  }
  return walk('');
}

const where = (f: Finding) => `${f.file}:${f.line}:${f.col} ${f.rule}: ${f.detail}: ${f.context}`;

describe('hidden text', () => {
  it('trips each rule on its own case, and passes clean text', () => {
    for (const [name, text, want] of scanner.SELF_TEST) {
      const rules = [...new Set(scanner.scanText(name, text).map((f) => f.rule))];
      if (want === null) expect(rules, name).toEqual([]);
      else expect(rules, name).toContain(want);
    }
  });

  it('keeps an accepted hit to its own line', () => {
    // two lines with the same kind of hit; a person has read and kept only the first. the
    // entry is made here rather than borrowed from ACCEPTED, whose entries come and go
    const a = String.fromCodePoint(0x0430);
    const found = scanner.scanText('planted.ts', `export const p${a}yload = 1\nexport const ${a}pi = 2\n`);
    const first = found.find((f) => f.line === 1 && f.rule === 'other-script');
    expect(first).toBeDefined();
    const kept = [{ file: 'planted.ts', rule: 'other-script', line: first!.lineHash, why: 'test' }];
    const left = scanner.unaccepted(found, kept).filter((f) => f.rule === 'other-script');
    expect(left.map((f) => f.line)).toEqual([2]);
    // the same entry does not cover the same line in another file
    expect(scanner.unaccepted(scanner.scanText('other.ts', `export const p${a}yload = 1\n`), kept).length).toBeGreaterThan(0);
  });

  it('finds nothing hidden in any tracked text file', { timeout: 120_000 }, () => {
    const { findings, scanned } = scanner.scanFiles(root, files());
    expect(scanned).toBeGreaterThan(150);
    const hint = 'write the character as an escape, or read the hit and add it to ACCEPTED in scripts/check-hidden-text.mjs';
    expect(scanner.unaccepted(findings).map(where), hint).toEqual([]);
  });
});
