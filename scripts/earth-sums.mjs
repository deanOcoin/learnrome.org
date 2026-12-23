// writes scripts/earth-tiles.sha256: one line per file in public/earth, sorted, in the format
// shasum reads back (cd public/earth && shasum -a 256 -c ../../scripts/earth-tiles.sha256).
// src/globe/earthTiles.test.ts holds the tiles to this list. npm run build:earth runs it; after
// changing a tile by hand, run it yourself, and read the diff of the list before committing: it
// is the only readable trace of a tile change
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const earth = join(here, '../public/earth');

const entries = readdirSync(earth, { recursive: true, withFileTypes: true }).filter((e) => !e.isDirectory());
const name = (e) => join(e.parentPath, e.name).slice(earth.length + 1).split('\\').join('/');

// only the manifest and the tiles belong here. anything else (a finder .DS_Store, an editor's
// backup, a link) is something git ignores or should not carry, and pinning it would make the
// committed list fail on every other checkout, so it is refused rather than written down
const strays = entries.filter((e) => !e.isFile() || !/^(manifest\.json|[ct]\/\d+\/\d+\/\d+\.webp)$/.test(name(e)));
if (strays.length) {
  for (const e of strays) console.error(`public/earth/${name(e)}: not a tile or the manifest${e.isFile() ? '' : ' (not a regular file)'}. delete it, then run this again`);
  process.exit(1);
}

const files = entries.map(name).sort();
const sum = (f) => createHash('sha256').update(readFileSync(join(earth, f))).digest('hex');
// the set's own name, from its tiles: the folder they go out in (lib/earth-under-assets.mjs), so a
// browser that kept yesterday's tiles never lays one into today's set
const manifestFile = join(earth, 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
const rev = createHash('sha256').update(files.filter((f) => f !== 'manifest.json').map((f) => sum(f) + f).join('\n')).digest('hex').slice(0, 8);
const text = JSON.stringify({ version: manifest.version, rev, ...manifest, rev }, null, 2) + '\n';
writeFileSync(manifestFile, text);
// and into the globe's own code, so it knows its tiles without asking the server first
writeFileSync(join(here, '../src/lib/earth.gen.json'), text);
const lines = files.map((f) => `${sum(f)}  ${f}`);
writeFileSync(join(here, 'earth-tiles.sha256'), lines.join('\n') + '\n');
console.log(`${files.length} files pinned in scripts/earth-tiles.sha256`);
