// central-asia. rules in docs/content/WORLD.md, voice in docs/content/VOICE.md

import type { WorldCheck, WorldPlace, WorldPolity } from '../types';

// shared frontier lines, written once so neighbours meet without gaps or overlaps.
// each runs upstream to downstream, or west to east
type Line = [number, number][];
const rev = (l: Line): Line => [...l].reverse();
const ring = (...parts: Line[]): [number, number][] => parts.flat();

// the Oxus (Amu Darya), from the Wakhan to the Aral
const OXUS: Line = [
  [73.5, 37.0], [71.6, 36.7], [71.5, 37.5], [70.8, 38.4], [70.2, 37.9], [69.4, 37.2], [68.3, 37.1],
  [67.2, 37.2], [66.3, 37.4], [65.2, 37.8], [63.6, 39.1], [62.5, 40.0], [61.2, 41.1], [60.4, 41.9],
];
// the Jaxartes (Syr Darya), from the Ferghana valley to the Aral
const JAXARTES: Line = [
  [71.7, 40.9], [70.9, 40.6], [69.6, 40.3], [69.0, 40.6], [68.8, 41.0], [68.0, 41.3], [68.4, 42.2],
  [68.3, 42.9], [67.5, 43.8], [66.0, 44.6], [64.5, 45.0], [62.0, 45.8], [61.0, 46.1],
];
// the Hindu Kush and Koh-i Baba crest, east to west, Bactria's southern wall
const HINDU_KUSH: Line = [
  [73.5, 37.0], [72.6, 36.6], [71.5, 36.2], [70.6, 35.8], [69.6, 35.5], [68.6, 35.1], [67.5, 34.8],
  [66.4, 34.9], [65.2, 35.2], [64.0, 35.5],
];
// the Hissar and Turkestan ranges, east to west, between Bactria and Sogdia
const HISSAR: Line = [[70.6, 39.3], [69.4, 39.0], [68.2, 38.9], [67.4, 38.6], [66.5, 38.3], [65.6, 38.0]];
// the Tianshan crest from the Alay to Hami, west to east
const TIANSHAN: Line = [
  [73.5, 39.6], [75.0, 40.3], [76.5, 40.7], [78.0, 41.3], [80.2, 42.1], [82.5, 42.6], [84.5, 43.0],
  [86.5, 43.4], [88.3, 43.7], [90.5, 43.4], [93.0, 43.2], [95.0, 42.6],
];
// the Gobi edge of Mongolia (roughly 43 to 44 N), west to east
const GOBI: Line = [[95.0, 42.6], [98.0, 42.5], [101.0, 42.2], [104.0, 41.8], [107.0, 41.6], [110.0, 42.0], [113.0, 42.5]];

// Khwarazm, the delta oasis of the lower Oxus
const CHORASMIA: Line = [
  [58.4, 44.2], [58.6, 42.6], [59.5, 41.3], [60.6, 40.8], [61.6, 41.0], [62.0, 41.8], [61.4, 42.7], [60.5, 43.9], [59.6, 44.4],
];
// the Pamirs and the Alay valley
const PAMIR: Line = [
  [75.0, 40.3], [75.4, 39.0], [75.3, 37.6], [74.5, 37.1], [73.5, 37.0], [72.0, 37.8], [71.5, 38.6], [71.6, 39.6], [73.0, 39.7], [73.5, 39.6],
];
// the Ferghana valley inside its ring of mountains
const FERGHANA: Line = [
  [70.3, 40.2], [71.6, 39.85], [73.0, 39.95], [73.6, 40.4], [73.6, 40.9], [72.5, 41.5], [71.0, 41.4], [70.0, 40.9],
];

// Bactria, from the Hissar range to the Hindu Kush, both banks of the Oxus
const BACTRIA: Line = ring(
  HISSAR,
  [[64.6, 37.4], [64.0, 36.6]],
  rev(HINDU_KUSH),
  [[72.0, 37.8], [71.5, 38.6], [71.6, 39.6]],
);
// Bactria north of the Oxus: the Surkhan Darya, Vakhsh and Kafirnigan valleys
const BACTRIA_N: Line = ring(HISSAR, rev(OXUS.slice(2, 10)), [[71.5, 38.6], [71.6, 39.6]]);
// Bactria south of the Oxus and west of Badakhshan, the plain of Bactra
const BACTRIA_SW: Line = ring([[64.0, 35.5]], rev(HINDU_KUSH.slice(4, 9)), [[69.0, 36.2]], OXUS.slice(5, 10), [[64.6, 37.4], [64.0, 36.6]]);
// Badakhshan and the upper Oxus
const BADAKHSHAN: Line = ring(OXUS.slice(0, 6), [[69.0, 36.2]], rev(HINDU_KUSH.slice(1, 5)));
// Bactria without Badakhshan
const BACTRIA_W: Line = ring(HISSAR, [[64.6, 37.4], [64.0, 36.6]], rev(HINDU_KUSH.slice(4, 10)), [[69.0, 36.2]], rev(OXUS.slice(3, 6)), [[71.0, 39.0]]);
// Sogdia: the Zarafshan and Kashka Darya valleys, up to Ustrushana
const SOGDIA: Line = ring(
  [[63.4, 39.7], [63.8, 40.3], [65.5, 40.6], [67.5, 40.3], [68.6, 40.0], [69.6, 40.3], [70.3, 40.2], [71.0, 39.7]],
  HISSAR,
  [[64.5, 38.6], [63.6, 39.1]],
);
// Margiana, the Merv oasis on the Murghab
const MARGIANA: Line = [[63.6, 39.1], [62.5, 39.0], [61.0, 38.5], [60.5, 37.0], [61.5, 36.0], [63.0, 35.6], [64.0, 35.5], [64.0, 36.6], [64.6, 37.4], [65.2, 37.8]];
// the Kabul valley and Kapisa, the Greeks' Paropamisadae
const KABUL: Line = [[67.5, 34.8], [68.6, 35.1], [69.6, 35.5], [70.3, 35.2], [70.6, 34.4], [69.8, 33.6], [68.4, 33.5], [67.6, 34.2]];
// Gandhara, Swat and Taxila, from the Khyber to the Jhelum
const GANDHARA: Line = [
  [70.6, 34.4], [70.3, 35.2], [70.6, 35.8], [71.5, 36.2], [72.6, 36.6], [73.5, 35.5], [74.2, 34.6], [74.0, 33.5],
  [73.9, 33.2], [73.75, 32.9], [73.05, 32.55], [72.4, 32.25], [72.15, 31.2], [70.8, 31.8], [69.8, 33.2], [69.8, 33.6],
];
// the Punjab between the Jhelum and the Beas
const EPUNJAB: Line = [[73.9, 33.2], [75.0, 32.5], [75.2, 31.6], [74.0, 30.8], [72.15, 31.2], [72.4, 32.25], [73.05, 32.55], [73.75, 32.9]];
// Arachosia, round Kandahar, east to the Sulaiman range
const ARACHOSIA: Line = [
  [63.5, 31.0], [64.5, 33.0], [66.5, 33.8], [67.6, 34.2], [68.4, 33.5], [69.8, 33.2], [70.8, 31.8], [69.5, 30.5],
  [68.0, 29.3], [65.0, 29.5], [63.5, 29.8],
];
// Sistan, the Helmand delta, the Saka's Sakastan
const SISTAN: Line = [[60.8, 30.0], [60.8, 32.0], [62.5, 33.5], [64.5, 33.0], [63.5, 31.0], [63.5, 29.8], [63.0, 29.5], [61.5, 29.2]];
// the plain from the Beas to Mathura
const DOAB: Line = [[75.2, 31.6], [77.0, 31.0], [78.5, 30.0], [79.5, 28.5], [79.0, 27.0], [78.0, 26.8], [77.0, 27.2], [76.0, 28.5], [74.0, 30.8]];
// the same plain without the Yaudheya country between the Sutlej and the Yamuna (south-asia's line)
const MATHURA: Line = [
  [77.6, 30.42], [78.5, 30.0], [79.5, 28.5], [79.0, 27.0], [78.0, 26.8], [77.0, 27.2], [76.6, 27.9], [77.0, 28.2], [77.25, 28.6],
  [77.15, 29.4], [77.35, 30.0],
];
// the middle Ganges from Kannauj to Varanasi, with Kosala and Kausambi
const GANGES: Line = [
  [79.5, 28.5], [80.1, 29.0], [80.6, 28.85], [81.5, 28.35], [82.4, 27.95], [83.3, 27.72], [83.8, 26.8], [83.7, 25.5],
  [83.2, 25.1], [82.2, 25.05], [81.3, 25.2], [80.9, 25.75], [80.15, 25.95], [79.5, 26.45], [79.0, 26.8], [79.0, 27.0],
];
// the Ili valley, Issyk-Kul and Semirechye
const SEMIRECHYE: Line = [
  [72.0, 42.6], [74.0, 42.4], [76.0, 41.7], [78.0, 41.3], [80.2, 42.1], [82.5, 42.6], [84.5, 43.0], [84.0, 44.3],
  [82.0, 44.8], [80.5, 45.5], [79.0, 46.5], [77.0, 46.3], [74.5, 45.6], [73.0, 44.5], [72.5, 43.4],
];

