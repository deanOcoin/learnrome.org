// the numbers here are read off the corpus as it stands (node scripts/world-digest.mjs and the
// control deltas), not guessed: if an era module's control changes, these move with it

import { describe, expect, it } from 'vitest';
import { EVENTS, eventIndexById } from '../data/events';
import { buildControlTimeline, type ControlTimeline } from './resolveControl';
import { HELD_STATUSES, ROMAN_STATUSES, diffBetween, eraFacts, isRoman, lastChangeBefore, turningPointsAhead } from './journey';
import type { ControlStatus, RegionId, RomeEvent } from '../types';

const timeline = buildControlTimeline(EVENTS);
// the naive rule for an era's start, which the epilogue's interleaving breaks
const opensEra = (events: readonly RomeEvent[], i: number) => i >= 0 && i < events.length && events[i - 1]?.era !== events[i].era;
const at = (id: string) => {
  const i = eventIndexById(id);
  if (i < 0) throw new Error(`no event ${id}`);
  return i;
};
const regions = (cs: { region: string }[]) => cs.map((c) => c.region);

describe('diffBetween', () => {
  it('counts what came under Rome between Cannae and Teutoburg', () => {
    const d = diffBetween(timeline, at('cannae-216bce'), at('teutoburg-9ce'));
    expect(d.cameUnder).toHaveLength(41);
    expect(d.left).toHaveLength(0);
    // Germania was Rome's for a while in between, and is the Germans' again by 9 CE
    expect(regions(d.cameAndWent)).toEqual(['germania-magna']);
    expect(d.wonBack).toHaveLength(0);
    // Britain and the Parthian lands come into the story; none of them is Rome's
    expect(d.elsewhere).toHaveLength(4);
    expect(d.elsewhere.every((c) => c.from === 'unshown')).toBe(true);
    // the south of Italy, contested at Cannae, is core again by 9 CE
    expect(regions(d.within)).toEqual(['etruria', 'campania', 'apulia', 'lucania-bruttium', 'magna-graecia']);
    expect(d.within.every((c) => c.from === 'contested' && c.to === 'core')).toBe(true);
    expect(regions(d.cameUnder)).toContain('aegyptus');
    expect(regions(d.cameUnder)).toContain('gallia-belgica');
  });

  it('reads the same journey backwards with the sides swapped', () => {
    const d = diffBetween(timeline, at('teutoburg-9ce'), at('cannae-216bce'));
    expect(d.cameUnder).toHaveLength(0);
    expect(d.left).toHaveLength(41);
    expect(regions(d.cameAndWent)).toEqual(['germania-magna']);
    expect(d.elsewhere).toHaveLength(4);
    expect(d.within).toHaveLength(5);
  });

  it('sees the West go between Diocletian and Odoacer, and the one province gained', () => {
    const d = diffBetween(timeline, at('diocletian-284ce'), at('odoacer-476ce'));
    expect(d.left).toHaveLength(32);
    expect(d.cameUnder.map((c) => `${c.region}:${c.from}>${c.to}`)).toEqual(['osroene:rival-parthia>provincial']);
    // Galerius took it in 298 and Jovian gave it back in 363
    expect(regions(d.cameAndWent)).toEqual(['mesopotamia']);
    expect(d.elsewhere).toHaveLength(0);
    expect(d.within).toHaveLength(0);
  });

  it("doesn't let the two ends hide a round trip", () => {
    // from Cannae to Justinian's last years the ends alone would say nothing was lost
    const d = diffBetween(timeline, at('cannae-216bce'), at('why-west-fell-565ce'));
    expect(d.cameUnder).toHaveLength(28);
    expect(d.left).toHaveLength(0);
    expect(d.cameAndWent).toHaveLength(23);
    expect(regions(d.cameAndWent)).toContain('britannia-south');
    // Italy and the islands, lost in the fifth century and taken back under Justinian
    expect(regions(d.wonBack)).toEqual(['latium', 'etruria', 'umbria', 'samnium', 'campania', 'apulia', 'lucania-bruttium', 'picenum', 'magna-graecia', 'sicilia', 'sardinia-corsica']);
    expect(d.elsewhere).toHaveLength(2);
  });

  it('finds nothing where nothing moved', () => {
    const d = diffBetween(timeline, at('aurelian-270ce'), at('diocletian-284ce'));
    expect(d.cameUnder.length + d.left.length + d.cameAndWent.length + d.wonBack.length + d.elsewhere.length + d.within.length).toBe(0);
  });

  it('between neighbours, sorts exactly the changes the event itself made', () => {
    for (let i = 1; i < EVENTS.length; i++) {
      const d = diffBetween(timeline, i - 1, i);
      // nothing lies between neighbours, so there is no round trip to find
      expect(d.cameAndWent.length + d.wonBack.length).toBe(0);
      const all = [...d.cameUnder, ...d.left, ...d.elsewhere, ...d.within];
      expect(all.length).toBe(timeline.diffAt(i).length);
      for (const c of d.cameUnder) expect(isRoman(c.to) && !isRoman(c.from)).toBe(true);
      for (const c of d.left) expect(isRoman(c.from) && !isRoman(c.to)).toBe(true);
    }
  });
});

