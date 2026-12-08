import { describe, expect, it } from 'vitest';
import { card, globe, k, say, quote, stage, still, title } from '../../stage/dsl';
import type { Story } from '../../stage/script';
import { captionsAt, layoutStory } from '../../stage/timeline/layout';
import { ROSTER } from '../roster';
import { cardWordsAt, chainNote, chapterTitleAt, chapterTitleFor, CHAPTER_TITLE_SECONDS, Clock, clockTime, lineAt, nextStory, paceName, paceStep, shortWho, showsFrom, spokenTime, storyName, storyText } from './model';

const STORY: Story = {
  id: 'test',
  style: 'cinema',
  sources: ['x'],
  scenes: [
    stage('hook', 10, { set: { sky: { preset: 'dusk' } }, camera: still([0, 2, 10], [0, 2, 0]), captions: [say(1, 4, 'A river at night.'), say(5.5, 4, 'A general on the bank.')], sources: ['x'] }),
    stage('crossing', 12, {
      chapter: 'The river',
      into: { kind: 'dip', dur: 1 },
      set: { sky: { preset: 'night' } },
      camera: still([0, 2, 10], [0, 2, 0]),
      captions: [title(0.5, 3, 'The Rubicon, 49 BCE'), quote(4, 5, 'Let the die be cast.', 'Suetonius, Caesar 32')],
      sources: ['x'],
    }),
    globe('march', 8, { chapter: 'Rome', into: { kind: 'fade' }, year: -49, shots: [k(0, { at: [12, 44], d: 0.4 })], captions: [say(1, 4, 'South to Rome.')], sources: ['x'] }),
    card('dead', 6, { into: { kind: 'cut' }, card: { title: 'The cost', lines: ['Pliny counts the dead.'], figure: { value: '1,192,000', label: 'dead', note: 'Pliny, Natural History 7.92' } }, captions: [], sources: ['x'] }),
  ],
};
const LAYOUT = layoutStory(STORY);

describe('the clock', () => {
  it('runs from where it was put while playing, and stands while paused', () => {
    const c = new Clock();
    expect(c.now(500)).toBe(0);
    c.play(1000);
    expect(c.now(3500)).toBeCloseTo(2.5, 9);
    c.pause(4000);
    expect(c.playing).toBe(false);
    expect(c.now(9000)).toBeCloseTo(3, 9);
    c.seek(10, 9000);
    expect(c.now(12000)).toBe(10);
    c.play(12000);
    c.seek(20, 13000);
    expect(c.now(14000)).toBeCloseTo(21, 9);
  });

  it('changes pace without moving the story: only what comes after runs slower or faster', () => {
    const c = new Clock();
    c.play(0);
    expect(c.now(10000)).toBeCloseTo(10, 9);
    // playing: the moment stays, and a second of the page is now three quarters of a second of story
    c.setRate(0.75, 10000);
    expect(c.rate).toBe(0.75);
    expect(c.now(10000)).toBeCloseTo(10, 9);
    expect(c.now(14000)).toBeCloseTo(13, 9);
    c.setRate(1.3, 14000);
    expect(c.now(14000)).toBeCloseTo(13, 9);
    expect(c.now(24000)).toBeCloseTo(26, 9);
    // paused: it stands where it stood, and plays on from there at the new pace
    c.pause(24000);
    c.setRate(0.75, 30000);
    expect(c.now(31000)).toBeCloseTo(26, 9);
    c.play(40000);
    expect(c.now(44000)).toBeCloseTo(29, 9);
    // a seek at a pace lands where it was asked, and runs on at the pace
    c.seek(100, 44000);
    expect(c.now(44000)).toBe(100);
    expect(c.now(48000)).toBeCloseTo(103, 9);
    // back to the usual pace, and a pace that is no pace is refused
    c.setRate(1, 48000);
    expect(c.now(50000)).toBeCloseTo(105, 9);
    c.setRate(0, 50000);
    c.setRate(Number.NaN, 50000);
    expect(c.rate).toBe(1);
    expect(c.now(51000)).toBeCloseTo(106, 9);
  });

  it('names the pace and steps through the paces', () => {
    const P = [0.75, 1, 1.3] as const;
    expect(P.map(paceName)).toEqual(['Slower', 'Usual pace', 'Faster']);
    // the button goes round
    expect(paceStep(P, 1, 0)).toBe(1.3);
    expect(paceStep(P, 1.3, 0)).toBe(0.75);
    expect(paceStep(P, 0.75, 0)).toBe(1);
    // the keys stop at either end
    expect(paceStep(P, 1, -1)).toBe(0.75);
    expect(paceStep(P, 0.75, -1)).toBe(0.75);
    expect(paceStep(P, 1, 1)).toBe(1.3);
    expect(paceStep(P, 1.3, 1)).toBe(1.3);
  });

  it('says a running time as a reader reads one', () => {
    expect(clockTime(0)).toBe('0:00');
    expect(clockTime(7.9)).toBe('0:07');
    expect(clockTime(272)).toBe('4:32');
    expect(clockTime(-3)).toBe('0:00');
    expect(spokenTime(65)).toBe('1 minute 5 seconds');
    expect(spokenTime(120)).toBe('2 minutes');
    expect(spokenTime(0)).toBe('0 seconds');
  });

  it('says who spoke a quote, short, while the story plays', () => {
    expect(shortWho('Suetonius, Caesar 32')).toBe('Suetonius');
    expect(shortWho('Constantine (Eusebius, Life of Constantine 1.28)')).toBe('Constantine');
    expect(shortWho('Livy 1.16, the report of Proculus Julius')).toBe('Livy 1.16');
    expect(shortWho('Plutarch [Sulla 14]')).toBe('Plutarch');
    expect(shortWho('Augustus')).toBe('Augustus');
    expect(shortWho('  Cassius Dio , 73.21')).toBe('Cassius Dio');
    // an attribution that opens on a bracket has no short form: it is said whole
    expect(shortWho('(a later tradition)')).toBe('(a later tradition)');
  });
});