// the Gansu corridor between Dunhuang and the Qilian mountains. the south edge is the crest
// of the Qilian, vertex for vertex the line east-asia.ts draws for the Qiang's northern edge
// and later for the Han commanderies' southern one, so the two modules meet without overlap
const GANSU_N: Line = [[93.5, 40.3], [95.0, 41.0], [97.5, 40.5], [100.0, 39.8], [102.5, 38.6], [103.5, 37.6]];
const GANSU_S: Line = [
  [102.95, 37.15], [102.5, 37.4], [101.9, 37.75], [101.4, 37.95], [100.9, 38.15], [100.2, 38.4], [99.3, 38.75],
  [98.8, 39.0], [98.0, 39.3], [96.9, 39.55], [94.0, 39.4],
];
const GANSU: Line = [...GANSU_N, ...GANSU_S];
// the western Tarim oases, Kashgar to Khotan, for the Hephthalites' loose hold
const TARIM_W: Line = [[75.3, 40.0], [77.5, 40.0], [80.8, 37.6], [80.5, 36.5], [78.5, 36.6], [76.5, 37.5], [75.3, 38.8]];

// Kangju's country on the middle Syr Darya, from Chach to the Karatau
const KANGJU: Line = [
  [69.6, 41.2], [70.5, 41.6], [71.0, 42.2], [72.0, 42.6], [72.5, 43.4], [73.0, 44.5], [70.5, 44.8], [68.5, 45.0],
  [66.5, 45.5], [67.5, 43.8], [68.3, 42.9], [68.4, 42.2], [68.0, 41.3], [68.8, 41.0],
];
// the oasis kingdoms round the Taklamakan, each drawn on its own
const KASHGAR: Line = [[75.6, 39.9], [76.6, 39.9], [77.0, 39.3], [76.4, 38.9], [75.6, 39.1], [75.4, 39.5]];
const YARKAND: Line = [[76.6, 38.9], [77.8, 38.9], [77.9, 38.1], [77.0, 37.9], [76.5, 38.4]];
const KHOTAN: Line = [[79.3, 37.4], [80.4, 37.4], [80.6, 36.9], [79.8, 36.7], [79.2, 36.9]];
const NIYA: Line = [[81.4, 37.2], [82.9, 38.1], [83.1, 37.6], [82.0, 36.8]];
const CHARCHAN: Line = [[85.2, 38.3], [85.9, 38.3], [85.9, 37.9], [85.2, 37.8]];
const SHANSHAN: Line = [[87.9, 39.2], [89.0, 39.6], [89.6, 40.8], [90.8, 40.8], [90.8, 39.8], [89.3, 39.0], [88.0, 38.8]];
const KARASHAHR: Line = [[85.8, 41.6], [86.4, 42.4], [87.6, 42.3], [87.3, 41.6], [86.2, 41.4]];
const KUCHA: Line = [[82.3, 41.4], [82.4, 42.0], [83.7, 42.0], [84.0, 41.4], [83.0, 41.2]];
const AKSU: Line = [[79.6, 40.9], [79.7, 41.5], [80.8, 41.5], [81.0, 40.9]];
const TURFAN: Line = [[88.6, 42.6], [88.7, 43.2], [90.0, 43.2], [90.4, 42.6], [89.5, 42.3]];

// the northern edge of the Mongolian steppe empires, west to east, with the Selenga inside
const STEPPE_N: Line = [
  [92.0, 50.5], [95.0, 49.5], [98.0, 50.5], [102.0, 51.0], [105.0, 51.6], [107.5, 52.3], [110.0, 52.5], [114.0, 51.5], [117.5, 49.5],
];
// the Altai and the eastern edge of Dzungaria, north to south
const ALTAI_E: Line = [[89.5, 50.0], [87.5, 49.0], [86.0, 47.5], [85.5, 46.0], [85.0, 44.6], [86.5, 43.4]];
// the Khingan country of the Xianbei, from the Hulun lakes to the Nonni
const KHINGAN: Line = [[119.0, 45.5], [121.5, 45.5], [123.0, 47.0], [124.0, 50.0], [122.0, 52.5], [120.0, 51.0], [117.5, 49.5], [119.5, 47.0]];
// the whole Tarim basin, for tribute claims over the oasis kingdoms
const TARIM_ALL: Line = ring(
  [[75.2, 38.5], [75.3, 40.0]],
  TIANSHAN.slice(2, 11),
  [[93.5, 40.3], [91.0, 39.0], [88.0, 38.5], [85.0, 37.5], [82.0, 36.5], [79.0, 36.3], [76.5, 37.3]],
);
// the Ordos loop, where the Southern Xiongnu settled inside the Han frontier
const ORDOS: Line = [[106.5, 38.0], [108.0, 37.6], [110.5, 38.5], [111.2, 39.5], [113.0, 40.3], [113.5, 41.2], [110.0, 41.6], [107.0, 41.0], [106.3, 39.5]];
// the Ordos and the Hetao alone, once the Han gave up their commanderies there
const ORDOS_IN: Line = [
  [106.9, 40.35], [106.65, 40.85], [107.5, 41.1], [108.6, 40.95], [109.5, 40.8], [110.5, 40.8], [110.55, 40.4], [110.95, 40.25],
  [111.2, 40.15], [111.4, 39.75], [111.15, 39.45], [111.05, 39.3], [110.5, 38.9], [109.75, 38.35], [109.3, 38.0], [108.8, 37.65],
  [107.5, 37.6], [106.4, 38.0], [105.95, 38.9], [106.35, 39.5], [106.65, 40.0],
];
// the Xiongnu's south-east frontier before 127 BCE: the old Qin wall, the Yellow River and the Yinshan,
// leaving Yunzhong, Dai and Shanggu to the Han (east-asia's lines)
const XN_SE_EARLY: Line = [
  [104.0, 37.4], [106.0, 37.5], [108.0, 37.6], [109.3, 37.95], [110.5, 38.85], [111.1, 39.25], [111.45, 39.75], [111.25, 40.2],
  [110.6, 40.4], [110.6, 40.9], [112.2, 41.0], [113.4, 40.7], [114.3, 40.95], [115.9, 41.3], [115.9, 41.95], [116.5, 42.3],
];
// and from 127 BCE, with the Ordos and the Hetao gone to the Han: the Helan Shan, then the Langshan and the Yinshan
const XN_SE_LATE: Line = [
  [104.0, 37.4], [104.55, 37.7], [105.35, 38.25], [105.85, 38.95], [106.25, 39.55], [106.55, 40.05], [106.85, 40.35], [106.55, 40.95],
  [107.5, 41.25], [108.6, 41.1], [109.5, 40.9], [110.6, 40.9], [112.2, 41.0], [113.4, 40.7], [114.3, 40.95], [115.9, 41.3],
  [115.9, 41.95], [116.5, 42.3],
];
// Mongolia north of the Gobi, as the Xiongnu held it after the Han wars
const MONGOLIA: Line = ring(
  GOBI,
  [[116.5, 44.0], [119.0, 45.5], [119.5, 47.0]],
  rev(STEPPE_N),
  ALTAI_E,
  TIANSHAN.slice(8, 11),
);

