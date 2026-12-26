import { card, globe, k, keys, say } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { sheet } from './look';

/**
 * the turn, told with restraint: the rising of 132 under bar Kosiba, the cause as Dio gives it, the
 * slow war to Betar; then Dio's figure for the dead as a card, with what historians make of it.
 * nothing of the killing is drawn.
 */

const ANTINOOPOLIS: Vec2 = [30.88, 27.81];
const JERUSALEM: Vec2 = [35.23, 31.78];
const BETAR: Vec2 = [35.14, 31.73];

export const JUDAEA: readonly Scene[] = [
  globe('judaea', 19.6, {
    chapter: 'Judaea',
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 130], [4, 132], [14.4, 135]),
    roman: keys([0, 'hadrian-117ce'], [4, 'bar-kokhba-132ce']),
    shots: [k(0, { at: [31.5, 29], d: 0.36 }), k(6.6, { at: [35, 31.6], d: 0.2 }, 'inOut'), k(19.6, { at: [35.18, 31.75], d: 0.1 }, 'inOut')],
    marks: [
      // each hands over to the next: under reduced motion the still keeps the wider view, where
      // Antinoopolis runs into the captions and Betar's glyph lands on Jerusalem's (on a phone too)
      { id: 'antinoopolis', at: ANTINOOPOLIS, text: 'Antinoopolis', glyph: 'founding', from: 0.4, to: 6.6 },
      { id: 'jerusalem', at: JERUSALEM, text: 'Jerusalem', glyph: 'city', from: 4.4, to: 15 },
      { id: 'betar', at: BETAR, text: 'Betar', glyph: 'siege', from: 14.4 },
    ],
    lit: [{ target: { region: 'judaea' }, from: 4, ink: 'rival', pulse: true }],
    names: 'story',
    // the still shows Betar fallen
    still: 17,
    captions: [
      say(0.6, 6.7, 'Judaea rises in 132 under Simon bar Kosiba. His followers hail him as bar Kokhba, son of the star.'),
      say(7.4, 6.2, "Dio blames Hadrian's plan to rebuild Jerusalem as a Roman colony with a temple to Jupiter."),
      say(14, 5.6, 'One by one the strongholds fall to Rome. Betar holds out longest, until 135.'),
    ],
    sources: ['Cassius Dio 69.12-14', 'Historia Augusta, Hadrian 14.2', 'Eusebius, Church History 4.6', 'the letters of Simon bar Kosiba from the Judaean desert'],
  }),

  card('toll', 14.4, {
    into: { kind: 'fade', dur: 1.4 },
    // the hills of Judaea, drawn faint and empty
    set: sheet({ ground: { kind: 'dry' }, far: [{ kind: 'hills', z: -300, h: 40, seed: 12 }] }),
    card: {
      figure: {
        value: '580,000',
        label: "Jewish men killed in raids and battles, by Dio's count, besides those who died of hunger, disease and fire",
        note: 'Many historians think the figure too high, but the archaeology shows the countryside emptied.',
      },
    },
    captions: [
      say(0.8, 6.2, 'Dio counts fifty strongholds and 985 villages destroyed. Rome renames Judaea Syria Palaestina.'),
      say(7.2, 7.1, "Rome loses heavily too. Hadrian's report to the senate lacks the usual *I and the legions are well.*"),
    ],
    sources: ['Cassius Dio 69.14', 'Eusebius, Church History 4.6', 'W. Eck, "The Bar Kokhba Revolt: the Roman point of view", Journal of Roman Studies 89 (1999)'],
  }),
];
