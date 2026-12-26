import { describe, expect, it } from 'vitest';
import { EVENTS } from '../../data/events';
import { MOVED } from '../../data/events/moved';
import { snapToEvent } from '../../lib/dateParser';
import { ROMAN_STATUSES } from '../../lib/journey';
import { buildControlTimeline } from '../../lib/resolveControl';
import dioceses from '../../stage/kit/extra/diocletian.ts?raw';
import { FX_KINDS } from '../../stage/fx/kinds';
import { artFiles, artsFor, artsIn, filesFor, LENT, SHARED, storyOfFile } from '../../stage/kit';
import type { KitArt } from '../../stage/kit/types';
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

const STAGE = { styles: Object.keys(STYLES), fx: FX_KINDS };

/** a kit that notes which drawings were asked of it */
class Asked extends Map<string, KitArt> {
  readonly asked = new Set<string>();
  override get(id: string): KitArt | undefined {
    this.asked.add(id);
    return super.get(id);
  }
  override has(id: string): boolean {
    this.asked.add(id);
    return super.has(id);
  }
}

/**
 * the kit as the app holds it when this story alone has been opened: the shared drawings and the
 * files fetched with the story (its own, and the ones src/stage/kit names it a borrower of). never
 * the whole kit: a drawing from any other story's file is "not in the kit" here, as it would be the
 * stand-in post on the stage
 */
async function kitOf(story: string): Promise<Asked> {
  return new Asked([...SHARED, ...(await artsFor(story))].map((a) => [a.id, a]));
}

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

  it('have a story for every file of drawings, so each is fetched by someone', () => {
    const ids = new Set(stories.map((s) => s.id));
    for (const f of artFiles()) expect(ids.has(storyOfFile(f)), `src/stage/kit/extra/${f}.ts is no story's: name it <story id>.ts or <story id>-<n>.ts`).toBe(true);
    for (const [file, borrowers] of Object.entries(LENT)) {
      expect(artFiles().includes(file), `LENT names ${file}, which is no file`).toBe(true);
      for (const b of borrowers) {
        expect(ids.has(b), `LENT lends ${file} to ${b}, which is no story`).toBe(true);
        expect(storyOfFile(file), `${b} need not borrow its own ${file}`).not.toBe(b);
      }
    }
  });

  it('never draw two things under one id, the shared kit and every story together', async () => {
    const seen = new Set<string>();
    for (const a of [...SHARED, ...(await artsIn(artFiles()))]) {
      expect(seen.has(a.id), `two drawings called ${a.id}`).toBe(false);
      seen.add(a.id);
    }
  });

  for (const { id, rs } of stories) {
    describe(id, () => {
      it('plays exactly as written (checkStory), with the shared kit and its own drawings alone', async () => {
        const kit = await kitOf(id);
        expect(checkStory(rs.story, { kit, ...STAGE })).toEqual([]);
        // a borrowed file is fetched whole: one this story draws nothing from is a download for nothing
        for (const f of filesFor(id)) {
          if (storyOfFile(f) === id) continue;
          const theirs = await artsIn([f]);
          expect(theirs.some((a) => kit.asked.has(a.id)), `${id} is named a borrower of ${f} and draws nothing from it`).toBe(true);
        }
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

      it('leaves each caption on its own line of time', () => {
        for (const s of rs.story.scenes) {
          let until = 0;
          for (const c of s.captions) {
            if (c.kind === 'title') continue;
            expect(c.at, s.id).toBeGreaterThanOrEqual(until - 1e-6);
            until = c.at + c.dur;
          }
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

// a story that lights the empire, a half of it or its dioceses names the provinces by hand. a region
// added to the map later was missing from every such list: Commagene stood gold in Palmyra's lands
describe('the lands a story lights by name', () => {
  // (a client kingdom, Armenia or Corduene, was no province)
  const held = (year: number) => {
    const state = buildControlTimeline(EVENTS).stateAt(snapToEvent(EVENTS, year).index);
    return Object.entries(state).filter(([, s]) => ROMAN_STATUSES.has(s) && s !== 'client').map(([id]) => id);
  };
  const lit = (story: string, scene: string) => {
    const s = MODULES[`./${story}/index.ts`].default.story.scenes.find((x) => x.id === scene) as unknown as { globe?: { lit?: LitLand[] }; lit?: LitLand[] };
    return new Set((s.lit ?? s.globe?.lit ?? []).map((l) => l.target.region));
  };
  type LitLand = { target: { region?: string } };

  it('leaves out no province of the edict of 212', () => {
    const all = lit('caracalla', 'citizens');
    expect(held(212).filter((id) => !all.has(id))).toEqual([]);
  });

  it('shares out every land Rome held in 395 between the two sons', () => {
    const all = lit('theodosius-i', 'sons');
    expect(held(395).filter((id) => !all.has(id))).toEqual([]);
  });

  it('puts every land of 300 in a diocese', () => {
    const named = new Set([...dioceses.slice(dioceses.indexOf('const DIOCESE'), dioceses.indexOf('const HATCH')).matchAll(/^ {2}'?([a-z-]+)'?: '/gm)].map((m) => m[1]));
    expect(held(300).filter((id) => !named.has(id))).toEqual([]);
  });

  it('lights Commagene wherever it lights the land round it', () => {
    let seen = 0;
    for (const [path, m] of Object.entries(MODULES)) {
      for (const s of m.default.story.scenes as unknown as { id: string; globe?: { lit?: LitLand[] }; lit?: LitLand[] }[]) {
        const all = new Set((s.lit ?? s.globe?.lit ?? []).map((l) => l.target.region));
        if (!all.has('syria') || !all.has('osroene') || !all.has('cilicia')) continue;
        seen++;
        expect(all.has('commagene'), `${path} ${s.id}`).toBe(true);
      }
    }
    expect(seen).toBeGreaterThanOrEqual(4);
  });

  it('lights north-west Spain wherever it lights the Meseta', () => {
    let seen = 0;
    for (const [path, m] of Object.entries(MODULES)) {
      for (const s of m.default.story.scenes as unknown as { id: string; globe?: { lit?: LitLand[] }; lit?: LitLand[] }[]) {
        const all = new Set((s.lit ?? s.globe?.lit ?? []).map((l) => l.target.region));
        if (!all.has('hispania-interior')) continue;
        seen++;
        expect(all.has('asturia-gallaecia'), `${path} ${s.id}`).toBe(true);
      }
    }
    expect(seen).toBeGreaterThanOrEqual(5);
  });
});