export const polities: WorldPolity[] = [
  {
    id: 'massagetae',
    name: 'the Massagetae',
    family: 'steppe',
    kind: 'peoples',
    rank: 3,
    knownFrom: -440,
    summary:
      "Herodotus places the Massagetae on the great plain east of the Caspian, and tells how their queen Tomyris defeated and killed Cyrus the Great in 530 BCE. He says they fought in bronze and gold and worshipped the sun. We can't draw their lands with any precision, so think of this as the steppe and desert around the Aral Sea, where archaeologists find nomad cemeteries of the right age.",
    sources: ['Herodotus 1.201-216', 'Strabo 11.8', 'Arrian, Anabasis 4.16-17'],
    phases: [
      {
        from: -650,
        to: -541,
        rings: [[
          [58.0, 47.0], [62.5, 48.0], [64.5, 47.5], [66.5, 45.5], [67.5, 43.8], [66.5, 42.5], [65.0, 41.6], [63.5, 41.3],
          [62.5, 40.6], [61.0, 40.4], [59.5, 41.0], [58.4, 42.6], [58.0, 44.5],
        ]],
        note: 'nomads of the Aral steppe and the Kyzylkum',
      },
      {
        from: -540,
        to: -150,
        rings: [[
          [58.0, 47.0], [62.5, 48.0], [64.5, 47.5], [66.5, 45.5], [67.5, 43.8], [66.5, 42.5], [65.0, 41.6], [63.5, 41.3],
          [62.0, 41.8], [61.4, 42.7], [60.5, 43.9], [59.6, 44.4], [58.4, 44.2], [58.0, 45.0],
        ]],
        note: 'Persia takes the Khwarazm oasis; the Massagetae keep the steppe around it',
      },
    ],
  },
  {
    id: 'saka',
    name: 'the Saka',
    aka: 'the Sacae, or Scythians',
    family: 'steppe',
    kind: 'peoples',
    rank: 2,
    knownFrom: -440,
    summary:
      'Saka is what the Persians called the horse nomads of the steppe (Herodotus says they gave the name to every Scythian), and Greek writers borrowed it as Sakai for the nomads of the east. They were kin to the people buried with their horses and felt hangings at Pazyryk in the Altai, and their gold work is some of the finest of the ancient world. In the 170s BCE the Yuezhi pushed into the Ili valley and many Saka moved south, some of them all the way to India.',
    sources: ['Herodotus 7.64', 'Strabo 11.8', 'Hanshu 96', 'Darius I, Behistun inscription'],
    phases: [
      {
        from: -800,
        to: -177,
        rings: [ring(
          [[62.5, 48.0], [63.0, 51.0], [68.0, 52.3], [74.0, 52.5], [80.0, 52.3], [84.0, 52.0], [88.0, 51.5], [89.5, 50.0],
            [88.5, 48.5], [86.0, 47.5], [85.5, 46.0], [83.0, 45.0], [82.0, 44.5], [80.5, 43.2], [80.2, 42.1], [78.0, 41.3], [76.5, 40.7]],
          PAMIR,
          [[73.6, 40.9], [72.5, 41.5], [71.0, 41.4], [69.6, 41.2]],
          JAXARTES.slice(4, 9),
          [[66.5, 45.5], [64.5, 47.5]],
        )],
        note: 'from the Aral to the Altai, the Tianshan and the Pamirs',
      },
      {
        from: -176,
        to: -1,
        rings: [PAMIR],
        note: 'the Yuezhi and then the Wusun take the Ili; Saka hold on in the Pamirs',
      },
    ],
  },
  {
    id: 'chorasmia',
    name: 'Chorasmia',
    aka: 'the Chorasmii',
    family: 'central-asian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -500,
    summary:
      "Chorasmia was the irrigated delta of the lower Oxus, a ribbon of fields and fortified farmsteads between two deserts. It was a Persian province, but it seems to have slipped free before Alexander came, because its king Pharasmanes came to Alexander's winter quarters in Bactria in 328 BCE to offer an alliance. After that it stayed independent under its own kings, which is remarkable when you look at what happened to its neighbours.",
    sources: ['Athenaeus 2.70, quoting Hecataeus', 'Herodotus 3.93', 'Arrian, Anabasis 4.15', 'al-Biruni, Chronology of Ancient Nations'],
    phases: [{ from: -329, to: 600, rings: [CHORASMIA], note: 'King Pharasmanes treats with Alexander as an equal' }],
  },
  {
    id: 'sogdia',
    name: 'Sogdia',
    aka: 'Sogdiana',
    family: 'central-asian',
    kind: 'city-states',
    rank: 2,
    knownFrom: -440,
    summary:
      "The Sogdians lived in the valleys of the Zarafshan and the Kashka Darya, round Maracanda and Bukhara, and they became the great merchants of the Silk Road; a bundle of their letters from around 313 CE turned up in a watchtower near Dunhuang. They lived in a cluster of city-states, and for much of this period those cities answered to someone else, Persian, Greek, nomad or Hun. The globe shows Sogdia on its own only when, as far as we can tell, it was free.",
    sources: ['Herodotus 3.93', 'Arrian, Anabasis 4.1-17', 'Weishu 102', 'Sogdian Ancient Letters', 'É. de la Vaissière, Sogdian Traders (2005)'],
    phases: [
      { from: -170, to: -133, rings: [SOGDIA], note: 'out from under the Greek kings of Bactria' },
      { from: -125, to: 359, rings: [SOGDIA], note: "the Yuezhi settle in Bactria; the Sogdian cities strike their own coins, perhaps under Kangju's loose sway" },
      { from: 468, to: 508, rings: [SOGDIA], note: 'free again for a generation, between two sets of Hunnic overlords' },
    ],
  },
  {
    id: 'greco-bactria',
    name: 'the Greco-Bactrian kingdom',
    aka: 'Bactria',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -245,
    summary:
      "In the 240s BCE Diodotus, the Seleucid governor of Bactria, broke away and made himself king, and for about a century Greek kings ruled here from cities with theatres, gymnasia and Greek inscriptions. Their coins carry some of the finest portraits ever struck. Nomads from the north brought it down around 130 BCE, and the Chinese envoy Zhang Qian, arriving soon after, found no great king at all, only a chief in each walled town.",
    sources: ['Polybius 11.34', 'Strabo 11.11', 'Justin, Epitome 41.4-6', 'Sima Qian, Shiji 123', 'F. L. Holt, Thundering Zeus (1999)'],
    phases: [
      { from: -245, to: -171, rings: [BACTRIA, SOGDIA, MARGIANA], note: 'Diodotus breaks away from the Seleucids' },
      { from: -170, to: -146, rings: [BACTRIA], note: 'Eucratides seizes the throne; Sogdia and Merv drift out of Greek hands' },
      { from: -145, to: -130, rings: [BACTRIA_SW], note: 'Eucratides is murdered and nomads sack Ai-Khanoum; the Greeks hold on round Bactra' },
    ],
  },
  {
    id: 'indo-greeks',
    name: 'the Indo-Greek kingdoms',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -100,
    summary:
      "When the Mauryan empire broke up, Greek kings from Bactria crossed the Hindu Kush, and for nearly two centuries a shifting set of Greek kingdoms ruled the Kabul valley, Gandhara and the Punjab. The one people remember is Menander, who appears in a Buddhist dialogue, the Milindapanha, as King Milinda, questioning a monk. Their coins, Greek on one face and Prakrit on the other, are most of what we have to go on, so the dates and borders here are rougher than they look.",
    sources: ['Strabo 11.11.1', 'Justin, Epitome 41', 'Plutarch, Moralia 821d', 'Milindapanha', 'O. Bopearachchi, Monnaies gréco-bactriennes et indo-grecques (1991)'],
    phases: [
      { from: -180, to: -146, rings: [KABUL, GANDHARA, EPUNJAB, ARACHOSIA], note: 'Demetrius and his successors cross the Hindu Kush' },
      { from: -145, to: -81, rings: [KABUL, GANDHARA, EPUNJAB], note: 'Menander rules from Sagala; Arachosia slips away' },
      { from: -80, to: -71, rings: [KABUL, EPUNJAB], note: 'Maues and his Saka take Gandhara and Taxila' },
      { from: -70, to: 10, rings: [EPUNJAB], note: 'the Kabul valley is lost after Hermaeus; the last Greek kings hold the eastern Punjab' },
    ],
  },
  {
    id: 'indo-scythians',
    name: 'the Indo-Scythians',
    family: 'steppe',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 50,
    summary:
      "These were Saka, pushed south out of Central Asia by the Yuezhi, who came down into Gandhara and Taxila in the early first century BCE under a king called Maues. Azes, the greatest of their kings, struck coins in enormous numbers, and an era counted from his reign was used to date inscriptions in Gandhara for generations. Greek kings won Taxila back for a while in the middle of the century, which is the sort of detail this map is too coarse to show.",
    sources: ['Hanshu 96A', 'Periplus Maris Erythraei 38', 'R. C. Senior, Indo-Scythian Coins and History (2001)'],
    phases: [{ from: -80, to: 19, rings: [GANDHARA], note: 'Maues takes Taxila' }],
  },
  {
    id: 'indo-parthians',
    name: 'the Indo-Parthian kingdom',
    family: 'iranian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 50,
    summary:
      "Gondophares, a prince from the Parthian east, built a kingdom around 20 CE that ran from Sistan and Kandahar to Taxila. He is the King Gundaphorus of the apocryphal Acts of Thomas, which has the apostle sent to build him a palace, and it came as a real surprise when coins and an inscription showed that he existed. His successors lost the Indus country to the Kushans and held on in Sistan and Arachosia for some decades more.",
    sources: ['Acts of Thomas', 'Periplus Maris Erythraei 38', 'Takht-i-Bahi inscription', 'R. C. Senior, Indo-Scythian Coins and History (2001)'],
    phases: [
      { from: 20, to: 59, rings: [SISTAN, ARACHOSIA, KABUL, GANDHARA], note: 'Gondophares rules from Sistan to Taxila' },
      { from: 60, to: 100, rings: [SISTAN, ARACHOSIA], note: 'the Kushans take Kabul and Gandhara' },
    ],
  },
  {
    id: 'yuezhi',
    name: 'the Yuezhi',
    aka: 'probably the Tochari',
    family: 'central-asian',
    kind: 'confederation',
    rank: 2,
    knownFrom: -100,
    summary:
      "The Yuezhi first appear in Chinese records as a strong people of the Gansu corridor. The Xiongnu broke them in the 170s BCE (one Xiongnu ruler had their king's skull made into a drinking cup) and they trekked west, first to the Ili valley and then, pushed on by the Wusun, to the Oxus, where they took Bactria from the Greeks. Strabo lists the Tochari among the nomads who took Bactria, and they were very probably the same people.",
    sources: ['Sima Qian, Shiji 123', 'Hanshu 96A', 'Strabo 11.8.2', 'C. Benjamin, The Yuezhi (2007)'],
    phases: [
      { from: -250, to: -177, rings: [GANSU], note: 'between Dunhuang and the Qilian mountains' },
      { from: -176, to: -133, rings: [SEMIRECHYE], note: 'driven west by the Xiongnu, they take the Ili valley from the Saka' },
      {
        from: -132,
        to: -126,
        rings: [SOGDIA, BACTRIA_N],
        outer: [BACTRIA_SW, BADAKHSHAN],
        note: 'pushed on by the Wusun, they camp north of the Oxus and make Bactria pay tribute',
      },
      { from: -125, to: 29, rings: [BACTRIA], note: 'they settle Bactria on both banks of the Oxus, under five chiefs' },
    ],
  },
  {
    id: 'kushan',
    name: 'the Kushan Empire',
    family: 'central-asian',
    kind: 'empire',
    rank: 1,
    knownFrom: 60,
    summary:
      "One of the five Yuezhi chiefs, Kujula Kadphises, brought the others under him around 30 CE and pushed south over the Hindu Kush, and his successors ruled from the Oxus to the Ganges. Under Kanishka, who came to the throne around 127 CE, the sculptors of Gandhara were carving the Buddha in a style that owes a great deal to Greek and Roman art, and Kushan gold coins were struck to the weight of the Roman aureus. The Sasanians took the western half in the 230s and 240s, and the later Kushan kings ruled a shrinking kingdom in the Punjab.",
    sources: ['Hou Hanshu 88', 'Rabatak inscription', 'Periplus Maris Erythraei 47', 'J. M. Rosenfield, The Dynastic Arts of the Kushans (1967)'],
    phases: [
      { from: 30, to: 59, rings: [BACTRIA], note: 'Kujula Kadphises unites the five Yuezhi chiefs' },
      { from: 60, to: 112, rings: [BACTRIA, KABUL, GANDHARA, EPUNJAB], note: 'over the Hindu Kush into Kabul, Gandhara and the Punjab' },
      {
        from: 113,
        to: 189,
        rings: [BACTRIA, KABUL, GANDHARA, EPUNJAB, DOAB, GANGES],
        note: "Vima Kadphises and Kanishka hold Mathura, and Kanishka's satraps govern down the Ganges as far as Varanasi",
      },
      { from: 190, to: 229, rings: [BACTRIA, KABUL, GANDHARA, EPUNJAB, DOAB], note: "the middle Ganges slips away; Vasudeva's inscriptions come almost all from Mathura" },
      { from: 230, to: 240, rings: [BACTRIA, KABUL, GANDHARA, EPUNJAB, MATHURA], note: 'the Yaudheyas win back the country between the Sutlej and the Yamuna' },
      { from: 241, to: 299, rings: [EPUNJAB, MATHURA], note: 'the Sasanians take Bactria, Kabul and Gandhara' },
      { from: 300, to: 375, rings: [EPUNJAB], note: 'the last Kushan kings, in the Punjab' },
    ],
  },
  {
    id: 'kushano-sasanians',
    name: 'the Kushano-Sasanians',
    family: 'iranian',
    kind: 'kingdom',
    rank: 2,
    summary:
      "After the Sasanians beat the Kushans in the 230s and 240s, they ruled the old Kushan lands south of the Hissar range through princes of their own family, who took the title Kushanshah, king of the Kushans. Shapur I boasted that his rule ran as far as Peshawar. The princes struck coins that mix Kushan designs with Sasanian crowns, and those coins are most of what we know about them.",
    sources: ["Shapur I, inscription at the Ka'ba-ye Zardosht", 'J. Cribb, Numismatic evidence for Kushano-Sasanian chronology (1990)'],
    phases: [{ from: 241, to: 359, rings: [BACTRIA, KABUL, GANDHARA], note: 'Sasanian princes rule the Kushan west' }],
  },
  {
    id: 'kidarites',
    name: 'the Kidarites',
    aka: 'the Kidarite Huns',
    family: 'steppe',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 465,
    summary:
      "The Kidarites were a Hunnic dynasty, named after a king called Kidara, who took Bactria from the Sasanians in the later fourth century and then Gandhara. Priscus, who went with a Roman embassy to Attila, heard about their wars with Persia because the Persians kept asking Constantinople for money to fight them. Persia and the Hephthalites pushed them out of Bactria in the 460s, and their last foothold in Gandhara faded soon after.",
    sources: ['Priscus, History (fragments)', 'Weishu 102', 'M. Alram, Das Antlitz des Fremden (2016)'],
    phases: [
      { from: 360, to: 389, rings: [BACTRIA, SOGDIA], note: 'Kidara and his Huns take Bactria and Sogdia' },
      { from: 390, to: 449, rings: [BACTRIA, SOGDIA, GANDHARA], note: 'south over the passes into Gandhara' },
      { from: 450, to: 467, rings: [BACTRIA_W, SOGDIA, GANDHARA], note: 'the Hephthalites rise in Badakhshan' },
      { from: 468, to: 477, rings: [GANDHARA], note: 'driven from Bactria, they hold on in Gandhara' },
    ],
  },
  {
    id: 'hephthalites',
    name: 'the Hephthalites',
    aka: 'the White Huns',
    family: 'steppe',
    kind: 'empire',
    rank: 1,
    knownFrom: 484,
    summary:
      "The Hephthalites turn up north of the Hindu Kush in the middle of the fifth century (where they came from before that is still argued over), and within a few decades they were the strongest power in Central Asia. In 484 they destroyed a Persian army and killed the shah Peroz, and for years afterwards Persia paid them tribute. Procopius calls them White Huns and says, a little to his own surprise, that unlike other Huns they lived in cities under one king and had laws.",
    sources: ['Procopius, Wars 1.3-4', 'Joshua the Stylite, Chronicle', 'Liangshu 54', 'Weishu 102'],
    phases: [
      { from: 450, to: 467, rings: [BADAKHSHAN], note: 'their first base, on one reading of thin evidence, in the hills of the upper Oxus' },
      { from: 468, to: 508, rings: [BACTRIA], note: 'they take Bactria from the Kidarites' },
      { from: 509, to: 560, rings: [BACTRIA, SOGDIA], outer: [TARIM_W], note: 'Sogdia, and the western Tarim loosely, come under them' },
    ],
  },
  {
    id: 'kangju',
    name: 'Kangju',
    family: 'central-asian',
    kind: 'confederation',
    rank: 2,
    summary:
      "Kangju was a nomad state on the middle Syr Darya, round modern Tashkent and the Karatau hills; the Han histories credit it with 120,000 households and five lesser kings, and it may have held the Sogdian cities in a loose grip. In 36 BCE a Han army stormed the fort the renegade Xiongnu chanyu Zhizhi had built in its lands on the Talas, and the Chinese description of soldiers drawn up there in a 'fish-scale' formation led one scholar to imagine captured Roman legionaries. It's a lovely idea, and hardly anyone now thinks it's true.",
    sources: ['Sima Qian, Shiji 123', 'Hanshu 70', 'Hanshu 96A', 'H. H. Dubs, A Roman City in Ancient China (1957)'],
    phases: [{ from: -150, to: 290, rings: [KANGJU], note: 'Zhang Qian passes through around 128 BCE' }],
  },
  {
    id: 'dayuan',
    name: 'Dayuan',
    family: 'central-asian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "Dayuan is the Chinese name for the Ferghana valley, a rich country of walled towns, vineyards and lucerne fields, famous for its 'heavenly horses' that were said to sweat blood. The emperor Wu wanted those horses badly enough to send an army more than 3,000 kilometres for them, and after one failed campaign the Han besieged the capital in 101 BCE and came home with the horses.",
    sources: ['Sima Qian, Shiji 123', 'Hanshu 61', 'Hanshu 96A'],
    phases: [{ from: -200, to: 600, rings: [FERGHANA], note: 'Zhang Qian finds more than seventy walled towns here' }],
  },
  {
    id: 'wusun',
    name: 'the Wusun',
    family: 'central-asian',
    kind: 'confederation',
    rank: 2,
    summary:
      "The Wusun were horse nomads who took the Ili valley and the shores of Issyk-Kul from the Yuezhi in the 130s BCE. The Han courted them with brides, and the princess Xijun, sent to marry their aged king in 105 BCE, wrote a famous lament about living in a felt tent on meat and mare's milk. They lasted into the fifth century, when raids by the Rouran drove them up into the Pamirs.",
    sources: ['Sima Qian, Shiji 123', 'Hanshu 96B', 'Weishu 102'],
    phases: [{ from: -132, to: 450, rings: [SEMIRECHYE], note: 'with Xiongnu backing they drive the Yuezhi out of the Ili valley' }],
  },
  {
    id: 'tarim-city-states',
    name: 'the Tarim city-states',
    aka: 'part of Serica',
    family: 'central-asian',
    kind: 'city-states',
    rank: 2,
    knownFrom: 100,
    summary:
      "Round the rim of the Taklamakan desert, wherever a river came down from the mountains, there was an oasis kingdom: Kashgar, Khotan, Kucha, Karashahr, Turfan, Loulan and many smaller ones. The Han histories count thirty-six of them at first and more than fifty later, their people spoke Iranian and Tocharian languages, and they paid tribute to whichever great power was strongest at the time. Silk passed through their hands on its way west, which is how Ptolemy, in Roman Alexandria, came to put cities of 'Serica' on his map.",
    sources: ['Hanshu 96', 'Hou Hanshu 88', 'Ptolemy, Geography 6.16', 'V. Hansen, The Silk Road: A New History (2012)'],
    phases: [
      {
        from: -200,
        to: 444,
        rings: [KASHGAR, YARKAND, KHOTAN, NIYA, CHARCHAN, SHANSHAN, KARASHAHR, KUCHA, AKSU, TURFAN],
        note: 'oasis kingdoms round the Taklamakan',
      },
      {
        from: 445,
        to: 449,
        rings: [KASHGAR, YARKAND, KHOTAN, KARASHAHR, KUCHA, AKSU, TURFAN],
        note: 'the Northern Wei conquer Shanshan, with Charchan and the old Niya oasis that it ruled',
      },
      {
        from: 450,
        to: 600,
        rings: [KASHGAR, YARKAND, KHOTAN, KARASHAHR, KUCHA, AKSU],
        note: 'the Northern Liang exiles at Gaochang take Jushi and the whole Turfan oasis',
      },
    ],
  },
  {
    id: 'xiongnu',
    name: 'the Xiongnu',
    family: 'steppe',
    kind: 'empire',
    rank: 1,
    summary:
      "The Xiongnu built the first great empire of the eastern steppe. In 209 BCE Modu killed his father to become chanyu, and within a few years he had crushed the Donghu, driven off the Yuezhi and trapped the founder of the Han dynasty in the hills at Baideng; for two generations afterwards the Han bought peace with silk, grain and princesses. Whether they had anything to do with the Huns who reached Europe five centuries later is still argued over, and the honest answer is that we don't know.",
    sources: ['Sima Qian, Shiji 110', 'Hanshu 94', 'Hou Hanshu 89', 'N. Di Cosmo, Ancient China and Its Enemies (2002)'],
    phases: [
      {
        from: -300,
        to: -207,
        rings: [[[101.0, 42.2], [104.0, 41.8], [107.0, 41.6], [110.0, 42.0], [112.0, 43.5], [111.0, 45.5], [107.0, 46.5], [103.0, 46.0], [100.5, 44.5]]],
        note: 'herders north of the Yinshan, first heard of on the frontier of the Warring States',
      },
      {
        from: -206,
        to: -177,
        rings: [ring(
          XN_SE_EARLY,
          [[117.0, 44.0], [119.0, 45.5], [119.5, 47.0]],
          rev(STEPPE_N),
          [[90.5, 49.5], [91.5, 47.5], [93.0, 45.5], [95.0, 43.0]],
          GANSU_N.slice(1),
        )],
        note: 'Modu crushes the Donghu and takes back the Ordos',
      },
      {
        from: -176,
        to: -128,
        rings: [ring(
          XN_SE_EARLY,
          [[117.0, 44.0], [119.0, 45.5], [119.5, 47.0]],
          rev(STEPPE_N),
          ALTAI_E,
          TIANSHAN.slice(8, 12),
          [[93.5, 40.3]],
          rev(GANSU_S),
        )],
        outer: [TARIM_ALL],
        note: 'the Yuezhi are driven from Gansu; the oasis kingdoms pay tribute',
      },
      {
        from: -127,
        to: -122,
        rings: [ring(
          XN_SE_LATE,
          [[117.0, 44.0], [119.0, 45.5], [119.5, 47.0]],
          rev(STEPPE_N),
          ALTAI_E,
          TIANSHAN.slice(8, 12),
          [[93.5, 40.3]],
          rev(GANSU_S),
        )],
        outer: [TARIM_ALL],
        note: 'the Han take the Ordos and the Hetao; the Hunye and Xiutu kings still hold the Gansu corridor',
      },
      {
        from: -121,
        to: -60,
        rings: [MONGOLIA],
        outer: [TARIM_ALL],
        note: 'the Han take the Gansu corridor in 121 BCE, and after 119 the chanyu keeps his court north of the Gobi',
      },
      { from: -59, to: 47, rings: [MONGOLIA], note: 'civil war in 57 BCE; Huhanye makes terms with the Han and reunites them' },
      {
        from: 48,
        to: 91,
        rings: [MONGOLIA],
        outer: [ORDOS],
        note: 'the Xiongnu split; the Southern chanyu settles inside the Han frontier',
      },
      {
        from: 92,
        to: 155,
        rings: [[[86.5, 43.4], [88.3, 43.7], [90.5, 43.4], [93.0, 43.2], [95.0, 42.6], [96.0, 44.5], [94.0, 46.5], [91.0, 47.0], [88.5, 46.0], [85.5, 46.0], [85.0, 44.6]]],
        outer: [ORDOS],
        note: 'routed by the Han in 89 to 91, the northern remnant holds out round Barkol',
      },
      {
        from: 156,
        to: 216,
        rings: [ORDOS_IN],
        note: 'the northern remnant is gone; the Southern Xiongnu, left in the Ordos as the Han pull back in 140, last until Cao Cao breaks them up in 216',
      },
    ],
  },
  {
    id: 'donghu',
    name: 'the Donghu',
    family: 'steppe',
    kind: 'confederation',
    rank: 3,
    summary:
      "The Donghu, the 'eastern Hu', were herders living east of the Xiongnu, in the grasslands of the upper Liao and along the Khingan range. Sima Qian tells how they asked Modu for his best horse, then for one of his wives, and then for a strip of empty borderland, and how Modu gave up the first two and went to war over the third. From the wreck of the Donghu came the Wuhuan and the Xianbei.",
    sources: ['Sima Qian, Shiji 110', 'Hou Hanshu 90'],
    phases: [{
      from: -350,
      to: -207,
      rings: [[[113.0, 42.6], [116.0, 42.05], [117.0, 42.25], [118.5, 42.2], [121.0, 42.8], [123.0, 44.0], [123.5, 47.0], [121.0, 49.5], [118.0, 49.5], [115.0, 48.0], [113.0, 46.0], [112.0, 43.5]]],
      note: 'first heard of in the fourth century BCE, beyond the northern states of China',
    }],
  },
  {
    id: 'wuhuan',
    name: 'the Wuhuan',
    family: 'steppe',
    kind: 'peoples',
    rank: 3,
    summary:
      "The Wuhuan were one of the two peoples who came out of the wreck of the Donghu, named, the Chinese said, after the Wuhuan mountain where they took refuge. They paid the Xiongnu a tribute of hides until Xiongnu power broke, then served the Han as frontier cavalry, and many of them settled inside the frontier. Cao Cao crushed them at White Wolf Mountain in 207 CE and took their horsemen into his own army.",
    sources: ['Hou Hanshu 90', 'Sanguozhi 30'],
    phases: [{
      from: -206,
      to: 207,
      rings: [[[116.5, 42.3], [118.5, 42.2], [121.0, 42.8], [122.5, 43.8], [121.5, 45.5], [119.0, 45.5], [117.0, 44.0]]],
      note: 'survivors of the Donghu, on the Xilamuren and the Laoha',
    }],
  },
  {
    id: 'xianbei',
    name: 'the Xianbei',
    family: 'steppe',
    kind: 'confederation',
    rank: 2,
    summary:
      "The Xianbei, the other heirs of the Donghu, lived along the Khingan range until the Han and their allies broke the northern Xiongnu around 90 CE. Then they moved west onto the Mongolian plateau, and the Hou Hanshu says more than 100,000 Xiongnu households took the Xianbei name. Under Tanshihuai, from about 156 to 181, they formed a huge confederation that raided all along the Han frontier, and several of the dynasties that later ruled north China, the Northern Wei among them, were Xianbei.",
    sources: ['Hou Hanshu 90', 'Sanguozhi 30', 'Weishu 1'],
    phases: [
      { from: -206, to: 92, rings: [KHINGAN], note: 'in the Khingan, after the fall of the Donghu' },
      {
        from: 93,
        to: 155,
        rings: [ring(
          [[95.0, 42.6], [96.0, 44.5], [94.0, 46.5], [91.0, 47.0], [90.5, 49.5]],
          STEPPE_N,
          rev(KHINGAN.slice(0, 6)),
          [[117.0, 44.0]],
          rev(GOBI),
        )],
        note: 'they move west into the old Xiongnu lands',
      },
      {
        from: 156,
        to: 329,
        rings: [ring(ALTAI_E, TIANSHAN.slice(8, 12), GOBI.slice(1), [[117.0, 44.0]], KHINGAN.slice(0, 7), rev(STEPPE_N))],
        note: "Tanshihuai's confederation, and the scattered Xianbei after him",
      },
    ],
  },
  {
    id: 'dingling',
    name: 'the Dingling',
    family: 'steppe',
    kind: 'peoples',
    rank: 3,
    summary:
      "The Dingling lived north of the Xiongnu, in the forest and steppe round Lake Baikal, and Modu made them his subjects around 200 BCE. They took their chance whenever the Xiongnu weakened, raiding them in 71 BCE and again in the 80s CE. Later Chinese writers call their descendants the Gaoche, the 'high carts', after their big-wheeled wagons.",
    sources: ['Sima Qian, Shiji 110', 'Hanshu 94', 'Weishu 103'],
    phases: [{
      from: -250,
      to: 399,
      rings: [[[100.0, 51.0], [102.0, 51.0], [105.0, 51.6], [107.5, 52.3], [110.0, 52.5], [110.5, 55.5], [106.0, 57.0], [101.0, 55.5], [99.0, 53.0]]],
      note: 'round Lake Baikal and the Angara',
    }],
  },
  {
    id: 'rouran',
    name: 'the Rouran',
    family: 'steppe',
    kind: 'empire',
    rank: 2,
    summary:
      "The Rouran grew up north of the Gobi in the fourth century, and in 402 their leader Shelun took the title khagan, which later steppe rulers kept using, from the Türks to the heirs of Chinggis Khan. For a century and a half they were the great rival of the Northern Wei across the Gobi, and they held the Turfan oasis as a tributary. In 552 their own subjects the Türks, who had worked iron for them, rose in revolt, and within a few years the Rouran were gone.",
    sources: ['Weishu 103', 'Beishi 98', 'Zhoushu 50'],
    phases: [
      {
        from: 330,
        to: 401,
        rings: [[[101.0, 46.0], [105.0, 45.0], [110.0, 45.5], [113.0, 47.0], [112.5, 49.5], [108.0, 50.5], [103.0, 49.5], [100.5, 48.0]]],
        note: 'a growing confederation on the Mongolian plateau',
      },
      {
        from: 402,
        to: 555,
        rings: [ring(ALTAI_E, TIANSHAN.slice(8, 12), GOBI.slice(1), [[117.0, 44.0]], KHINGAN.slice(0, 7), rev(STEPPE_N))],
        note: 'Shelun takes the title khagan',
      },
    ],
  },
];