describe('what shows over the picture', () => {
  it('names a chapter for a moment when it starts, and not the untitled opening', () => {
    const river = LAYOUT.chapters.find((c) => c.title === 'The river')!;
    expect(chapterTitleAt(LAYOUT, 0)).toBeNull();
    expect(chapterTitleAt(LAYOUT, river.start - 0.01)).toBeNull();
    expect(chapterTitleAt(LAYOUT, river.start + 1)).toEqual({ index: river.index, title: 'The river', o: 1 });
    expect(chapterTitleAt(LAYOUT, river.start + 0.25)!.o).toBeCloseTo(0.5, 9);
    expect(chapterTitleAt(LAYOUT, river.start + CHAPTER_TITLE_SECONDS)).toBeNull();
    expect(chapterTitleAt(LAYOUT, river.start + 0.1, true)!.o).toBe(1);
  });

  it('brings a card’s words in after its backdrop and takes them out before the next scene arrives', () => {
    expect(cardWordsAt(-0.2, 6, 1)).toBe(0);
    expect(cardWordsAt(0.45, 6, 1)).toBeCloseTo(0.5, 9);
    expect(cardWordsAt(3, 6, 1)).toBe(1);
    expect(cardWordsAt(5.5, 6, 1)).toBeCloseTo(0.5, 9);
    expect(cardWordsAt(6, 6, 1)).toBe(0);
    expect(cardWordsAt(0.01, 6, 1, true)).toBe(1);
  });

  it('knows when a scene starts to show: at its transition’s first moment', () => {
    expect(showsFrom(LAYOUT, 0)).toBe(0);
    expect(showsFrom(LAYOUT, 1)).toBeCloseTo(9, 9);
    expect(showsFrom(LAYOUT, 3)).toBe(LAYOUT.scenes[3].start);
  });
});

describe('the story as text', () => {
  const text = storyText(STORY, LAYOUT);
  it('goes by chapter, the opening untitled', () => {
    expect(text.map((c) => c.title)).toEqual(['', 'The river', 'Rome']);
    expect(text[0].lines.map((l) => l.text)).toEqual(['A river at night.', 'A general on the bank.']);
  });

  it('keeps who said a quote, and puts a card’s words where the card starts', () => {
    const q = text[1].lines.find((l) => l.kind === 'quote')!;
    expect(q.who).toBe('Suetonius, Caesar 32');
    expect(q.t).toBeCloseTo(LAYOUT.scenes[1].start + 4, 9);
    const cardLines = text[2].lines.filter((l) => l.scene === 3);
    expect(cardLines.map((l) => l.kind)).toEqual(['card', 'card', 'figure']);
    expect(cardLines[2].text).toBe('1,192,000 dead. Pliny, Natural History 7.92');
    expect(cardLines.every((l) => l.t === LAYOUT.scenes[3].start)).toBe(true);
  });

  it('finds the line being said at a moment', () => {
    expect(lineAt(text, 0)).toBeNull();
    expect(lineAt(text, 2)!.text).toBe('A river at night.');
    expect(lineAt(text, LAYOUT.scenes[1].start + 6)!.text).toBe('Let the die be cast.');
  });
});

