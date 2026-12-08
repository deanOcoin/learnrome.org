import { describe, expect, it } from 'vitest';
import type { RulerStory } from '../stories/types';
import { shortWho } from './model';

/**
 * every attributed quote in every story, with the short form its caption shows while the story
 * plays (model.ts, shortWho). the rule is one rule for all of them: nothing here is special-cased,
 * and a short form that reads wrong is put right in the story's own `who`.
 *
 * QUOTES_OUT=<path> npx vitest run src/rulers/player/quotes.test.ts writes the list for a reader
 * (the app's types know nothing of node, so its modules are named in variables)
 */
const MODULES = import.meta.glob<{ default: RulerStory }>('../stories/*/index.ts', { eager: true });

interface Row {
  story: string;
  scene: string;
  text: string;
  who: string;
  short: string;
}

const ROWS: Row[] = [];
for (const [path, m] of Object.entries(MODULES).sort(([a], [b]) => a.localeCompare(b))) {
  const story = path.split('/').slice(-2)[0];
  for (const scene of m.default.story.scenes) {
    for (const c of scene.captions) if (c.kind === 'quote' && c.who) ROWS.push({ story, scene: scene.id, text: c.text, who: c.who, short: shortWho(c.who) });
  }
}

describe('a quote’s speaker, as its caption says it while the story plays', () => {
  it('finds the stories’ attributed quotes', () => {
    expect(ROWS.length).toBeGreaterThan(50);
  });

  it('is never empty, never longer than the attribution, and carries no comma or bracket of its own', () => {
    for (const r of ROWS) {
      const at = `${r.story}/${r.scene}`;
      expect(r.short.length, at).toBeGreaterThan(0);
      expect(r.short.length, at).toBeLessThanOrEqual(r.who.trim().length);
      // an attribution that opens on a bracket is said whole (there is no speaker before it)
      if (!/^[([]/.test(r.who.trim())) expect(r.short, at).not.toMatch(/[,([]/);
    }
  });

  it('writes the list when asked', async () => {
    const out = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.QUOTES_OUT;
    if (!out) return;
    const fs = 'node:fs';
    const { writeFileSync } = (await import(/* @vite-ignore */ fs)) as { writeFileSync: (p: string, s: string) => void };
    const lines = [
      '# Every attributed quote, and what its caption shows while the story plays',
      '',
      `${ROWS.length} quotes. Playing: the short form. Paused, and in the story’s text: the whole attribution.`,
      '',
      '| Story | Scene | Quote | Whole attribution | While playing |',
      '|---|---|---|---|---|',
      ...ROWS.map((r) => `| ${r.story} | ${r.scene} | ${r.text.replace(/\|/g, '/')} | ${r.who.replace(/\|/g, '/')} | ${r.short.replace(/\|/g, '/')} |`),
      '',
    ];
    writeFileSync(out, lines.join('\n'));
  });
});