export const places: WorldPlace[] = [
  {
    id: 'bactra',
    at: [66.9, 36.76],
    names: [{ name: 'Bactra' }],
    rank: 1,
    kind: 'city',
    modern: 'Balkh, Afghanistan',
    knownFrom: -440,
    note: 'Capital of Bactria under the Persians, the Greeks and the Kushans; the Arabs later called it the mother of cities.',
  },
  {
    id: 'maracanda',
    at: [66.98, 39.67],
    names: [{ name: 'Maracanda' }],
    spans: [[-600, null]],
    rank: 1,
    kind: 'city',
    modern: 'Samarkand (Afrasiab), Uzbekistan',
    knownFrom: -329,
    note: 'The walled city of the Sogdians, where Alexander killed his friend Cleitus in a drunken quarrel in 328 BCE.',
  },
  {
    id: 'bukhara',
    at: [64.42, 39.78],
    names: [{ name: 'Bukhara' }],
    spans: [[-300, null]],
    rank: 2,
    kind: 'city',
    modern: 'Bukhara, Uzbekistan',
    note: 'The oasis town of the lower Zarafshan; its citadel goes back at least to the last centuries BCE.',
  },
  {
    id: 'alexandria-eschate',
    at: [69.62, 40.28],
    names: [{ name: 'Alexandria Eschate' }],
    spans: [[-329, null]],
    rank: 2,
    kind: 'city',
    modern: 'Khujand, Tajikistan',
    knownFrom: -329,
    note: "'Alexandria the Furthest', founded by Alexander on the Jaxartes in 329 BCE to watch the Saka across the river.",
  },
  {
    id: 'ai-khanoum',
    at: [69.42, 37.17],
    names: [{ name: 'Ai-Khanoum' }],
    spans: [[-300, -145]],
    rank: 2,
    kind: 'city',
    modern: 'Ai-Khanoum, Afghanistan',
    note: 'A Greek city on the Oxus, perhaps Alexandria on the Oxus, with a theatre, a gymnasium and Delphic maxims carved in stone. Nomads sacked it around 145 BCE.',
  },
  {
    id: 'merv',
    at: [62.18, 37.66],
    names: [
      { name: 'Margu' },
      { name: 'Antiochia Margiana', from: -290, note: 'Antiochus I rebuilt it and gave it his name, Pliny says' },
    ],
    spans: [[-550, null]],
    rank: 1,
    kind: 'city',
    modern: 'Merv, Turkmenistan',
    knownFrom: -290,
    note: 'The great oasis city of the Murghab; the Parthians settled Roman prisoners from Carrhae here in 53 BCE.',
  },
  {
    id: 'termez',
    at: [67.22, 37.25],
    names: [{ name: 'Termez' }],
    spans: [[-250, null]],
    rank: 3,
    kind: 'city',
    modern: 'Termez, Uzbekistan',
    note: 'A crossing of the Oxus that grew into a Kushan city of Buddhist monasteries.',
  },
  {
    id: 'tillya-tepe',
    at: [65.79, 36.69],
    names: [{ name: 'Tillya Tepe' }],
    spans: [[1, 50]],
    rank: 3,
    kind: 'site',
    modern: 'Tillya Tepe, near Sheberghan, Afghanistan',
    note: 'Six nomad graves of the early first century CE packed with gold, one of them holding a gold coin of the emperor Tiberius.',
  },
  {
    id: 'surkh-kotal',
    at: [68.61, 36.04],
    names: [{ name: 'Surkh Kotal' }],
    spans: [[130, 300]],
    rank: 3,
    kind: 'sanctuary',
    modern: 'Surkh Kotal, Afghanistan',
    note: 'A Kushan dynastic temple on a hilltop, with a long inscription in the Bactrian language written in Greek letters.',
  },
  {
    id: 'kapisa',
    at: [69.29, 35.01],
    names: [{ name: 'Kapisa' }],
    spans: [[-500, null]],
    rank: 2,
    kind: 'city',
    modern: 'Begram, Afghanistan',
    knownFrom: 77,
    note: 'A Kushan royal city; two sealed storerooms here held Roman glass and bronzes, Indian ivories and Chinese lacquer side by side.',
  },
  {
    id: 'taxila',
    at: [72.82, 33.74],
    names: [{ name: 'Taxila' }],
    spans: [[-550, null]],
    rank: 1,
    kind: 'city',
    modern: 'Taxila, Pakistan',
    knownFrom: -326,
    note: 'The great city of Gandhara, which welcomed Alexander in 326 BCE; Greek, Saka, Parthian and Kushan kings all held it in turn.',
  },
  {
    id: 'sirkap',
    at: [72.84, 33.76],
    names: [{ name: 'Sirkap' }],
    spans: [[-180, 100]],
    rank: 3,
    kind: 'city',
    modern: 'Sirkap, Taxila, Pakistan',
    note: 'The new city the Indo-Greeks laid out at Taxila on a Greek street grid, lived in by Saka and Parthian kings after them.',
  },
  {
    id: 'pushkalavati',
    at: [71.73, 34.17],
    names: [{ name: 'Pushkalavati' }],
    rank: 2,
    kind: 'city',
    modern: 'Charsadda, Pakistan',
    knownFrom: -327,
    note: 'The old capital of Gandhara, which the Greeks called Peukelaotis.',
  },
  {
    id: 'purushapura',
    at: [71.57, 34.01],
    names: [{ name: 'Purushapura' }],
    spans: [[-150, null]],
    rank: 1,
    kind: 'city',
    modern: 'Peshawar, Pakistan',
    note: "Kanishka's capital, whose great stupa amazed Chinese pilgrims for centuries afterwards.",
  },
  {
    id: 'kashgar',
    at: [75.99, 39.47],
    names: [{ name: 'Kashgar' }],
    rank: 2,
    kind: 'city',
    modern: 'Kashgar (Kashi), China',
    note: 'The westernmost of the Tarim oases, where the roads from Ferghana and over the Pamirs came down. The Han called it Shule.',
  },
  {
    id: 'yarkand',
    at: [77.24, 38.42],
    names: [{ name: 'Yarkand' }],
    rank: 3,
    kind: 'city',
    modern: 'Yarkand (Shache), China',
    note: 'The oasis the Han called Shache, whose king Xian made himself master of the southern Tarim for a while in the 40s and 50s CE.',
  },
  {
    id: 'khotan',
    at: [79.83, 37.07],
    names: [{ name: 'Khotan' }],
    rank: 2,
    kind: 'city',
    modern: 'Yotkan, near Hotan, China',
    note: 'A Buddhist kingdom famous for the jade of its rivers, which was reaching China long before the Han. The Han called it Yutian.',
  },
  {
    id: 'cadota',
    at: [82.72, 37.97],
    names: [{ name: 'Cadota' }],
    spans: [[-100, 370]],
    rank: 3,
    kind: 'city',
    modern: 'Niya ruins, China',
    note: 'An oasis town of the Shanshan kingdom, left to the sand in the fourth century. Its hundreds of wooden tablets in Kharoshthi script are an archive of everyday life.',
  },
  {
    id: 'loulan',
    at: [89.92, 40.52],
    names: [{ name: 'Loulan' }],
    spans: [[-176, 350]],
    rank: 2,
    kind: 'city',
    modern: 'Loulan ruins, China',
    note: 'The walled town by Lop Nur; the Han renamed its kingdom Shanshan in 77 BCE, and the town, later a Chinese garrison, was abandoned in the fourth century.',
  },
  {
    id: 'kucha',
    at: [82.96, 41.72],
    names: [{ name: 'Kucha' }],
    rank: 2,
    kind: 'city',
    modern: 'Kuqa, China',
    note: 'The largest of the oasis kingdoms on the northern road, whose people later wrote the Tocharian B language. The Han called it Qiuci.',
  },
  {
    id: 'karashahr',
    at: [86.57, 42.06],
    names: [{ name: 'Karashahr' }],
    rank: 3,
    kind: 'city',
    modern: 'Yanqi, China',
    note: "The kingdom the Han called Yanqi, on the road between Turfan and Kucha; its fall in 94 CE crowned Ban Chao's campaigns.",
  },
  {
    id: 'jiaohe',
    at: [89.06, 42.95],
    names: [{ name: 'Jiaohe' }],
    spans: [[-200, null]],
    rank: 3,
    kind: 'city',
    modern: 'Yarkhoto, near Turpan, China',
    note: 'Capital of the kingdom of Jushi, built on a narrow island of loess between two river gorges.',
  },
  {
    id: 'gaochang',
    at: [89.53, 42.85],
    names: [{ name: 'Gaochang' }],
    spans: [[-48, null]],
    rank: 2,
    kind: 'city',
    modern: 'Gaochang ruins, near Turpan, China',
    note: 'A Han military colony from 48 BCE that grew into the chief town of the Turfan oasis, and in the fifth century the capital of a Chinese-ruled kingdom.',
  },
  {
    id: 'stone-tower',
    at: [75.23, 37.77],
    names: [{ name: 'the Stone Tower' }],
    rank: 3,
    kind: 'site',
    modern: 'uncertain; Tashkurgan, China, is one guess',
    knownFrom: 100,
    note: "Ptolemy's Stone Tower, a landmark on the road the agents of a merchant called Maes Titianus took on their way to the Seres. Nobody knows where it was, and this marker is only one of the guesses.",
  },
  {
    id: 'issyk',
    at: [77.45, 43.33],
    names: [{ name: 'Issyk' }],
    spans: [[-400, -200]],
    rank: 3,
    kind: 'site',
    modern: 'Esik, Kazakhstan',
    note: "A Saka burial mound where a young warrior lay in clothes sewn with thousands of gold plaques, the 'Golden Man' of Kazakhstan.",
  },
  {
    id: 'pazyryk',
    at: [88.1, 50.75],
    names: [{ name: 'Pazyryk' }],
    spans: [[-400, -250]],
    rank: 3,
    kind: 'site',
    modern: 'Pazyryk valley, Altai, Russia',
    note: 'Frozen nomad tombs that kept tattooed bodies, felt hangings and the oldest knotted-pile carpet known.',
  },
  {
    id: 'arzhan',
    at: [93.65, 52.07],
    names: [{ name: 'Arzhan' }],
    spans: [[-800, -600]],
    rank: 3,
    kind: 'site',
    modern: 'Arzhan, Tuva, Russia',
    note: 'Royal mounds from the very start of the Scythian world. Arzhan 2, built in the seventh century BCE, held a couple buried with some 5,700 gold objects.',
  },
  {
    id: 'longcheng',
    at: [102.6, 47.5],
    names: [{ name: 'Longcheng' }],
    spans: [[-200, 91]],
    rank: 2,
    kind: 'sanctuary',
    modern: 'central Mongolia, exact site unknown',
    note: "The 'Dragon City' where the Xiongnu chiefs gathered each summer to sacrifice to heaven, earth and their ancestors. We don't know where it was, and this marker is a guess in the Orkhon country.",
  },
  {
    id: 'ivolga',
    at: [107.3, 51.75],
    names: [{ name: 'Ivolga' }],
    spans: [[-200, -1]],
    rank: 3,
    kind: 'fort',
    modern: 'Ivolga, near Ulan-Ude, Russia',
    note: 'A walled Xiongnu town on the Selenga, with underfloor heating and fields of millet, a good reminder that the Xiongnu farmed and built as well as herded.',
  },
  {
    id: 'noin-ula',
    at: [106.08, 48.9],
    names: [{ name: 'Noin-Ula' }],
    spans: [[-50, 50]],
    rank: 3,
    kind: 'site',
    modern: 'Noyon Uul, Mongolia',
    note: 'Xiongnu royal tombs whose frozen chambers kept Chinese silks, a Han lacquer cup dated 2 BCE and woollen hangings embroidered with faces that look Greek, probably made in Bactria.',
  },
];