describe('lastChangeBefore', () => {
  it('points the death of Augustus back to Teutoburg', () => {
    const last = lastChangeBefore(timeline, EVENTS, at('augustus-dies-14ce'));
    expect(last?.index).toBe(at('teutoburg-9ce'));
    expect(last?.changes).toEqual([{ region: 'germania-magna', from: 'transient', to: 'rival-germanic' }]);
  });

  it('points the first settlement back to Egypt', () => {
    const last = lastChangeBefore(timeline, EVENTS, at('first-settlement-27bce'));
    expect(last?.index).toBe(at('egypt-annexed-30bce'));
    expect(last?.changes.map((c) => `${c.region}:${c.to}`)).toEqual(['aegyptus:provincial']);
  });

  it('prefers a change that touches Rome over a nearer one among rivals', () => {
    // 237 BCE only brings Spain into the story as Carthage's; 238 BCE takes Sardinia for Rome
    const last = lastChangeBefore(timeline, EVENTS, at('hannibal-alps-218bce'));
    expect(last?.index).toBe(at('sardinia-seizure-238bce'));
  });

  it('keeps only the changes that touch Rome, wherever there are any', () => {
    for (let i = 1; i < EVENTS.length; i++) {
      const last = lastChangeBefore(timeline, EVENTS, i);
      if (!last) continue;
      expect(last.index).toBeLessThan(i);
      expect(last.changes.length).toBeGreaterThan(0);
      expect(last.changes.every((c) => isRoman(c.from) || isRoman(c.to))).toBe(true);
    }
  });

  it('has nothing to point to before the first change', () => {
    expect(lastChangeBefore(timeline, EVENTS, 0)).toBeNull();
  });
});

describe('eraFacts', () => {
  it('counts what Rome holds as each era opens and closes', () => {
    const counts = (id: Parameters<typeof eraFacts>[2]) => {
      const f = eraFacts(timeline, EVENTS, id)!;
      return [f.count, f.heldAtStart, f.heldAtEnd];
    };
    expect(counts('regal')).toEqual([9, 0, 1]);
    expect(counts('middle-republic')).toEqual([25, 9, 24]);
    expect(counts('late-republic')).toEqual([46, 25, 42]);
    expect(counts('principate')).toEqual([48, 42, 58]);
    expect(counts('collapse')).toEqual([19, 56, 23]);
    expect(counts('epilogue')).toEqual([3, 24, 39]);
  });

  it("holds what a path's recap holds: not contested ground", () => {
    // 264 BCE: Rome holds nine regions, and Sicily is fought over. a journey counts Sicily as
    // Rome's (it came under Rome), but the band leaves it out, as path II's recap does at that stop
    const i = at('first-punic-264bce');
    const state = Object.values(timeline.stateAt(i));
    expect(state.filter(isRoman)).toHaveLength(10);
    expect(timeline.stateAt(i).sicilia).toBe('contested');
    expect(eraFacts(timeline, EVENTS, 'middle-republic')!.heldAtStart).toBe(9);
    expect([...HELD_STATUSES].every((s) => ROMAN_STATUSES.has(s))).toBe(true);
    expect(HELD_STATUSES.has('contested') || HELD_STATUSES.has('breakaway')).toBe(false);
  });

  it('dates the closing count by the last event, not the era', () => {
    // the epilogue is said to run to 1453, but its last event is Justinian's, in 565
    expect(eraFacts(timeline, EVENTS, 'epilogue')!.endYear).toBe(565);
    expect(eraFacts(timeline, EVENTS, 'principate')!.endYear).toBe(180);
    // Aurelian's reunion runs 270 to 275, and the count is the one after it
    expect(eraFacts(timeline, EVENTS, 'crisis')!.endYear).toBe(275);
    // the western collapse is said to end in 476; its last event is Nepos's death in 480
    expect(eraFacts(timeline, EVENTS, 'collapse')!.endYear).toBe(480);
  });

  it('reads its counts off the timeline it is given', () => {
    expect(eraFacts(timeline, EVENTS, 'principate')!.heldAtStart).toBe(42);
    // the same corpus told on a map where Rome holds nothing
    const bare: ControlTimeline = {
      stateAt: () => ({}) as Record<RegionId, ControlStatus>,
      diffAt: () => [],
      lastChangedAt: () => ({}),
      historyOf: () => [],
    };
    expect(eraFacts(bare, EVENTS, 'principate')!.heldAtStart).toBe(0);
    expect(lastChangeBefore(bare, EVENTS, at('augustus-dies-14ce'))).toBeNull();
  });

  it("names an era's own first event, not a return to it", () => {
    // the epilogue's first entry (476) sits between two of the western collapse's
    const collapse = eraFacts(timeline, EVENTS, 'collapse')!;
    expect(EVENTS[collapse.first].id).toBe('stilicho-395ce');
    expect(opensEra(EVENTS, at('nepos-480ce'))).toBe(true);
    expect(collapse.first).not.toBe(at('nepos-480ce'));
    expect(EVENTS[eraFacts(timeline, EVENTS, 'principate')!.first].id).toBe('egypt-annexed-30bce');
  });

  it('spreads the turning points ahead across the era', () => {
    const p = eraFacts(timeline, EVENTS, 'principate')!;
    expect(p.turningPoints).toHaveLength(7);
    expect(turningPointsAhead(p, p.first).map((i) => EVENTS[i].id)).toEqual(['first-settlement-27bce', 'teutoburg-9ce', 'four-emperors-69ce', 'antonine-plague-165ce']);
    // the dominate opens on a turning point, which isn't ahead of itself
    const d = eraFacts(timeline, EVENTS, 'dominate')!;
    expect(turningPointsAhead(d, d.first).map((i) => EVENTS[i].id)).toEqual(['constantinople-330ce', 'adrianople-378ce', 'theodosius-division-395ce']);
  });
});
