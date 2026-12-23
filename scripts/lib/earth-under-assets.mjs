// the globe's tiles are kept as plain files in public/earth, and go out under /assets/ in a folder
// named for the set (scripts/earth-sums.mjs): whatever a host does for hashed files, a year in every
// cache on the way, it does for them too, and a page still open on the last release keeps finding
// its own. the dev server answers the same addresses from public/. a vite plugin (vite.config.ts)

import { cpSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function earthUnderAssets() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
  const { rev, ...earth } = JSON.parse(readFileSync(join(root, 'src/lib/earth.gen.json'), 'utf8'));
  const home = `assets/earth-${rev}`;
  let out = '';
  let building = false;
  return {
    name: 'earth-under-assets',
    configResolved(c) {
      out = resolve(c.root, c.build.outDir);
      building = c.command === 'build';
    },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url?.startsWith(`/${home}/`)) req.url = req.url.replace(`/${home}/`, '/earth/');
        next();
      });
    },
    closeBundle() {
      // a dev server closing calls this too, with an older build perhaps still in the folder. it looks
      // for a level the copies below leave out: called twice, they would be taken for the whole set
      if (!building || !existsSync(join(out, 'earth/c/3'))) return;
      rmSync(join(out, home), { recursive: true, force: true });
      renameSync(join(out, 'earth'), join(out, home));
      // the globe has its own copy of it, and nobody else asks
      rmSync(join(out, home, 'manifest.json'));
      // for this release only: a browser that opens with its last tabs, or goes Back to the site, starts
      // 3.2.0 again from its own copy of the page, and 3.2.0 asks for the tiles and the stars where they
      // used to be. with nothing there it had no globe at all, so the coarsest tiles stand in until the
      // page is reloaded. it goes in the version after 3.3, with its half of scripts/check-dist.mjs
      for (const level of ['c/0', 'c/1', 'c/2', 't/0', 't/1', 't/2']) cpSync(join(out, home, level), join(out, 'earth', level), { recursive: true });
      const coarse = { global: 2, boxes: [] };
      writeFileSync(join(out, 'earth/manifest.json'), JSON.stringify({ ...earth, color: coarse, terrain: coarse }));
      cpSync(join(root, 'src/globe/stars.bin'), join(out, 'sky/stars.bin'));
    },
  };
}