export const checks: WorldCheck[] = [
  { year: -500, at: [63.0, 43.5], expect: 'massagetae', why: 'the desert east of the Aral, Massagetae country in Herodotus’ day' },
  { year: -450, at: [75.0, 45.0], expect: 'saka', why: 'Semirechye, south of Lake Balkhash, the heart of the eastern Saka' },
  { year: -300, at: [60.6, 41.6], expect: 'chorasmia', why: 'Khwarazm under its own kings after Alexander' },
  { year: -200, at: [66.9, 36.76], expect: 'greco-bactria', why: 'Bactra, capital of Euthydemus, besieged by Antiochus III a few years before' },
  { year: -200, at: [66.98, 39.67], expect: 'greco-bactria', why: 'Maracanda still inside the Greek kingdom' },
  { year: -150, at: [66.98, 39.67], expect: 'sogdia', why: 'Sogdia free of the Greek kings and not yet overrun by the Yuezhi' },
  { year: -135, at: [66.9, 36.76], expect: 'greco-bactria', why: 'the last Greek kings hold on round Bactra' },
  { year: -160, at: [77.5, 43.5], expect: 'yuezhi', why: 'the Yuezhi in the Ili valley after the Xiongnu drove them from Gansu' },
  { year: -129, at: [67.3, 37.9], expect: 'yuezhi', why: 'Zhang Qian finds the Yuezhi court north of the Oxus' },
  { year: -100, at: [77.5, 43.5], expect: 'wusun', why: 'the Wusun hold the Ili valley' },
  { year: -100, at: [69.2, 41.4], expect: 'kangju', why: 'Chach, in Kangju’s country on the middle Syr Darya' },
  { year: -125, at: [100.45, 38.93], expect: 'xiongnu', why: 'Zhangye in the Gansu corridor, still Xiongnu until the Hunye king goes over to the Han in 121 BCE' },
  { year: 130, at: [83.02, 25.38], expect: 'kushan', why: 'Sarnath, where a Bodhisattva is dated to the third year of Kanishka under his satraps' },
  { year: -150, at: [72.84, 33.75], expect: 'indo-greeks', why: 'Taxila under Menander and the Indo-Greeks' },
  { year: -40, at: [72.84, 33.75], expect: 'indo-scythians', why: 'Taxila under Azes' },
  { year: 40, at: [72.84, 33.75], expect: 'indo-parthians', why: 'Taxila under Gondophares and his heirs' },
  { year: 150, at: [72.84, 33.75], expect: 'kushan', why: 'Taxila inside the Kushan empire under Kanishka’s successors' },
  { year: 1, at: [66.9, 36.76], expect: 'yuezhi', why: 'Bactra under the five Yuezhi chiefs, a generation before Kujula' },
  { year: 420, at: [71.57, 34.01], expect: 'kidarites', why: 'Purushapura under the Kidarite Huns' },
  { year: 500, at: [66.9, 36.76], expect: 'hephthalites', why: 'Bactra at the height of Hephthalite power, after they killed Peroz' },
  { year: 50, at: [79.9, 37.1], expect: 'tarim-city-states', why: 'Khotan in the years when the Han had lost the Western Regions' },
  { year: -190, at: [103.0, 47.0], expect: 'xiongnu', why: 'the Orkhon country at the heart of Modu’s empire' },
  { year: -250, at: [118.0, 45.0], expect: 'donghu', why: 'the eastern grasslands before Modu destroyed the Donghu' },
  { year: 170, at: [105.0, 47.5], expect: 'xianbei', why: 'central Mongolia under Tanshihuai' },
  { year: 450, at: [103.0, 47.0], expect: 'rouran', why: 'central Mongolia under the Rouran khagans' },
];
