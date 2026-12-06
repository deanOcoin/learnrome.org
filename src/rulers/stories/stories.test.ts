import { describe, expect, it } from 'vitest';
import { EVENTS } from '../../data/events';
import { MOVED } from '../../data/events/moved';
import { FX_KINDS } from '../../stage/fx/kinds';
import { KIT } from '../../stage/kit';
import { STYLES } from '../../stage/styles';
import { checkStory } from '../../stage/timeline/check';
import { layoutStory } from '../../stage/timeline/layout';
import { ROSTER } from '../roster';
import type { RulerStory } from './types';

/**
 * every written story, checked as the stage will play it and as a reader will read it. a story
 * that fails here never reaches the player.
 */
const MODULES = import.meta.glob<{ default: RulerStory }>('./*/index.ts', { eager: true });

const EVENT_IDS = new Set(EVENTS.map((e) => e.id));
const knownEvent = (id: string) => EVENT_IDS.has(id) || Object.prototype.hasOwnProperty.call(MOVED, id);

// VOICE.md's tells, as the roster's test and scripts/prose-audit.mjs count them
const BANNED = [
  'pivotal',
  'crucial',
  'seismic',
  'watershed',
  'profound',
  'testament',
  'tapestry',
  'delve',
  'underscore',
  'realm',
  'poised',
  'forever changed',
  'would go on to',
  'the stage was set',
  'little did',
  'notably',
  'indeed',
  'ultimately',
];

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

function texts(rs: RulerStory): { where: string; text: string }[] {
  const out: { where: string; text: string }[] = [];
  for (const scene of rs.story.scenes) {
    if (scene.chapter) out.push({ where: `${scene.id} chapter`, text: scene.chapter });
    for (const c of scene.captions) out.push({ where: `${scene.id} at ${c.at}`, text: c.text });
    if (scene.kind === 'card') {
      const k = scene.card;
      for (const t of [k.title, ...(k.lines ?? []), k.figure?.label, k.figure?.note]) if (t) out.push({ where: `${scene.id} card`, text: t });
    }
  }
  rs.qa.forEach((x, i) => {
    out.push({ where: `question ${i + 1}`, text: x.q });
    out.push({ where: `answer ${i + 1}`, text: x.a });
  });
  return out;
}

describe('the rulers’ stories', () => {
  const stories = Object.entries(MODULES).map(([path, m]) => ({ id: path.slice(2, -'/index.ts'.length), rs: m.default }));

  it('are all for featured rulers, under their own id', () => {
    for (const { id, rs } of stories) {
      const ruler = ROSTER.find((r) => r.id === id);
      expect(ruler, `${id} is not in the roster`).toBeTruthy();
      expect(ruler?.tier, `${id} is not featured`).toBe('featured');
      expect(rs.story.id, `${id}'s story calls itself ${rs.story.id}`).toBe(id);
    }
  });

  for (const { id, rs } of stories) {
    describe(id, () => {
      it('plays exactly as written (checkStory)', () => {
        expect(checkStory(rs.story, { kit: KIT, styles: Object.keys(STYLES), fx: FX_KINDS })).toEqual([]);
      });

      it('runs about as long as the roster says', () => {
        const minutes = ROSTER.find((r) => r.id === id)?.story?.minutes ?? 0;
        const length = layoutStory(rs.story).length / 60;
        expect(length, `${id} runs ${length.toFixed(1)} min against ${minutes}`).toBeGreaterThanOrEqual(minutes * 0.75);
        expect(length, `${id} runs ${length.toFixed(1)} min against ${minutes}`).toBeLessThanOrEqual(minutes * 1.25);
      });

      it('says what every scene rests on', () => {
        for (const s of rs.story.scenes) expect(s.sources.length, `${s.id} has no sources`).toBeGreaterThan(0);
        expect(rs.story.sources.length).toBeGreaterThan(0);
      });

      it('asks five to seven questions and answers each in 40 to 140 words', () => {
        expect(rs.qa.length).toBeGreaterThanOrEqual(5);
        expect(rs.qa.length).toBeLessThanOrEqual(7);
        for (const x of rs.qa) {
          expect(x.q.trim().endsWith('?'), x.q).toBe(true);
          expect(words(x.a), x.q).toBeGreaterThanOrEqual(40);
          expect(words(x.a), x.q).toBeLessThanOrEqual(140);
          for (const e of x.events ?? []) expect(knownEvent(e), `${x.q}: no event ${e}`).toBe(true);
        }
      });

      it('writes plainly: no em dash, none of the tells, no markup', () => {
        for (const { where, text } of texts(rs)) {
          expect(text.includes('—'), `${where}: an em dash`).toBe(false);
          expect(/<[a-z/]/i.test(text), `${where}: markup`).toBe(false);
          const low = text.toLowerCase();
          for (const b of BANNED) expect(new RegExp(`\\b${b}\\b`).test(low), `${where}: "${b}"`).toBe(false);
        }
      });
    });
  }
});