describe('the chain', () => {
  it('names a story', () => {
    expect(storyName('Caesar')).toBe('Caesar’s story');
  });

  it('goes on to the next featured ruler whose story can play', () => {
    expect(nextStory(ROSTER, 'nero', () => true)?.id).toBe('vespasian');
    expect(nextStory(ROSTER, 'julius-caesar', (id) => id === 'caligula')?.id).toBe('caligula');
    expect(nextStory(ROSTER, 'nowhere', () => true)).toBeNull();
    const last = [...ROSTER].reverse().find((r) => r.tier === 'featured')!;
    expect(nextStory(ROSTER, last.id, () => true)).toBeNull();
  });

  it('goes by the end of each reign, so a story never comes before the one it leans on', () => {
    // Cleopatra's reign began before Caesar's and outlived it: her story (Caesar, Antony, Octavian)
    // comes after his, not before it as the roster's own order would have it
    expect(nextStory(ROSTER, 'pyrrhus', () => true)?.id).toBe('sulla');
    expect(nextStory(ROSTER, 'sulla', () => true)?.id).toBe('julius-caesar');
    expect(nextStory(ROSTER, 'julius-caesar', () => true)?.id).toBe('cleopatra');
    expect(nextStory(ROSTER, 'cleopatra', () => true)?.id).toBe('augustus');
    // a story that cannot play is stepped over, in the same order
    expect(nextStory(ROSTER, 'sulla', (id) => id !== 'julius-caesar')?.id).toBe('cleopatra');
    // a ruler with no story is nowhere in the line
    expect(nextStory(ROSTER, 'galba', () => true)).toBeNull();
  });

  it('names the rulers in between, in a line', () => {
    expect(chainNote(ROSTER, 'nero', 'vespasian')).toBe('Then Galba, Otho and Vitellius, three emperors in one year.');
    expect(chainNote(ROSTER, 'domitian', 'trajan')).toMatch(/^Then Nerva, emperor, 96 to 98 CE\.$/);
    expect(chainNote(ROSTER, 'augustus', 'tiberius')).toBeNull();
    // a ruler with a story of their own is never named as someone passed over
    expect(chainNote(ROSTER, 'sulla', 'julius-caesar')).toBeNull();
    expect(chainNote(ROSTER, 'julius-caesar', 'cleopatra')).toBeNull();
    expect(chainNote(ROSTER, 'cleopatra', 'augustus')).toBeNull();
    const crowd = chainNote(ROSTER, 'elagabalus', 'valerian')!;
    expect(crowd.startsWith('Then Severus Alexander, ')).toBe(true);
    expect(crowd).toMatch(/ more, [a-z0-9]+ (emperors|rulers) in [a-z0-9]+ years\.$/);
  });
});

describe("a chapter's title and its place", () => {
  const L = layoutStory(STORY);
  const at = (t: number) => chapterTitleFor(STORY, L, t, captionsAt(STORY, L, t));
  it('a chapter that opens on a place and a date sets its title over that line, and the two go together', () => {
    const start = L.chapters.find((c) => c.title === 'The river')!.start;
    const a = at(start + 1)!;
    expect(a.title).toBe('The river');
    expect(a.place).toBe(true);
    // past the title's own few seconds it stays as long as the place does
    const b = at(start + CHAPTER_TITLE_SECONDS + 0.5)!;
    expect(b.place).toBe(true);
    expect(b.o).toBeGreaterThan(0.5);
    expect(at(start + 3.6)).toBeNull();
  });
  it('a chapter with no place in its first seconds shows its title over the picture, as before', () => {
    const plain: Story = { ...STORY, scenes: STORY.scenes.map((s, i) => (i === 1 ? { ...s, captions: s.captions.filter((c) => c.kind !== 'title') } : s)) };
    const L2 = layoutStory(plain);
    const start = L2.chapters.find((c) => c.title === 'The river')!.start;
    const a = chapterTitleFor(plain, L2, start + 1, captionsAt(plain, L2, start + 1))!;
    expect(a.place).toBe(false);
    expect(a.o).toBeCloseTo(chapterTitleAt(L2, start + 1)!.o, 6);
  });
});
