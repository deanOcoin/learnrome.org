// the dev server answers any file under the project by its path, so vite.config.ts refuses the
// private notes a checkout keeps beside the code. this asks vite itself, with the real config,
// whether it would serve each path. the files need not exist: the check is on the path alone

import { describe, expect, it } from 'vitest';
import { isFileLoadingAllowed, resolveConfig } from 'vite';

const urlName = 'node:url';
const { fileURLToPath } = (await import(/* @vite-ignore */ urlName)) as { fileURLToPath(url: URL): string };
const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');

describe('the dev server', () => {
  it('refuses the private notes and keeps serving the app', { timeout: 60_000 }, async () => {
    const config = await resolveConfig({ root, configFile: `${root}/vite.config.ts`, logLevel: 'silent' }, 'serve');
    const refused = [
      'CLAUDE.md',
      'OPERATIONS.md',
      'README.md',
      'deploy/publish.sh',
      'deploy/target.env',
      'failover/index.html',
      '.claude/launch.json',
      '.claude/handoff/notes.md',
      '.cache/wt-x/deploy/publish.sh',
      '.wrangler/state.json',
      'learnrome.org.pem',
      '.env',
    ];
    const served = ['index.html', 'src/main.tsx', 'src/index.css', 'docs/DEPLOYMENT.md', 'public/favicon.svg', 'node_modules/react/index.js'];
    const allowed = (p: string) => isFileLoadingAllowed(config, `${root}/${p}`);
    expect(refused.filter(allowed), 'served though private').toEqual([]);
    expect(served.filter((p) => !allowed(p)), 'refused though the app needs it').toEqual([]);
  });
});
