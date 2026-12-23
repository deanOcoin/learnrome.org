// the globe's tiles are kept as plain files in public/earth, and go out under /assets/ in a folder
// named for the set (scripts/earth-sums.mjs): whatever a host does for hashed files, a year in every
// cache on the way, it does for them too, and a page still open on the last release keeps finding
// its own. the dev server answers the same addresses from public/. a vite plugin (vite.config.ts)

import { existsSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function earthUnderAssets() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
  const { rev } = JSON.parse(readFileSync(join(root, 'src/lib/earth.gen.json'), 'utf8'));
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
      // a dev server closing calls this too, with an older build perhaps still in the folder
      if (!building || !existsSync(join(out, 'earth'))) return;
      rmSync(join(out, home), { recursive: true, force: true });
      renameSync(join(out, 'earth'), join(out, home));
      // the globe has its own copy of it, and nobody else asks
      rmSync(join(out, home, 'manifest.json'));
    },
  };
}
