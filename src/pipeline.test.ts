// the release pipeline's own rules, which nothing else reads: what the workflows may do, where
// the lockfile says the code comes from, and which node builds it. each line here is a fix from
// an audit that one edit to a workflow would quietly undo

import { describe, expect, it } from 'vitest';
import lockfile from '../package-lock.json';
import pkg from '../package.json';
import nvmrc from '../.nvmrc?raw';

// exhaustive, or vite skips a folder whose name starts with a dot
const found = import.meta.glob<string>(['/.github/workflows/*.{yml,yaml}', '/.github/*.{yml,yaml}'], {
  query: '?raw',
  import: 'default',
  eager: true,
  exhaustive: true,
});
// vite gives these keys without the leading slash; take either
const files: Record<string, string> = Object.fromEntries(Object.entries(found).map(([k, v]) => [k.replace(/^\/?/, '/'), v]));
const workflows = Object.entries(files)
  .filter(([path]) => path.startsWith('/.github/workflows/'))
  .map(([path, text]) => ({ name: path.replace(/^.*\//, ''), text }));
const byName = Object.fromEntries(workflows.map((w) => [w.name, w.text]));
const ci = byName['ci.yml'] ?? '';
const release = byName['release.yml'] ?? '';

/** a job's text: from its name under jobs: to the next job at the same depth */
const job = (text: string, name: string) => {
  const at = text.indexOf(`\n  ${name}:\n`, text.indexOf('\njobs:\n'));
  if (at < 0) return '';
  const rest = text.slice(at + 1);
  const next = rest.slice(1).search(/\n {2}[\w-]+:\n/);
  return next < 0 ? rest : rest.slice(0, next + 1);
};
/** the top-level permissions block, without its key */
const topPermissions = (text: string) => /^permissions:[ \t]*(.*(?:\n[ \t]+.*)*)/m.exec(text)?.[1].trim();
const jobs = (text: string) => [...text.slice(text.indexOf('\njobs:\n')).matchAll(/^ {2}([\w-]+):\n/gm)].map((m) => m[1]);
/** a job's own permissions, scope to access; one line of text when they are not a block */
const jobPermissions = (jobText: string): Record<string, string> | string | undefined => {
  const m = /^ {4}permissions:[ \t]*(.*)\n((?: {6,}.*\n?)*)/m.exec(jobText);
  if (!m) return undefined;
  if (m[1].trim()) return m[1].trim();
  return Object.fromEntries(m[2].split('\n').filter((l) => l.trim()).map((l) => l.trim().split(/:\s*/, 2)));
};
// any scope given write, in block or flow style, quoted or not, or write-all
const grantsWrite = /:\s*['"]?write\b|write-all/;
/** without the lines that are only a comment, which may name what the code must not do */
const uncommented = (text: string) => text.replace(/^\s*#.*\n/gm, '');

describe('the workflows', () => {
  it('are the two this file knows', () => {
    expect(workflows.map((w) => w.name).sort()).toEqual(['ci.yml', 'release.yml']);
  });

  it('pin every action to a full commit, with its version beside it', () => {
    for (const w of workflows) {
      const uses = [...w.text.matchAll(/^\s*(?:-\s+)?uses:\s*(.+)$/gm)].map((m) => m[1].trim());
      expect(uses.length, w.name).toBeGreaterThan(0);
      for (const u of uses) expect(u, w.name).toMatch(/^[\w-]+\/[\w.-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/);
    }
    // download-artifact before v7 writes an entry named a/../../x outside the folder it extracts
    // into, in the one job that holds the write token
    const download = /actions\/download-artifact@[0-9a-f]{40} # v(\d+)\./.exec(release);
    expect(Number(download?.[1]), 'download-artifact must be v7 or later').toBeGreaterThanOrEqual(7);
  });

  it('start with no write access, and only the publish job is given any', () => {
    expect(topPermissions(ci)).toBe('contents: read');
    expect(topPermissions(release)).toBe('{}');
    for (const w of workflows) expect(w.text, w.name).not.toMatch(/write-all|read-all|id-token:|pull-requests: write|packages: write|actions: write|attestations: write/);
    expect(uncommented(ci)).not.toMatch(grantsWrite);
    // every job but publish grants no write of any scope, wherever the line sits in its block
    for (const j of jobs(release)) {
      expect(jobPermissions(job(release, j)), `${j} declares its own permissions`).toBeTypeOf('object');
      if (j !== 'publish') expect(uncommented(job(release, j)), j).not.toMatch(grantsWrite);
    }
    // and publish gets exactly what creating a release needs
    expect(jobPermissions(job(release, 'publish'))).toEqual({ contents: 'write' });
    // the job that may write runs nothing from the repository: no checkout, no npm, no node
    const publish = job(release, 'publish');
    expect(publish).toContain('gh release create');
    expect(publish).not.toMatch(/actions\/checkout|\bnpm\b|\bnpx\b|\bnode\b/);
  });

  it("never run a stranger's code with the repository's token", () => {
    for (const w of workflows) {
      expect(w.text, w.name).not.toMatch(/pull_request_target|workflow_run|issue_comment/);
      const checkouts = [...w.text.matchAll(/actions\/checkout@[^\n]*\n((?: {8,}.*\n)*)/g)];
      expect(checkouts.length, w.name).toBeGreaterThan(0);
      for (const m of checkouts) expect(m[1], w.name).toMatch(/persist-credentials: false/);
      // nothing an outsider chooses (a branch name, a title) is pasted into a shell line
      expect(w.text, w.name).not.toMatch(/\$\{\{\s*github\.(event\.|head_ref)/);
      for (const m of w.text.matchAll(/run: \|\n((?: {10,}.*\n?)*)/g)) expect(m[1], w.name).not.toMatch(/\$\{\{/);
      for (const m of w.text.matchAll(/^\s*(?:-\s+)?run:[ \t]*([^|\s].*)$/gm)) expect(m[1], w.name).not.toMatch(/\$\{\{/);
    }
  });

  it('type-check with the npm script, never npx tsc', () => {
    // npx with typescript missing fetches the unrelated registry package called tsc and runs it
    for (const w of workflows) expect(uncommented(w.text), w.name).not.toMatch(/\bnpx\s+(?:-\S+\s+)*tsc\b/);
    expect(ci).toMatch(/run: npm run typecheck\n/);
    expect((pkg as { scripts: Record<string, string> }).scripts.typecheck).toBe('tsc -b');
  });

  it('build with the node .nvmrc names, from the lockfile', () => {
    expect(nvmrc).toMatch(/^\d+\n?$/);
    const engines = (pkg as { engines?: { node?: string } }).engines?.node;
    expect(engines).toBe(`>=${nvmrc.trim()}`);
    for (const w of workflows) {
      for (const m of w.text.matchAll(/actions\/setup-node@[^\n]*\n((?: {8,}.*\n)*)/g)) {
        expect(m[1], w.name).toMatch(/node-version-file: \.nvmrc/);
        expect(m[1], w.name).not.toMatch(/node-version:/);
      }
      expect(w.text, w.name).not.toMatch(/npm (?:install|i|update)\b/);
    }
    // a release is built only when the lockfile changed, so a cache could never be hit
    expect(release).not.toMatch(/\bcache:/);
  });

  it('check the build, and that the generated files match their sources', () => {
    expect((pkg as { scripts: Record<string, string> }).scripts.build).toMatch(/&& node scripts\/check-dist\.mjs$/);
    const step = ci.slice(ci.indexOf('run: npm run build\n'));
    for (const s of ['npm run build:corpus', 'npm run build:world', 'npm run build:regions', 'git diff --exit-code']) expect(step, s).toContain(s);
  });

  it('publish exactly the files the build made, under a tag that is new', () => {
    const build = job(release, 'build');
    // a tag left behind by a deleted release stops the build rather than taking a new zip
    expect(build).toMatch(/gh api "repos\/\$GITHUB_REPOSITORY\/git\/ref\/tags\/\$v"/);
    expect(build).toMatch(/learnrome-\$\{TAG#v\}-files\.sha256/);
    const publish = job(release, 'publish');
    expect(publish).toMatch(/\[\[ "\$TAG" =~ \^v\[0-9\]\+/);
    expect(publish).toMatch(/\[ "\$have" = "\$want" \]/);
    expect(publish).toMatch(/digest-mismatch: error/);
    const create = /gh release create[^\n]*/.exec(publish)?.[0] ?? '';
    // assets named one by one, after --, never a glob the artifact could add to
    expect(create).toMatch(/ -- "\.\/\$zip" \.\/SHA256SUMS\.txt "\.\/\$files"$/);
    expect(create).not.toMatch(/\*/);
  });
});

describe('dependabot', () => {
  it('proposes newer pins for the actions', () => {
    const text = files['/.github/dependabot.yml'];
    expect(text, '.github/dependabot.yml').toBeTruthy();
    expect(text).toMatch(/package-ecosystem: "github-actions"/);
    expect(text).toMatch(/interval: "weekly"/);
  });
});

describe('package-lock.json', () => {
  const packages = (lockfile as unknown as { packages: Record<string, { resolved?: string; integrity?: string; hasInstallScript?: boolean; link?: boolean; inBundle?: boolean }> }).packages;

  it('takes every package from the npm registry, with a hash', () => {
    for (const [path, p] of Object.entries(packages)) {
      // a package carried inside another's tarball has no address of its own
      if (!path || p.inBundle) continue;
      expect(p.link, path).toBeUndefined();
      expect(p.resolved, path).toMatch(/^https:\/\/registry\.npmjs\.org\//);
      expect(p.integrity, path).toMatch(/^sha512-/);
    }
  });

  it('lets only these packages run a script on install', () => {
    const scripted = Object.entries(packages)
      .filter(([, p]) => p.hasInstallScript)
      .map(([path]) => path.replace(/^.*node_modules\//, ''))
      .sort();
    expect(scripted).toEqual(['esbuild', 'fsevents']);
  });
});
