// the numbers here are read off the corpus as it stands (node scripts/world-digest.mjs and the
// control deltas), not guessed: if an era module's control changes, these move with it

import { describe, expect, it } from 'vitest';
import { EVENTS, eventIndexById } from '../data/events';
import { buildControlTimeline, type ControlTimeline } from './resolveControl';
import { HELD_STATUSES, JOURNEY_GROUPS, ROMAN_STATUSES, diffBetween, eraFacts, isRoman, journeyBetween, journeyLine, lastChangeBefore, turningPointsAhead } from './journey';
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
    expect(d.cameUnder).toHaveLength(43);
    expect(d.left).toHaveLength(0);
    // Germania was Rome's for a while in between, and is the Germans' again by 9 CE
    expect(regions(d.cameAndWent)).toEqual(['germania-magna']);
    expect(d.wonBack).toHaveLength(0);
    // Britain and the Parthian lands, Dura's stretch of the Euphrates with them, come into the story;
    // none of them is Rome's
    expect(d.elsewhere).toHaveLength(5);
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
    expect(d.left).toHaveLength(43);
    expect(regions(d.cameAndWent)).toEqual(['germania-magna']);
    expect(d.elsewhere).toHaveLength(5);
    expect(d.within).toHaveLength(5);
  });

  it('sees the West go between Diocletian and Odoacer, and the Tigris lands with it', () => {
    const d = diffBetween(timeline, at('diocletian-284ce'), at('odoacer-476ce'));
    expect(d.left).toHaveLength(34);
    // Jovian gave Nisibis and Singara to Persia in 363; Edessa stayed Roman the whole time
    expect(regions(d.left)).toContain('mesopotamia-north');
    expect(regions(d.left)).not.toContain('osroene');
    expect(d.cameUnder).toHaveLength(0);
    // Corduene, beyond the Tigris, Roman from the peace of 299 until Jovian gave it back
    expect(regions(d.cameAndWent)).toEqual(['corduene']);
    expect(d.elsewhere).toHaveLength(0);
    expect(d.within).toHaveLength(0);
  });

  it('sees northern Mesopotamia won back and lost again between 260 and 476', () => {
    const d = diffBetween(timeline, at('gallic-empire-260ce'), at('odoacer-476ce'));
    // the middle Euphrates Persian after Valerian's capture, back under Odaenathus and Aurelian for
    // good: Dura was gone, Circesium a Roman fort from Diocletian on
    expect(d.cameUnder.map((c) => `${c.region}:${c.from}>${c.to}`)).toEqual(['middle-euphrates:rival-parthia>provincial']);
    // Osroene was fought over in 260 (Carrhae fell, Edessa held) and a province again under Aurelian
    expect(d.within.map((c) => `${c.region}:${c.from}>${c.to}`)).toContain('osroene:contested>provincial');
    // Nisibis and Singara the same way, until Jovian gave them up in 363, and Corduene beyond the Tigris
    expect(regions(d.cameAndWent)).toEqual(['mesopotamia-north', 'corduene']);
  });

  it("doesn't let the two ends hide a round trip", () => {
    // from Cannae to Justinian's last years the ends alone would say nothing was lost
    const d = diffBetween(timeline, at('cannae-216bce'), at('why-west-fell-565ce'));
    expect(d.cameUnder).toHaveLength(30);
    expect(d.left).toHaveLength(0);
    expect(d.cameAndWent).toHaveLength(26);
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

describe('journeyLine', () => {
  // the line as the card shows it after a jump from one event to the other
  const line = (a: string, b: string) => journeyLine(EVENTS, at(a), at(b), journeyBetween(timeline, at(a), at(b)));
  // the no-break spaces keep a count with what it counts
  const plain = (s: string) => s.replace(/\u00a0/g, ' ');

  it('says what a jump forward crossed', () => {
    expect(plain(line('cannae-216bce', 'teutoburg-9ce'))).toBe(
      'Since 216 BCE, 43 regions came under Rome, 1 was won and lost again, and 10 others changed on the map.'
    );
    expect(plain(line('diocletian-284ce', 'odoacer-476ce'))).toBe('Since 284 CE, 34 regions were lost to Rome, and 1 was won and lost again.');
    expect(plain(line('gallic-empire-260ce', 'odoacer-476ce'))).toBe(
      'Since 260 CE, 1 region came under Rome, 34 were lost, 2 were won and lost again, and 4 others changed on the map.'
    );
  });

  it('tells a jump back as the same history, not as time running backwards', () => {
    // 'between now and then, 41 regions come under Rome, 1 comes and goes' was hard to follow
    expect(plain(line('teutoburg-9ce', 'cannae-216bce'))).toBe(
      'From here to 9 CE, 43 regions came under Rome, 1 was won and lost again, and 10 others changed on the map.'
    );
    expect(plain(line('odoacer-476ce', 'diocletian-284ce'))).toBe('From here to 476 CE, 34 regions were lost to Rome, and 1 was won and lost again.');
    expect(plain(line('odoacer-476ce', 'gallic-empire-260ce'))).toBe(
      'From here to 476 CE, 1 region came under Rome, 34 were lost, 2 were won and lost again, and 4 others changed on the map.'
    );
  });

  it('names Rome once, in the first thing it counts', () => {
    // from Cannae to Justinian's last years: everything but plain losses
    expect(plain(line('cannae-216bce', 'why-west-fell-565ce'))).toBe(
      'Since 216 BCE, 30 regions came under Rome, 26 were won and lost again, 11 were lost and won back, and 2 others changed on the map.'
    );
    // the Punic wars won Rome thirteen regions and cost it none
    expect(plain(line('first-punic-264bce', 'carthage-corinth-146bce'))).toBe('Since 264 BCE, 13 regions came under Rome, none were lost, and 5 others changed on the map.');
    // from Constantinople's founding to Stilicho only losses, Jovian's two of 363: it says whose
    expect(plain(line('constantinople-330ce', 'stilicho-395ce'))).toBe('Since 330 CE, 2 regions were lost to Rome.');
  });

  it('says nothing when nothing changed, which the card already says', () => {
    // path I's first step: Rome's founding to the expulsion of the kings
    expect(line('rome-founding-753bce', 'expulsion-509bce')).toBe('');
    expect(line('expulsion-509bce', 'rome-founding-753bce')).toBe('');
    expect(line('aurelian-270ce', 'diocletian-284ce')).toBe('');
  });

  it('heads every group with what happened to its regions, the same both ways', () => {
    const labels = JOURNEY_GROUPS.map((g) => g.label);
    expect(labels).toEqual(['Came under Rome', 'Left Rome', 'Won by Rome and lost again', 'Lost and won back', "Changed outside Rome's lands", "Still Rome's, held differently"]);
    // one group per list of the journey, and only the round trips are named alone
    expect(JOURNEY_GROUPS.map((g) => g.key).sort()).toEqual(Object.keys(diffBetween(timeline, 0, 1)).sort());
    expect(JOURNEY_GROUPS.filter((g) => g.roundTrip).map((g) => g.key)).toEqual(['cameAndWent', 'wonBack']);
  });

  it('reads plainly over every jump the corpus allows', () => {
    // a sample of every kind of jump: each line is empty exactly when no group has a region, and
    // otherwise one plain sentence or two, in the past tense
    for (let a = 0; a < EVENTS.length; a += 7)
      for (let b = 3; b < EVENTS.length; b += 11) {
        if (Math.abs(a - b) < 2) continue;
        const d = journeyBetween(timeline, a, b);
        const s = plain(journeyLine(EVENTS, a, b, d));
        const any = JOURNEY_GROUPS.some((g) => d[g.key].length > 0);
        expect(s === '').toBe(!any);
        if (!s) continue;
        expect(s).toMatch(a < b ? /^Since \d+ (BCE|CE), / : /^From here to \d+ (BCE|CE), /);
        expect(s.endsWith('.')).toBe(true);
        expect(s).not.toMatch(/now and then|comes|come and go|\bare lost\b|\bis lost\b|undefined|NaN/);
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
    expect(last?.changes.map((c) => `${c.region}:${c.to}`)).toEqual(['aegyptus:provincial', 'cyprus:provincial']);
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
    // the regal era holds six Greek events beside Rome's own nine, and none of them moves Rome's map.
    // so do the Greek events later on: six in the middle republic, two in the late, four in the
    // principate, all with the map as it was
    expect(counts('regal')).toEqual([15, 0, 1]);
    expect(counts('middle-republic')).toEqual([31, 9, 24]);
    // (with the left bank of the Rhine from Alesia on, Commagene from Pompey's settlement, and
    // north-west Spain from Augustus's)
    expect(counts('late-republic')).toEqual([48, 25, 45]);
    expect(counts('principate')).toEqual([52, 45, 61]);
    expect(counts('collapse')).toEqual([18, 59, 26]);
    expect(counts('epilogue')).toEqual([4, 26, 41]);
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
    // the western collapse ends with Odoacer, in 476 (Nepos's death in 480 is the epilogue's)
    expect(eraFacts(timeline, EVENTS, 'collapse')!.endYear).toBe(476);
  });

  it('reads its counts off the timeline it is given', () => {
    expect(eraFacts(timeline, EVENTS, 'principate')!.heldAtStart).toBe(45);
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

  it("names an era's own first event", () => {
    const collapse = eraFacts(timeline, EVENTS, 'collapse')!;
    expect(EVENTS[collapse.first].id).toBe('stilicho-395ce');
    // Nepos (480) was once tagged with the western collapse and sorted after the epilogue's first
    // event (476), which made a return to the collapse; he belongs to the epilogue now
    expect(opensEra(EVENTS, at('nepos-480ce'))).toBe(false);
    expect(EVENTS[eraFacts(timeline, EVENTS, 'epilogue')!.first].id).toBe('east-continues-1453');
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
