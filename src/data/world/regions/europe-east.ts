// europe-east. rules in docs/content/WORLD.md, voice in docs/content/VOICE.md
//
// the Balkans, Greece and the Aegean, Anatolia, the Black Sea and its shores, the
// Caucasus, the Pontic steppe and eastern Europe. frontiers are written once as
// lines and shared, so neighbors meet instead of overlapping. lines marked
// "as near-east draws it" are copied point for point from near-east.ts, so the two
// modules meet exactly where their polities touch

import type { WorldCheck, WorldPlace, WorldPolity } from '../types';

type Pt = [number, number];

/** join runs of points into one outline, dropping the repeat where a run starts on the last run's end */
function ring(...runs: Pt[][]): Pt[] {
  const out: Pt[] = [];
  for (const run of runs) {
    for (const p of run) {
      const last = out[out.length - 1];
      if (!last || last[0] !== p[0] || last[1] !== p[1]) out.push([p[0], p[1]]);
    }
  }
  const first = out[0];
  const end = out[out.length - 1];
  if (out.length > 1 && first[0] === end[0] && first[1] === end[1]) out.pop();
  return out;
}
const rev = (run: Pt[]): Pt[] => [...run].reverse();

// ---------------------------------------------------------------- shared with near-east

// out at sea along the south shore of the Black Sea, the Bosporus to Batumi (as near-east draws it)
const PONTUS_S: Pt[] = [[29.13, 41.25], [30.5, 41.45], [32.0, 41.75], [34.0, 42.25], [35.2, 42.3], [36.5, 41.6], [38.0, 41.25], [39.7, 41.25], [41.2, 41.55]];
// Cilicia, Lycia and the Aegean at sea, east to west and north to the Hellespont (as near-east draws it).
// it runs west of Rhodes, Kos, Samos, Chios and Lesbos, so the islands fall on the Asian side
const MED_N: Pt[] = [
  [35.9, 36.75], [35.5, 36.45], [34.6, 36.6], [33.9, 36.2], [32.8, 35.9], [31.8, 36.4], [30.7, 36.6], [30.4, 36.2], [29.8, 36.05], [28.5, 35.7],
  [27.5, 35.8], [26.8, 36.6], [26.5, 37.3], [25.85, 37.45], [25.9, 38.0], [25.75, 38.6], [25.75, 39.3], [25.9, 39.9], [26.19, 40.02],
];
// up the Dardanelles, across the Sea of Marmara and up the Bosporus (as near-east draws it)
const STRAITS: Pt[] = [[26.19, 40.02], [26.37, 40.14], [26.55, 40.28], [26.67, 40.38], [26.85, 40.45], [27.5, 40.6], [28.5, 40.8], [28.95, 40.95], [29.02, 41.05], [29.05, 41.1], [29.07, 41.15], [29.12, 41.22], [29.13, 41.25]];
// the Halys from the sea upstream, as near-east draws the Median frontier of 585 BCE
const HALYS: Pt[] = [[36.0, 42.0], [35.9, 41.75], [34.5, 41.1], [33.7, 40.4], [33.6, 39.6]];
// Que, the Cilician plain, from the sea round its Taurus edge to the Amanus (as near-east draws it)
const QUE: Pt[] = [[35.9, 36.75], [35.5, 36.45], [34.6, 36.6], [34.15, 36.4], [34.2, 36.75], [34.35, 37.05], [34.9, 37.35], [35.6, 37.45], [36.2, 37.35], [36.45, 37.2], [36.25, 36.95]];

// ---------------------------------------------------------------- Anatolia before the Persians

// the Asian shore at sea, south to north, threaded between the mainland and the islands
// (Rhodes, Kos, Samos, Chios, Lesbos stay outside), from Lycia to the Hellespont
const ASIA_W: Pt[] = [
  [29.0, 36.45], [28.6, 36.5], [28.15, 36.52], [27.82, 36.53], [27.65, 36.63], [27.3, 36.66], [27.42, 36.88], [27.18, 36.97], [27.08, 37.25],
  [27.12, 37.45], [27.06, 37.63], [27.08, 37.69], [27.15, 37.76], [26.95, 37.95], [26.55, 38.1], [26.22, 38.3], [26.27, 38.55], [26.33, 38.72],
  [26.6, 38.8], [26.7, 39.0], [26.62, 39.35], [26.25, 39.44], [26.0, 39.45], [26.02, 39.6], [26.13, 39.85], [26.19, 40.02],
];
// the landward edge of the Greek cities of Asia, Pitane south to Priene: Aeolis and Ionia
const GR_ASIA_IN: Pt[] = [[26.95, 39.05], [27.15, 38.95], [27.2, 38.7], [27.35, 38.5], [27.4, 38.25], [27.45, 38.0], [27.5, 37.8], [27.55, 37.58]];
// the Dorian and Milesian peninsulas cut off from Caria, south to north: Cnidus, Halicarnassus, Miletus
const GR_CARIA: Pt[] = [[28.08, 36.6], [28.1, 36.75], [28.03, 36.85], [27.6, 37.0], [27.55, 37.12], [27.55, 37.22], [27.45, 37.32], [27.45, 37.48], [27.55, 37.58]];
// the Maeander, Lydia's southern edge against Caria, downstream to upstream
const MAEANDER: Pt[] = [[27.55, 37.58], [28.0, 37.85], [28.6, 37.88], [29.15, 37.8]];
// Phrygia's western edge against Mysia and Lydia, north to south
const PHRYG_W: Pt[] = [[29.4, 39.7], [29.35, 38.65], [29.2, 38.25], [29.15, 37.8]];
// Phrygia's southern edge against Pisidia and Lycaonia's hills, west to east
const PHRYG_S: Pt[] = [[29.15, 37.8], [29.6, 37.6], [30.4, 37.75], [31.2, 37.9], [32.2, 37.7], [33.3, 37.8]];
// Phrygia's northern edge against Mysia, the Bithynian Thracians and Paphlagonia, west to east
const PHRYG_N: Pt[] = [[29.4, 39.7], [29.8, 40.1], [30.3, 40.25], [31.0, 40.35], [32.0, 40.45], [33.0, 40.5], [33.7, 40.4]];
// Tabal's western edge on the plateau, from the Halys bend south to the Taurus
const TABAL_W: Pt[] = [[34.3, 38.98], [33.35, 38.45], [33.3, 37.8]];
// the Taurus above Rough Cilicia, from the coast west of Coracesium to the edge of the plain
const CILICIA_TAURUS: Pt[] = [[31.95, 36.3], [32.1, 36.75], [32.6, 36.95], [33.3, 37.05], [33.9, 37.12], [34.35, 37.05]];
// Lycia's landward border, from the sea at the Indus (Dalaman) mouth round to Phaselis
const LYCIA_N: Pt[] = [[28.75, 36.55], [28.85, 36.85], [29.25, 37.0], [29.75, 36.95], [30.15, 36.85], [30.45, 36.75], [30.6, 36.6], [30.75, 36.5]];
// Caria's eastern edge against Phrygia and the Kibyratis
const CARIA_E: Pt[] = [[29.15, 37.8], [29.3, 37.35], [29.25, 37.0]];

const R_LYCIA = ring(LYCIA_N, [[30.4, 36.15], [29.8, 36.05], [29.2, 36.25], [28.9, 36.45]]);
const R_CARIA = ring(MAEANDER, CARIA_E.slice(1), rev(LYCIA_N.slice(0, 3)), [[28.6, 36.5], [28.15, 36.52]], GR_CARIA);
const R_HILAKKU = ring(CILICIA_TAURUS, QUE.slice(4, 6).reverse(), [[34.15, 36.4], [33.9, 36.2], [32.8, 35.9]]);
const R_QUE = ring(QUE);
const R_TABAL = ring(TABAL_W, [[33.6, 37.35], [34.4, 37.25], [35.2, 37.5], [35.8, 37.75], [36.6, 38.2], [36.5, 38.9], [35.9, 39.2], [35.0, 39.05]]);
// the plateau east of the Halys after Tabal, Mazaca's country and the Halys bend, out to the Euphrates
const R_CAPPADOCIANS = ring(
  [[33.6, 39.6], [33.7, 40.4], [34.5, 41.1], [35.0, 40.95], [36.0, 40.9], [36.6, 41.2], [37.4, 40.95], [38.2, 40.45], [38.9, 40.0], [38.8, 39.4], [38.6, 38.3], [38.5, 38.02]],
  [[37.3, 37.95], [36.6, 38.2], [35.8, 37.75], [35.2, 37.5], [34.4, 37.25], [33.9, 37.12], [33.3, 37.8], [33.35, 38.45], [34.3, 38.98]],
);
// Melid round Arslantepe, between the Taurus and the Euphrates
const R_MELID = ring([[37.3, 37.95], [37.6, 38.6], [38.0, 39.0], [38.6, 39.0], [38.85, 38.7], [38.6, 38.3], [38.5, 38.02]]);
// the Phrygian heartland on the Sangarius and the Porsuk, round Gordion and Midas City
const R_PHRYGIA_CORE = ring([[30.2, 39.3], [30.4, 39.9], [31.5, 40.15], [32.6, 40.05], [33.2, 39.6], [32.8, 39.1], [31.8, 38.85], [30.7, 38.85]]);
const R_PHRYGIA = ring(PHRYG_N, HALYS.slice(4), TABAL_W, rev(PHRYG_S), rev(PHRYG_W.slice(1)));
// the Heraclid kingdom: Sardis and the Hermus valley under Tmolus and Sipylus
const R_LYDIA_1 = ring([[27.4, 38.75], [27.9, 38.95], [28.5, 38.9], [28.9, 38.6], [28.6, 38.25], [28.1, 38.15], [27.6, 38.2], [27.4, 38.5]]);
// Lydia proper from the Mysian hills to the Maeander, behind the Greek coast
const LYDIA_N: Pt[] = [[26.95, 39.05], [27.6, 39.15], [28.3, 39.15], [28.9, 38.95]];
const R_LYDIA_2 = ring(LYDIA_N, PHRYG_W.slice(1), rev(MAEANDER), rev(GR_ASIA_IN));
// Bithynia's landward edge, from the Gulf of Cius round to the coast east of the Sangarius mouth
const BITH_IN: Pt[] = [[28.6, 40.6], [28.85, 40.42], [29.1, 40.3], [29.6, 40.25], [30.2, 40.35], [30.6, 40.6], [30.75, 40.95], [30.8, 41.3]];
// the same edge while Lysimachus held Nicaea, Cius and the Ascanian lake, before 281 BCE
const BITH_IN_E: Pt[] = [[28.6, 40.6], [28.85, 40.47], [29.15, 40.47], [29.4, 40.58], [29.8, 40.6], [30.05, 40.5], [30.2, 40.35], [30.6, 40.6], [30.75, 40.95], [30.8, 41.3]];
// Prusias I's southern edge, from the sea by the Rhyndacus mouth past Olympus, Myrleia and Prusa inside
const PRUSIAS_S: Pt[] = [[28.4, 40.5], [28.4, 40.4], [29.0, 40.05], [29.5, 39.9]];
// the landward edge of the Greek towns on the Asian shore of the Hellespont and the Propontis, Lampsacus to Cyzicus
const PROP_ASIA_IN: Pt[] = [[26.64, 40.26], [26.8, 40.28], [27.0, 40.3], [27.3, 40.3], [27.5, 40.28], [27.75, 40.3], [27.95, 40.3], [28.1, 40.36], [28.12, 40.4]];
// Alyattes's Lydia: Mysia and the Troad, Phrygia to the Halys, but not the Greek coast, the Greek towns of the Propontis or Caria
const R_LYDIA_4 = ring(
  ASIA_W.slice(19),
  STRAITS.slice(1, 3),
  PROP_ASIA_IN,
  BITH_IN.slice(0, 6),
  PHRYG_N.slice(3),
  HALYS.slice(4),
  TABAL_W,
  rev(PHRYG_S),
  rev(MAEANDER).slice(1),
  rev(GR_ASIA_IN),
);
// Heraclea Pontica's land among the Mariandyni, from the Bithynian edge to the Parthenius
const HERACLEA_IN: Pt[] = [[30.8, 41.3], [30.75, 40.95], [31.2, 40.8], [31.8, 40.95], [32.3, 41.3], [32.45, 41.6], [32.6, 41.95]];
// the landward edge of Sinope's peninsula, west to east
const SINOPE_IN: Pt[] = [[34.75, 41.95], [35.0, 41.8], [35.3, 41.9]];
// Croesus's Lydia: everything west of the Halys but Lycia and Cilicia, the Greek cities of the Aegean
// coast included, though not Heraclea and Sinope on the Black Sea
const R_LYDIA_5 = ring(
  PONTUS_S.slice(0, 2),
  HERACLEA_IN,
  [[34.0, 42.25]],
  SINOPE_IN,
  HALYS,
  TABAL_W,
  rev(CILICIA_TAURUS).slice(1),
  MED_N.slice(5, 7),
  rev(LYCIA_N),
  ASIA_W.slice(1),
  STRAITS.slice(1),
);
// the raiders' Anatolia: the lower Halys and Sinope, where Herodotus says they settled
const R_CIMMERIAN_ANATOLIA = ring([[34.0, 42.25]], SINOPE_IN, [[36.0, 42.0], [36.5, 41.6], [36.6, 41.2], [36.0, 40.9], [35.0, 40.95], [34.3, 41.3], [34.0, 41.7]]);
// the lands they raided, from the Halys to the Aegean
const OUT_CIMMERIAN_RAIDS = ring([[29.0, 41.0], [31.0, 41.0], [33.0, 41.3], [34.3, 41.3], [35.0, 40.95], [36.0, 40.9], [36.5, 39.0], [35.8, 37.75], [33.3, 37.8], [30.4, 37.75], [28.0, 37.85], [27.4, 38.4], [27.2, 39.1], [27.5, 40.2], [28.5, 40.5]]);

// ---------------------------------------------------------------- the Greek world

// the mainland's northern edge in the west, from the Ambracian gulf to the Pindus, Ambracia inside
const GR_N_W: Pt[] = [[20.55, 38.97], [20.85, 38.98], [20.95, 39.25], [21.2, 39.3], [21.35, 39.4]];
// the same edge with Ambracia left out, for the years it belonged to the kings of Epirus
const GR_N_W_AMBR: Pt[] = [[20.55, 38.97], [20.85, 38.98], [21.15, 38.98], [21.3, 39.1], [21.35, 39.4]];
const R_AMBRACIA = ring(GR_N_W.slice(1), rev(GR_N_W_AMBR).slice(1, 3));
// Thessaly's western and northern edge, down the Pindus and along Olympus to the sea at Tempe
const PINDUS_OLYMPUS: Pt[] = [[21.35, 39.4], [21.2, 39.8], [21.25, 40.0], [21.6, 40.0], [22.0, 40.05], [22.35, 40.1], [22.7, 40.0]];
// Thessaly's southern edge along Othrys, to the mouth of the Pagasetic gulf
const THESS_S: Pt[] = [[21.35, 39.4], [21.7, 39.15], [22.2, 39.05], [22.6, 39.0], [22.85, 39.0], [23.02, 39.04]];
// Thessaly's coast at sea, from Tempe round Magnesia
const THESS_SEA: Pt[] = [[22.7, 40.0], [22.9, 39.8], [23.15, 39.55], [23.35, 39.3], [23.38, 39.1], [23.02, 39.04]];
// at sea south of Chalcidice and across the north Aegean to the Hellespont, Lemnos and Imbros inside
const N_AEGEAN: Pt[] = [[22.7, 40.0], [23.4, 39.85], [23.9, 39.88], [24.45, 40.05], [24.8, 40.35], [25.3, 40.3], [25.7, 40.32], [26.05, 40.3], [26.12, 40.12], [26.19, 40.02]];
// the same before Miltiades took Lemnos around 500 BCE, leaving Lemnos and Imbros to their older peoples
const N_AEGEAN_EARLY: Pt[] = [[22.7, 40.0], [23.4, 39.85], [23.9, 39.88], [24.45, 40.05], [24.85, 39.75], [25.5, 39.7]];
// round Crete and the Peloponnese at sea, from Karpathos back up past the Ionian islands
const GR_SOUTH_SEA: Pt[] = [[27.6, 35.3], [26.6, 34.8], [24.0, 34.7], [23.3, 35.2], [22.8, 36.1], [21.7, 36.6], [20.7, 37.6], [20.3, 38.2], [20.4, 38.75]];
// the base of Chalcidice, from the Thermaic gulf to the Strymonic gulf
const GR_CHALC: Pt[] = [[22.93, 40.48], [23.25, 40.55], [23.55, 40.6], [23.8, 40.62], [23.92, 40.68]];
// the landward edge of the Greek towns on the Thracian coast, Amphipolis to Aenus
const TC_IN: Pt[] = [[23.7, 40.78], [23.85, 40.88], [24.1, 40.92], [24.4, 41.0], [24.75, 41.0], [25.0, 41.03], [25.5, 41.0], [25.9, 40.95], [26.1, 40.85], [26.35, 40.62]];
// the neck of the Thracian Chersonese, the Gallipoli peninsula
const CHERS_NECK: Pt[] = [[26.6, 40.62], [26.78, 40.55], [26.92, 40.5]];
// the landward edge of the Greek towns on the north shore of the Propontis, Cardia to the Bosporus
const PROP_IN: Pt[] = [[26.78, 40.55], [26.95, 40.65], [27.3, 40.85], [27.7, 41.05], [28.1, 41.15], [28.6, 41.2], [28.95, 41.25], [29.05, 41.3]];
// the landward and seaward edges of the Greek towns on the west coast of the Black Sea, Apollonia to Histria
const WP_IN: Pt[] = [[27.6, 42.3], [27.55, 42.5], [27.65, 42.75], [27.75, 43.0], [27.75, 43.25], [28.05, 43.45], [28.4, 43.7], [28.45, 44.0], [28.5, 44.3], [28.6, 44.6], [28.8, 44.75]];
const WP_SEA: Pt[] = [[28.95, 44.7], [28.85, 44.2], [28.75, 43.8], [28.65, 43.35], [28.1, 43.15], [28.0, 42.8], [27.85, 42.45], [27.75, 42.25]];
// the landward edges of Epidamnus and Apollonia on the Illyrian coast, north to south
const EPID_IN: Pt[] = [[19.45, 41.48], [19.6, 41.4], [19.62, 41.2], [19.5, 41.12]];
const APOL_IN: Pt[] = [[19.4, 40.9], [19.6, 40.85], [19.68, 40.65], [19.5, 40.55]];

// southern Greece and the islands; Ambracia is its own ring so Pyrrhus can take it
const R_GREECE = ring(GR_N_W_AMBR, THESS_S, rev(THESS_SEA), N_AEGEAN, rev(MED_N).slice(1, 9), GR_SOUTH_SEA);
const R_GREECE_EARLY = ring(GR_N_W_AMBR, THESS_S, rev(THESS_SEA), N_AEGEAN_EARLY, rev(MED_N).slice(2, 9), GR_SOUTH_SEA);
const R_THESSALY = ring(PINDUS_OLYMPUS, THESS_SEA, rev(THESS_S));
const R_CHALCIDICE = ring(GR_CHALC, [[24.1, 40.55], [24.5, 40.3]], rev(N_AEGEAN.slice(0, 4)), [[22.85, 40.3]]);
const R_THRACE_COAST = ring(TC_IN, [[26.3, 40.5], [25.75, 40.35], [25.35, 40.35], [24.85, 40.45], [24.4, 40.55], [23.95, 40.7]]);
// the same coast from the Nestos east, once Philip had the Strymon side; Samothrace inside, Thasos left to its own ring
const R_THRACE_COAST_E = ring(TC_IN.slice(4), [[26.3, 40.5], [25.75, 40.35], [25.35, 40.35], [24.85, 40.84]]);
const R_THASOS = ring([[24.4, 40.55], [24.5, 40.85], [24.85, 40.82], [24.9, 40.5]]);
const R_SAMOTHRACE = ring([[25.35, 40.35], [25.4, 40.55], [25.8, 40.55], [25.75, 40.35]]);
const R_CHERSONESE = ring(CHERS_NECK, rev(STRAITS.slice(0, 5)), [[26.12, 40.12], [26.15, 40.3], [26.45, 40.52]]);
const R_PROPONTIS = ring(PROP_IN, rev(STRAITS).slice(0, 9), [[26.92, 40.5]]);
const R_BYZANTIUM = ring([[28.6, 40.95], [28.55, 41.2], [28.8, 41.35], [29.1, 41.3]], rev(STRAITS).slice(0, 6));
// the Greek coast of Asia, Aeolis, Ionia and Doris, between the islands and the Lydian and Carian hills
const R_IONIA = ring(ASIA_W.slice(3, 20), GR_ASIA_IN, rev(GR_CARIA));
// the islands off Asia, Lesbos to Rhodes, which near-east gives to Persia and later to the Seleucids
const R_NE_ISLES = ring(ASIA_W, rev(MED_N).slice(1, 10), [[29.2, 36.25]]);
const R_LESBOS = ring([[25.75, 38.95], [25.75, 39.45], [26.25, 39.44], [26.62, 39.35], [26.7, 39.0], [26.5, 38.9]]);
const R_RHODES = ring([[27.55, 35.85], [27.6, 36.3], [28.15, 36.52], [28.6, 36.5], [28.5, 35.7]]);
const R_CRETE = ring([[23.3, 35.2], [23.4, 35.75], [24.3, 35.75], [25.0, 35.55], [25.7, 35.45], [26.4, 35.4], [26.45, 35.0], [26.0, 34.8], [24.0, 34.7]]);
const R_CORCYRA = ring([[19.6, 39.85], [19.93, 39.85], [19.96, 39.75], [20.03, 39.58], [20.15, 39.42], [20.12, 39.32], [19.88, 39.3], [19.6, 39.6]]);
const R_EPIDAMNUS = ring(EPID_IN, [[19.3, 41.15], [19.3, 41.45]]);
const R_APOLLONIA = ring(APOL_IN, [[19.3, 40.55], [19.3, 40.9]]);
// Cyprus at sea, as near-east draws it
const R_CYPRUS = ring([[32.0, 34.4], [34.4, 34.4], [35.0, 35.6], [34.7, 35.9], [32.6, 35.4], [32.0, 35.0]]);
// the Pentapolis: Cyrene, Barca, Euhesperides, Taucheira and Apollonia on the Jebel Akhdar
const R_CYRENAICA = ring([[19.9, 32.0], [20.2, 31.75], [20.9, 31.95], [21.8, 32.3], [22.6, 32.4], [23.1, 32.45], [23.15, 32.75], [22.6, 33.0], [21.6, 33.05], [20.6, 32.6], [19.85, 32.3]]);
const R_WEST_PONTIC = ring(WP_IN, WP_SEA);
// Olbia and its farms round the Bug and Dnieper estuary, with Berezan
// the landward edges of Olbia's and Tyras's farmland and of Chersonesus's two territories
const OLBIA_IN: Pt[] = [[31.45, 46.55], [31.4, 46.75], [31.75, 47.05], [32.05, 47.05], [32.2, 46.85], [32.25, 46.6]];
const TYRAS_IN: Pt[] = [[30.2, 46.05], [30.15, 46.25], [30.3, 46.42], [30.55, 46.4], [30.6, 46.15]];
const CHERS_IN: Pt[] = [[33.45, 44.68], [33.65, 44.6], [33.6, 44.45]];
const KERK_IN: Pt[] = [[33.3, 45.0], [33.6, 45.1], [33.45, 45.35], [33.1, 45.65]];
const R_OLBIA = ring(OLBIA_IN, [[32.0, 46.5], [31.6, 46.45]]);
const R_TYRAS = ring(TYRAS_IN);
// Chersonesus in the Crimea, on the Heracleian peninsula, and the farmland it later held in the north-west
const R_CHERSONESUS = ring(CHERS_IN, [[33.4, 44.45], [33.35, 44.62]]);
const R_KERKINITIS = ring(rev(KERK_IN), [[32.9, 45.2], [32.4, 45.35], [32.7, 45.75]]);
// Panticapaeum, Phanagoria and the other towns either side of the Cimmerian Bosporus
const R_BOSPORUS_CITIES = ring([[36.05, 45.55], [36.0, 45.38], [36.1, 45.05], [36.3, 44.95], [36.8, 44.95], [37.15, 44.95], [37.3, 45.15], [37.15, 45.35], [36.7, 45.5], [36.3, 45.6]]);
const R_SINOPE = ring(SINOPE_IN, [[35.3, 42.15], [34.8, 42.2]]);
const R_HERACLEA = ring(HERACLEA_IN, [[31.9, 41.75], [31.0, 41.5]]);
// Amisus, and Sinope's colony Trapezus, further east along the same coast
const R_AMISUS = ring([[36.1, 41.45], [36.15, 41.25], [36.3, 41.15], [36.5, 41.2], [36.55, 41.45]]);
const R_TRAPEZUS = ring([[39.45, 41.2], [39.5, 41.0], [39.7, 40.92], [39.95, 40.95], [40.0, 41.2]]);
// Chalcedon's land on the Asian side of the Bosporus mouth, and its landward edge
const CHALC_IN: Pt[] = [[29.15, 41.12], [29.25, 40.95], [29.28, 40.87]];
const R_CHALCEDON = ring(STRAITS.slice(7, 11), CHALC_IN, [[29.25, 40.8], [29.0, 40.85]]);
// Astacus at the head of its gulf, and a lane at sea down the gulf that cuts it out of the Bithynian Thracians' land
const R_ASTACUS = ring([[29.65, 40.765], [29.7, 40.79], [29.95, 40.82], [30.05, 40.72], [29.95, 40.65], [29.75, 40.69], [29.68, 40.74]]);
const ASTACUS_CUT: Pt[] = [[29.45, 40.765], ...R_ASTACUS, [29.45, 40.74], [29.0, 40.72], [28.55, 40.72]];
// Lampsacus, Parium and Cyzicus on the Asian shore
const R_PROPONTIS_ASIA = ring(PROP_ASIA_IN, [[28.15, 40.48], [27.9, 40.6]], rev(STRAITS.slice(2, 6)));
// Sigeum, Dardanus and Abydos on the Asian side of the Hellespont, up to Lampsacus's land (near-east's edge
// for the Delian years runs round it point for point). the inland edge drops south of Sigeum and the Kum Kale cape
const R_HELLESPONT_ASIA = ring([[26.19, 40.02], [26.17, 39.96], [26.3, 39.92], [26.45, 40.05], [26.55, 40.18], [26.64, 40.26]], rev(STRAITS.slice(1, 3)));
// Samos, as near-east draws it, and a lane in from the open Aegean round the island and out again, so a ring
// drawn over the islands along MED_N can leave it out
const R_SAMOS = ring(ASIA_W.slice(9, 13), [[27.0, 37.9], [26.5, 37.85], [26.5, 37.55]]);
const SAMOS_CUT: Pt[] = [[26.55, 37.5], ...R_SAMOS, [26.45, 37.45]];
// three pieces of the Asian coast that stayed free of Antiochus III: Smyrna at the head of its gulf, the tip of
// the Halicarnassus peninsula with Myndus, and Caunus, which Rhodes bought from Ptolemy's generals
const R_SMYRNA = ring([[27.0, 38.418], [27.0, 38.37], [27.2, 38.33], [27.33, 38.43], [27.25, 38.5], [27.13, 38.46], [27.11, 38.443]]);
const R_HALICARNASSUS = ring([[27.42, 36.93], [27.5, 37.02], [27.53, 37.15], [27.45, 37.22], [27.1, 37.2], [27.1, 36.95]]);
const R_CAUNUS = ring([[28.85, 36.62], [28.78, 36.8], [28.72, 36.95], [28.55, 37.0], [28.4, 36.88], [28.38, 36.78], [28.35, 36.7]]);
// the landward edge of Kition and its land on the bay of Larnaca, the Phoenician city on Cyprus, west to east;
// near-east gives the district to the Phoenician cities, and the Greek kingdoms of Cyprus go round it
const KITION_IN: Pt[] = [[33.42, 34.6], [33.42, 34.88], [33.45, 35.05], [33.65, 35.08], [33.82, 35.0], [33.9, 34.6]];
const R_CYPRUS_GR = ring([[32.0, 34.4], [33.42, 34.4]], KITION_IN, [[33.9, 34.4], [34.4, 34.4], [35.0, 35.6], [34.7, 35.9], [32.6, 35.4], [32.0, 35.0]]);
// Issa on the island of Vis, Syracuse's colony in the Adriatic, most likely planted by Dionysius I
const R_ISSA = ring([[15.98, 42.93], [16.33, 42.95], [16.32, 43.13], [15.96, 43.13]]);
// Tyre and Sidon, which Demetrius held after Ipsus, with the coast between them and Sarepta on it: the
// landward edge is near-east's TYRE_SIDON_IN, which its Coele-Syria of 301 to 295 runs round
const TYRE_SIDON_IN: Pt[] = [[34.95, 33.1], [35.12, 33.08], [35.3, 33.2], [35.4, 33.4], [35.5, 33.6], [35.48, 33.72], [35.3, 33.75]];
const R_TYRE_SIDON = ring(TYRE_SIDON_IN, [[35.3, 33.95], [35.0, 33.3], [34.85, 32.86]]);

// Macedonian garrisons inside the free cities' outline. each is cut out of southern Greece along a lane at sea
// (the build clips to land, so the lanes cost nothing): Chalcis down the North Euboean gulf from the mouth of
// the Pagasetic gulf, the Piraeus and Corinth up the Myrtoan sea into the Saronic gulf, and Thera, a Ptolemaic
// base, from the open Aegean
const CHALCIS_LANE_IN: Pt[] = [
  [23.05, 39.045], [23.08, 39.04], [23.07, 39.0], [23.04, 38.975], [22.98, 38.945], [22.93, 38.92], [22.84, 38.895], [22.76, 38.87], [22.78, 38.83],
  [22.9, 38.795], [23.05, 38.74], [23.18, 38.68], [23.28, 38.655], [23.33, 38.62], [23.39, 38.57], [23.48, 38.53],
];
// Chalcis and the Lelantine plain, stopping short of Eretria
// (its west edge hugs the Euripus closely enough to take in the city's own point, which the coarse coastline puts at sea)
const R_CHALCIS = ring([[23.56, 38.5], [23.595, 38.462], [23.6, 38.452], [23.625, 38.445], [23.66, 38.415], [23.71, 38.395], [23.74, 38.43], [23.76, 38.52], [23.72, 38.58], [23.56, 38.6], [23.5, 38.585]]);
const CHALCIS_LANE_OUT: Pt[] = [[23.42, 38.615], [23.34, 38.66], [23.22, 38.715], [23.08, 38.77], [22.96, 38.815], [22.84, 38.86], [22.88, 38.895], [22.96, 38.925], [23.035, 38.95], [23.1, 38.99], [23.12, 39.04]];
const SARONIC_IN: Pt[] = [[23.45, 35.6], [23.45, 35.9], [23.42, 36.25], [23.55, 36.6], [23.65, 37.0], [23.72, 37.35], [23.73, 37.6], [23.7, 37.8]];
const SARONIC_OUT: Pt[] = [[23.67, 37.78], [23.69, 37.6], [23.68, 37.35], [23.61, 37.0], [23.51, 36.6], [23.38, 36.25], [23.41, 35.9], [23.41, 35.6], [23.26, 35.25]];
const PIRAEUS_LOOP: Pt[] = [[23.72, 37.87], [23.74, 37.93], [23.7, 37.99], [23.6, 37.98], [23.58, 37.9]];
const R_PIRAEUS = ring(PIRAEUS_LOOP, [[23.65, 37.84]]);
// Corinth with the Isthmus, Cenchreae and the Perachora peninsula
const CORINTH_LOOP: Pt[] = [
  [23.18, 37.92], [23.14, 37.95], [23.13, 38.02], [23.08, 38.1], [22.75, 38.07], [22.76, 37.98], [22.73, 37.87], [22.85, 37.78], [23.0, 37.75], [23.12, 37.76], [23.2, 37.79],
];
const R_CORINTH = ring(CORINTH_LOOP);
const R_THERA = ring([[25.58, 36.36], [25.55, 36.5], [25.2, 36.52], [25.2, 36.3], [25.5, 36.27]]);
function saronicCut(piraeus: boolean, corinth: boolean): Pt[] {
  if (!piraeus && !corinth) return [];
  const out: Pt[] = [...SARONIC_IN, ...(piraeus ? PIRAEUS_LOOP : [[23.66, 37.87] as Pt])];
  if (corinth) out.push([23.4, 37.855], [23.22, 37.88], ...CORINTH_LOOP, [23.4, 37.825]);
  out.push([23.62, 37.85], ...SARONIC_OUT);
  return out;
}
// southern Greece and the islands with some of these cut out; greece({}) is R_GREECE
function greece(cut: { chalcis?: boolean; piraeus?: boolean; corinth?: boolean; thera?: boolean }): Pt[] {
  return ring(
    GR_N_W_AMBR,
    THESS_S,
    cut.chalcis ? [...CHALCIS_LANE_IN, ...R_CHALCIS, ...CHALCIS_LANE_OUT] : [],
    rev(THESS_SEA).slice(1),
    N_AEGEAN,
    rev(MED_N).slice(1, 8),
    cut.thera ? [[26.0, 36.25], [25.62, 36.3], ...R_THERA, [26.0, 36.21], [26.85, 36.5]] : [],
    rev(MED_N).slice(8, 9),
    GR_SOUTH_SEA.slice(0, 4),
    saronicCut(!!cut.piraeus, !!cut.corinth),
    GR_SOUTH_SEA.slice(4),
  );
}
// Corinth held by Demetrius after Ipsus; then the Antigonid garrisons year by year, with Ptolemaic Thera
const R_GREECE_DEM = greece({ corinth: true });
// from 294 Demetrius, and after him Gonatas, also hold the Piraeus and Chalcis
const R_GREECE_294 = greece({ chalcis: true, piraeus: true, corinth: true });
const R_GREECE_277 = greece({ chalcis: true, piraeus: true, corinth: true, thera: true });
const R_GREECE_243 = greece({ chalcis: true, piraeus: true, thera: true });
const R_GREECE_229 = greece({ chalcis: true, thera: true });
const R_GREECE_224 = greece({ chalcis: true, corinth: true, thera: true });
const R_GREECE_196 = greece({ thera: true });

// ---------------------------------------------------------------- Macedon, Epirus and Thrace

// lower Macedonia's western edge against the upland cantons, south to north
const MAC_W: Pt[] = [[22.0, 40.05], [21.95, 40.3], [21.7, 40.4], [21.7, 40.75], [21.85, 40.95], [22.1, 41.1]];
// lower Macedonia's northern edge against Paeonia, from the Axios gorge east to the Strymon mouth
const MAC_N: Pt[] = [[22.1, 41.1], [22.45, 41.15], [22.75, 41.2], [23.1, 41.2], [23.35, 41.15], [23.6, 41.0], [23.7, 40.78]];
// the Axios from the Paeonian gorge to the sea
const AXIOS: Pt[] = [[22.45, 41.15], [22.55, 40.95], [22.65, 40.7], [22.75, 40.55], [22.85, 40.4]];
// the western edge of the upland cantons against Epirus and the Illyrians, before Philip and after he took the Lychnitis
const UPPER_W: Pt[] = [[21.25, 40.0], [21.0, 40.3], [20.95, 40.65], [21.0, 41.0], [21.15, 41.25], [21.35, 41.5]];
const UPPER_W_PHILIP: Pt[] = [[21.25, 40.0], [21.0, 40.3], [20.7, 40.35], [20.55, 40.6], [20.55, 40.9], [20.65, 41.2], [21.0, 41.45], [21.35, 41.5]];
// Pelagonia's northern edge against Paeonia
const PELAGONIA_N: Pt[] = [[21.35, 41.5], [21.75, 41.45], [22.1, 41.1]];
// Paeonia's outer edge, from Pelagonia round the middle Axios to the Strymon
const PAEONIA_EDGE: Pt[] = [[21.35, 41.5], [21.4, 41.9], [21.65, 42.15], [22.1, 42.25], [22.55, 42.1], [22.95, 41.75], [23.1, 41.45], [23.1, 41.2]];
// the Nestos, from the Rhodope down to the sea
const NESTOS: Pt[] = [[23.55, 41.9], [23.75, 41.6], [24.15, 41.4], [24.5, 41.2], [24.75, 41.0]];
// Philip's first frontier east of the Strymon, from the river mouth round to the Nestos
const STRYMON_NESTOS: Pt[] = [[23.7, 40.78], [23.6, 41.0], [23.35, 41.15], [23.5, 41.35], [23.85, 41.4], [24.15, 41.4]];
// the crest of the Haemus, the Balkan range, from the Iskar to the sea above Mesembria
const HAEMUS: Pt[] = [[23.0, 43.2], [23.5, 42.95], [24.2, 42.85], [24.9, 42.72], [25.4, 42.75], [26.0, 42.78], [26.6, 42.75], [27.2, 42.75], [27.65, 42.75]];
// Thrace's western edge, from the Haemus past Serdica to the head of the Nestos
const THRACE_W: Pt[] = [[23.0, 43.2], [23.15, 42.75], [23.35, 42.35], [23.55, 41.9]];
// the Aegean coast of Thrace at sea, inside Thasos and Samothrace, from the Strymonic gulf to the Chersonese
const THRACE_AEGEAN: Pt[] = [[23.92, 40.68], [24.1, 40.68], [24.35, 40.79], [24.6, 40.84], [24.85, 40.84], [24.95, 40.9], [25.3, 40.86], [25.7, 40.78], [25.95, 40.7], [26.05, 40.6], [26.3, 40.55], [26.45, 40.52]];
// the Black Sea coast of Thrace at sea, from the Bosporus north to Apollonia
const THRACE_PONTIC: Pt[] = [[29.1, 41.3], [28.6, 41.6], [28.1, 42.0], [27.85, 42.25], [27.75, 42.25]];
// Epirus's northern edge against the Illyrians, along the Aous to the Acroceraunian cape
const EPIRUS_N: Pt[] = [[21.0, 40.3], [20.7, 40.35], [20.4, 40.35], [20.0, 40.3], [19.6, 40.4], [19.25, 40.45]];
// the Epirote coast at sea, inside Corcyra, down to the Ambracian gulf
const EPIRUS_SEA: Pt[] = [[19.25, 40.45], [19.3, 40.2], [19.7, 39.95], [19.93, 39.85], [19.96, 39.75], [20.03, 39.58], [20.15, 39.42], [20.12, 39.32], [20.3, 39.1], [20.55, 38.97]];

const R_MAC_EARLY = ring([[22.7, 40.0], [22.35, 40.1], [22.0, 40.05], [21.95, 40.3], [22.0, 40.6], [21.95, 40.85], [22.1, 41.05], [22.45, 40.95], [22.6, 40.75], [22.75, 40.55], [22.85, 40.3]]);
const R_MAC_LOWER = ring(MAC_W, MAC_N, [[23.92, 40.68]], rev(GR_CHALC), [[22.85, 40.3], [22.7, 40.0], [22.35, 40.1]]);
// lower Macedonia either side of the Axios, for the years Pyrrhus and Lysimachus shared it
const R_MAC_LOWER_W = ring(MAC_W, MAC_N.slice(1, 2), AXIOS.slice(1), [[22.85, 40.3], [22.7, 40.0], [22.35, 40.1]]);
const R_MAC_LOWER_E = ring(MAC_N.slice(1), [[23.92, 40.68]], rev(GR_CHALC), rev(AXIOS));
const R_MAC_UPPER = ring(UPPER_W, PELAGONIA_N.slice(1), rev(MAC_W), [[21.6, 40.0]]);
const R_MAC_UPPER_PHILIP = ring(UPPER_W_PHILIP, PELAGONIA_N.slice(1), rev(MAC_W), [[21.6, 40.0]]);
const R_PAEONIA = ring(PAEONIA_EDGE, rev(MAC_N.slice(0, 4)).slice(1), rev(PELAGONIA_N).slice(1, 2));
// between the Strymon and the Nestos: Amphipolis's hinterland, Mount Pangaeum and Philippi
const R_MAC_EAST = ring(STRYMON_NESTOS, NESTOS.slice(3), rev(TC_IN.slice(0, 5)));
const R_MAC_EAST_COAST = ring(TC_IN.slice(0, 5), rev(THRACE_AEGEAN.slice(0, 5)));
// Thrace from the Nestos to the Black Sea and up to the Haemus, Chersonese included, Byzantium and the west Pontic towns left out
const R_THRACE_MAC = ring(
  NESTOS,
  THRACE_AEGEAN.slice(4),
  [[26.15, 40.3], [26.12, 40.12]],
  STRAITS.slice(0, 7),
  [[28.6, 40.95], [28.55, 41.2], [28.8, 41.35]],
  THRACE_PONTIC,
  WP_IN.slice(0, 3),
  rev(HAEMUS),
  THRACE_W.slice(1),
);
const R_MOLOSSIA = ring([[20.95, 39.25], [21.2, 39.3], [21.35, 39.4], [21.2, 39.8], [21.0, 40.05], [20.7, 40.0], [20.55, 39.75], [20.6, 39.4]]);
const R_EPIRUS = ring(GR_N_W, PINDUS_OLYMPUS.slice(1, 3), EPIRUS_N, EPIRUS_SEA.slice(1));

// ---------------------------------------------------------------- Alexander's Asia, on near-east's lines

// the line Alexander held in Asia Minor by the end of 334, as near-east draws Persia's retreat
const WEST_ASIA_334: Pt[] = [[31.75, 36.35], [31.7, 36.65], [31.2, 37.6], [30.6, 38.7], [30.4, 40.0], [30.6, 41.1], [30.7, 41.4]];
// the Euphrates from Samosata down to the desert edge below the Khabur (as near-east draws it)
const EUPHRATES: Pt[] = [[38.62, 37.65], [38.58, 37.45], [37.92, 37.22], [38.02, 36.85], [38.08, 36.65], [38.2, 36.45], [38.12, 36.05], [38.6, 35.82], [39.6, 35.68], [40.2, 35.22], [40.75, 34.68]];
// the upper Euphrates from Samosata north to the mountains behind Trapezus (as near-east draws it)
const UPPER_EUPH: Pt[] = [[38.62, 37.65], [38.6, 38.3], [38.8, 39.4], [38.9, 40.0], [39.8, 40.9], [39.7, 41.25]];
// the hill country between Cilicia, Commagene and Syria, east to west (as near-east draws it)
const SH_N: Pt[] = [[38.62, 37.65], [38.5, 38.0], [37.3, 37.9], [36.6, 37.5], [36.25, 36.95]];
// the desert edge from the Euphrates to Aqaba, the Red Sea, Egypt's southern and western edges and the Delta coast (as near-east draws it)
const DESERT_EGYPT: Pt[] = [
  [40.75, 34.68], [39.0, 34.2], [37.6, 33.6], [37.4, 33.0], [37.1, 32.3], [36.6, 31.6], [36.3, 31.0], [36.15, 30.3], [35.8, 29.75], [35.1, 29.47],
  [34.95, 29.45], [34.65, 28.6], [34.39, 27.98], [34.6, 27.0], [35.6, 25.0], [36.0, 24.4], [35.3, 24.0], [32.9, 24.0], [30.0, 24.0], [28.6, 24.7],
  [28.2, 25.8], [27.6, 27.2], [28.3, 28.6], [28.8, 30.6], [28.8, 31.4], [31.0, 31.85], [32.8, 31.6], [34.0, 31.5],
];
// up the Levant coast at sea to the Gulf of Issus (as near-east draws it)
const LEVANT_SEA: Pt[] = [[34.0, 31.5], [34.1, 31.45], [34.3, 31.85], [34.55, 32.12], [34.85, 32.86], [35.0, 33.3], [35.3, 33.95], [35.7, 34.7], [35.75, 35.28], [35.6, 35.55], [35.8, 36.0], [35.9, 36.6], [35.9, 36.75]];
// Assyria's northern edge under the Taurus, down the Zagros and round Elam to the Gulf (as near-east draws it)
const MESOPOTAMIA_NE: Pt[] = [
  [38.62, 37.65], [39.4, 38.0], [40.3, 38.2], [41.4, 38.0], [42.3, 37.55], [43.4, 37.35], [44.3, 37.1], [44.9, 36.75], [45.3, 36.3], [45.6, 35.7],
  [45.9, 35.0], [45.6, 34.4], [45.9, 33.7], [46.3, 33.1], [46.9, 32.5], [47.3, 33.15], [47.9, 33.4], [48.6, 33.55], [49.3, 33.4], [49.8, 33.0],
  [50.4, 32.0], [50.8, 30.8], [51.0, 29.8], [50.6, 29.0], [50.2, 28.9],
];
// the head of the Gulf and Babylonia's desert edge back up to the Euphrates (as near-east draws it)
const BABYLONIA_SW: Pt[] = [
  [50.2, 28.9], [49.4, 29.6], [48.75, 29.75], [48.4, 29.7], [48.0, 30.0], [47.4, 30.3], [46.4, 30.7], [45.6, 31.05], [44.9, 31.5], [44.25, 31.95],
  [43.8, 32.5], [43.2, 33.1], [42.75, 33.8], [42.4, 34.02], [41.95, 34.28], [41.2, 34.38], [40.75, 34.68],
];
// Media Atropatene's western and northern edges, south to north and then east along the Araxes (as near-east draws it)
const ATRO_WN: Pt[] = [[45.0, 36.95], [44.6, 37.6], [44.3, 38.3], [44.4, 39.4], [45.0, 39.25], [45.6, 38.95], [46.5, 38.9], [47.4, 39.2], [47.9, 39.4]];
// the Kura and the Lesser Caucasus from Batumi to the Caspian, then the Caspian's south shore (as near-east draws it)
const CAUCASUS_S: Pt[] = [[41.6, 41.45], [42.5, 41.2], [43.5, 41.15], [44.6, 41.1], [45.6, 40.9], [46.7, 40.6], [47.8, 40.2], [48.8, 39.7], [49.25, 39.3], [49.6, 39.0]];
const CASPIAN_S: Pt[] = [[49.6, 39.0], [50.5, 38.0], [51.5, 37.2], [53.5, 37.0]];
// the edge of Persis and Carmania against the provinces Darius still held in 330, north to south (as near-east draws it)
const PERSIS_E: Pt[] = [[53.5, 37.0], [53.2, 36.5], [53.0, 35.5], [54.0, 33.0], [54.5, 30.0], [55.0, 28.8], [54.6, 27.4], [54.5, 26.5]];
// at sea along the Gulf from Carmania to Persis (as near-east draws it)
const PERSIAN_GULF_N: Pt[] = [[54.5, 26.5], [54.0, 26.1], [52.5, 26.8], [51.0, 27.6], [50.2, 28.9]];
// the north-east frontier from Hyrcania past the Oxus and the Jaxartes to the Pamirs and down to the Indus (as near-east draws it)
const ACH_NE: Pt[] = [
  [53.5, 37.0], [53.7, 38.2], [54.2, 38.0], [55.5, 38.4], [57.0, 38.65], [58.3, 38.35], [60.0, 37.6], [61.2, 38.3], [62.6, 38.4], [63.6, 39.3], [64.3, 40.1],
  [65.8, 40.6], [67.3, 40.6], [68.8, 41.0], [69.25, 40.35], [69.65, 40.25], [69.8, 39.8], [70.3, 39.3], [71.2, 38.6], [71.6, 37.5], [71.5, 36.6],
  [71.0, 35.8], [72.3, 35.3], [72.9, 34.9], [72.69, 34.09], [72.25, 33.9],
];
// the Indus down to the sea, and the coast at sea from its delta west to Carmania (as near-east draws them)
const INDUS: Pt[] = [[72.25, 33.9], [71.6, 33.0], [71.25, 32.4], [70.95, 31.8], [70.85, 30.5], [70.4, 29.0], [69.7, 28.42], [68.85, 27.72], [68.15, 27.3], [67.9, 26.45], [68.3, 25.45], [68.0, 24.8], [67.5, 24.15], [67.4, 23.9]];
const MAKRAN_SEA: Pt[] = [[67.4, 23.9], [64.0, 24.6], [61.5, 24.9], [58.5, 25.2], [57.3, 25.6], [56.55, 26.45], [55.5, 26.2], [54.5, 26.5]];
// Paphlagonia between Heraclea's land and the Halys, Sinope left out
const R_PAPHLAGONIA = ring(PHRYG_N.slice(3), rev(HALYS).slice(2), rev(SINOPE_IN), [[34.0, 42.25]], rev(HERACLEA_IN).slice(0, 5));
// Bithynia's eastern edge after Prusias I took the country east of the Sangarius round Bithynion, south of Heraclea's land
const BITH_E_PRUSIAS: Pt[] = [[31.0, 40.35], [31.4, 40.5], [31.8, 40.6], [31.8, 40.95], [31.2, 40.8], [30.75, 40.95], [30.8, 41.3]];
// Paphlagonia without the plain of Bithynion
const R_PAPHLAGONIA_B = ring(PHRYG_N.slice(3), rev(HALYS).slice(2), rev(SINOPE_IN), [[34.0, 42.25]], rev(HERACLEA_IN).slice(0, 4), [[31.8, 40.6], [31.4, 40.5]]);
// Ariarathes's Cappadocia, which never bowed to Alexander: its southern edge, Halys bend to the Euphrates
const ARIARATHES_S: Pt[] = [[33.6, 39.6], [34.3, 38.98], [35.0, 39.05], [35.9, 39.2], [37.5, 39.3], [38.8, 39.4]];

// western Asia Minor, taken in 334, Bithynia left out
// (Samos left out: it was an Athenian cleruchy from 365 to 322, under Alexander as before)
// (the Ascanian lake and the site of Nicaea go with the satrapy, so the edge with Bithynia is BITH_IN_E)
const R_ALEX_334 = ring(STRAITS.slice(0, 6), [[28.0, 40.65]], BITH_IN_E.slice(0, 7), rev(WEST_ASIA_334.slice(0, 5)), MED_N.slice(6, 13), SAMOS_CUT, MED_N.slice(13));
// MED_N with Rhodes and Lesbos left out, walking round each island's own ring: Rhodes held out against
// Antigonus (the siege of 305 to 304), and Lesbos is drawn as a free city of the Greeks in these years
const MED_N_ANTIG: Pt[] = [
  ...MED_N.slice(0, 10), [28.6, 36.5], [28.15, 36.52], [27.6, 36.3], [27.55, 35.85],
  ...MED_N.slice(10, 16), [25.75, 38.95], [26.5, 38.9], [26.7, 39.0], [26.62, 39.35], [26.25, 39.44], [25.75, 39.45],
  ...MED_N.slice(17),
];
// Asia Minor to the Euphrates, but not Bithynia, Paphlagonia or Ariarathes's north: Antigonus's, with Samos,
// Chios and Kos but not Rhodes or Lesbos; and Alexander's, without Samos
const R_ALEX_ANATOLIA = ring(STRAITS.slice(0, 6), [[28.0, 40.65]], BITH_IN_E.slice(0, 8), PHRYG_N.slice(3), ARIARATHES_S, rev(UPPER_EUPH.slice(0, 3)), SH_N.slice(1), MED_N_ANTIG);
const R_ALEX_ANATOLIA_S = ring(STRAITS.slice(0, 6), [[28.0, 40.65]], BITH_IN_E.slice(0, 8), PHRYG_N.slice(3), ARIARATHES_S, rev(UPPER_EUPH.slice(0, 3)), SH_N.slice(1), MED_N.slice(0, 13), SAMOS_CUT, MED_N.slice(13));
// Syria west of the Euphrates, Phoenicia, Palestine and Egypt
const R_ALEX_LEVANT = ring(EUPHRATES, DESERT_EGYPT.slice(1), LEVANT_SEA.slice(1), rev(SH_N));
const R_ALEX_MESOPOTAMIA = ring(MESOPOTAMIA_NE, BABYLONIA_SW.slice(1), rev(EUPHRATES).slice(1));
// the Nabataeans' northern edge, from the Sinai line to the desert edge east of the Dead Sea (as near-east draws it)
const NAB_N: Pt[] = [[34.35, 30.5], [34.75, 30.92], [35.15, 30.88], [35.42, 31.03], [35.95, 30.95], [36.3, 31.0]];
// Syria, Phoenicia and Palestine without Egypt, cut off at the Sinai line and stopping at the Nabataeans, whom
// Antigonus twice failed to conquer in 312 and 311 (as near-east draws them)
const R_ANTIG_LEVANT = ring(EUPHRATES, DESERT_EGYPT.slice(1, 7), rev(NAB_N).slice(1), [[34.1, 31.0]], LEVANT_SEA, rev(SH_N));
// Media with Atropatene, Persis and the Caspian shore, Armenia left out
const R_ALEX_IRAN = ring(ATRO_WN, CAUCASUS_S.slice(7), CASPIAN_S.slice(1), PERSIS_E.slice(1), PERSIAN_GULF_N.slice(1), rev(MESOPOTAMIA_NE).slice(1, 18));
// the eastern provinces, from Hyrcania to Sogdia and Gandhara
const R_ALEX_EAST = ring(ACH_NE, INDUS.slice(1), MAKRAN_SEA.slice(1), rev(PERSIS_E).slice(1));
// the Punjab between the Indus and the Hyphasis, left to Taxiles and Porus as Alexander's vassals
const OUT_PUNJAB = ring(INDUS.slice(0, 6), [[71.5, 29.4], [72.8, 30.2], [74.0, 30.9], [75.0, 31.3], [75.6, 32.0], [74.8, 32.9], [73.8, 33.6], [73.0, 34.1]]);
// ---------------------------------------------------------------- Asia Minor after Alexander

// Seleucid Asia Minor's northern edge, leaving out Pergamon's corner, Galatia and Cappadocia (as near-east draws it)
const SEL_ANAT_N: Pt[] = [[26.6, 38.75], [27.4, 38.85], [28.3, 39.15], [29.5, 39.9], [31.0, 39.4], [32.5, 38.9], [34.0, 38.6], [35.5, 38.0], [36.6, 37.5]];
// the line against Ptolemaic Caria, Lycia and Pamphylia, west to east (as near-east draws it)
const SEL_ANAT_S: Pt[] = [[27.35, 37.2], [27.8, 37.32], [28.6, 37.45], [29.2, 37.25], [30.3, 37.45], [31.5, 37.25], [32.6, 36.95], [33.4, 36.55], [33.6, 36.15]];
// Cilicia's western and northern edge, round to the Amanus (as near-east draws it)
const CILICIA_N: Pt[] = [[33.6, 36.15], [33.4, 36.55], [33.6, 36.9], [34.4, 37.25], [35.2, 37.5], [36.0, 37.6], [36.6, 37.5]];
// Commagene's northern edge, west to east (as near-east draws it)
const COMMAGENE_N: Pt[] = [[36.75, 37.5], [37.0, 37.9], [37.8, 38.2], [38.75, 38.1]];
// Cappadocia's western edge against Lycaonia and the Galatians, south to north
const CAPP_W: Pt[] = [[34.4, 37.25], [33.9, 37.6], [33.6, 38.0], [34.0, 38.6], [34.3, 38.98]];
// the Galatians' eastern edge, the Trocmi's land round Tavium, from the Halys to the Cappadocian border
const GAL_E: Pt[] = [[33.7, 40.4], [34.4, 40.55], [35.3, 40.2], [35.6, 39.6], [35.0, 39.05]];
// Lesser Armenia's western edge against Pontus, south to north
const LA_W: Pt[] = [[37.5, 39.3], [37.6, 40.1], [38.2, 40.45], [39.0, 40.65], [39.8, 40.9]];
// Media's edge against Atropatene and the Alborz crest, as near-east draws the Seleucid north in Iran
const MEDIA_N: Pt[] = [[45.0, 36.95], [45.5, 36.35], [46.4, 35.95], [47.5, 36.15], [48.6, 36.45], [49.5, 36.6], [50.5, 36.3], [51.5, 36.0], [52.3, 36.0], [53.2, 36.3], [54.0, 36.6], [53.9, 36.85]];

// Seuthes III's Odrysian kingdom in the valley of the Tundzha, under the Haemus
const R_SEUTHES = ring(HAEMUS.slice(3, 7), [[26.7, 42.4], [26.3, 42.15], [25.6, 42.2], [24.9, 42.35]]);
// Lysimachus's Thrace: the Macedonian province with Seuthes's valley cut out
const R_THRACE_LYS = ring(
  NESTOS,
  THRACE_AEGEAN.slice(4),
  [[26.15, 40.3], [26.12, 40.12]],
  STRAITS.slice(0, 7),
  [[28.6, 40.95], [28.55, 41.2], [28.8, 41.35]],
  THRACE_PONTIC,
  WP_IN.slice(0, 3),
  rev(HAEMUS).slice(0, 3),
  [[26.7, 42.4], [26.3, 42.15], [25.6, 42.2], [24.9, 42.35]],
  rev(HAEMUS).slice(5),
  THRACE_W.slice(1),
);
// the coast from Miletus to Ephesus, which Demetrius kept for a few years after Ipsus, and its landward edge
const EPH_MIL_IN: Pt[] = [[27.35, 37.2], [27.42, 37.33], [27.48, 37.45], [27.5, 37.62], [27.45, 37.8], [27.42, 38.0], [27.08, 38.0]];
const R_EPH_MIL = ring(EPH_MIL_IN, rev(ASIA_W.slice(8, 13)), [[27.1, 37.15]]);
// Lysimachus's Asia after Ipsus: everything north of the Taurus and west of the Halys, Nicaea and the
// Ascanian lake included, Bithynia and Cilicia left out, and at first Ephesus and Miletus too
function lysAsia(ephesusOut: boolean): Pt[] {
  return ring(
    STRAITS.slice(0, 6),
    [[28.0, 40.65]],
    BITH_IN_E.slice(0, 8),
    PHRYG_N.slice(3),
    HALYS.slice(4),
    rev(CAPP_W),
    [[33.6, 36.9], [33.4, 36.55]],
    rev(SEL_ANAT_S).slice(2),
    ephesusOut ? [...EPH_MIL_IN.slice(1), ...ASIA_W.slice(13)] : [[27.1, 37.15], ...ASIA_W.slice(8)],
  );
}
const R_LYS_ASIA_301 = lysAsia(true);
const R_LYS_ASIA = lysAsia(false);
// Antigonus's first satrapies: Greater Phrygia, Lycaonia, Pisidia, Lycia and Pamphylia
const R_ANTIG_1 = ring(
  PHRYG_N,
  HALYS.slice(4),
  [[34.0, 38.6], [33.6, 38.0]],
  rev(CILICIA_TAURUS).slice(1),
  MED_N.slice(5, 7),
  [[30.4, 36.15], [29.8, 36.05], [29.2, 36.25], [28.9, 36.45]],
  LYCIA_N.slice(0, 3),
  rev(CARIA_E).slice(1),
  rev(PHRYG_W).slice(1, 3),
);
// Media without Atropatene, and Persis, as Antigonus held them for a few years
const R_ANTIG_IRAN = ring(MEDIA_N, [[53.5, 37.0]], PERSIS_E.slice(1), PERSIAN_GULF_N.slice(1), rev(MESOPOTAMIA_NE).slice(1, 18));
// Bithynia from a southern edge round to the Bosporus, with Chalcedon's land or Astacus cut out when asked
function bith(south: Pt[], cut: { chalcedon?: boolean; astacus?: boolean }): Pt[] {
  return ring(
    south,
    rev(PONTUS_S.slice(0, 2)),
    cut.chalcedon ? [...rev(STRAITS).slice(1, 3), ...CHALC_IN, [29.25, 40.8]] : rev(STRAITS).slice(1, 7),
    cut.astacus ? ASTACUS_CUT : [[28.5, 40.8]],
  );
}
const R_BITHYNIA = bith(BITH_IN, {});
// the Bithynian Thracians' land once Greeks had settled Astacus, and Chalcedon too
const R_BITH_THR_A = bith(BITH_IN, { astacus: true });
const R_BITH_THR_AC = bith(BITH_IN, { astacus: true, chalcedon: true });
// the kingdom: without Nicaea while Lysimachus lived, then with it, then Prusias I's kingdom with and
// without the Mysian country Rome gave back to Eumenes. Chalcedon stays out of all of them: it was free in
// 220 and part of Bithynia when Rome inherited the kingdom in 74, and when it passed to the kings in between
// is unknown, so the globe keeps it free until then rather than guess
// in 334 and 333, while Persia still held the land east of Alexander's line, the prince's country runs out to it
const R_BITH_334 = bith([...BITH_IN_E.slice(0, 7), ...WEST_ASIA_334.slice(4)], { chalcedon: true });
const R_BITH_0 = bith(BITH_IN_E, { chalcedon: true });
const R_BITH_1 = bith(BITH_IN, { chalcedon: true });
const R_BITH_2 = bith([...PRUSIAS_S, [30.4, 40.0], ...BITH_E_PRUSIAS], { chalcedon: true });
const R_BITH_3 = bith([...PRUSIAS_S, [29.6, 40.25], [30.2, 40.35], [30.6, 40.6], ...BITH_E_PRUSIAS], { chalcedon: true });
// Mithridates I's first stronghold at Kimiata under Mount Olgassys, in Paphlagonia
const R_KIMIATA = ring([[33.6, 40.75], [33.75, 41.2], [34.4, 41.25], [34.6, 41.0], [34.3, 40.7]]);
const R_ARIARATHES = ring(HALYS, ARIARATHES_S.slice(1), UPPER_EUPH.slice(3), rev(PONTUS_S.slice(5, 7)));
const R_LESSER_ARMENIA = ring(ARIARATHES_S.slice(4), UPPER_EUPH.slice(3, 5), rev(LA_W).slice(1));
// Cappadocia before Apamea, north of the Seleucid line, and after it, out to the Taurus
const R_CAPPADOCIA_1 = ring(ARIARATHES_S.slice(1), [[38.6, 38.3]], rev(COMMAGENE_N), [[36.6, 37.5]], rev(SEL_ANAT_N).slice(1, 3));
const R_CAPPADOCIA_2 = ring(ARIARATHES_S.slice(1), [[38.6, 38.3]], rev(COMMAGENE_N), rev(CILICIA_N).slice(0, 4), CAPP_W.slice(1));
// the Galatian tetrarchies astride the Halys, from the Sangarius to Tavium
const R_GALATIA = ring(PHRYG_N.slice(3), GAL_E.slice(1), [[34.3, 38.98], [34.0, 38.6]], rev(SEL_ANAT_N.slice(4, 6)));
// the Galatians' raiding grounds in their first years in Asia
const OUT_GALATIAN_RAIDS = ring([[27.0, 40.3], [29.5, 40.3], [31.0, 39.4], [32.5, 38.9], [32.2, 37.7], [29.6, 37.6], [27.6, 37.6], [26.9, 38.4], [26.7, 39.3]]);
// Lycaonia, Isauria and Pisidia, added to Galatia under Amyntas
const R_AMYNTAS_S = ring(SEL_ANAT_N.slice(4, 7), CAPP_W.slice(0, 3).reverse(), [[33.6, 36.9], [33.4, 36.55]], rev(SEL_ANAT_S).slice(2, 5), [[30.4, 37.75], [31.2, 37.9]]);
// inner Paphlagonia round Gangra, left to its own princes after Pompey gave the coast to the province
const R_PAPHLAGONIA_INNER = ring(PHRYG_N.slice(3), [[34.5, 41.1], [34.0, 41.4], [33.0, 41.4], [32.3, 41.3]], rev(HERACLEA_IN).slice(3, 5));
// Pergamon and the lower Caicus under Philetaerus, then the Caicus valley and the coast under Eumenes I and Attalus I
const R_PERGAMON_1 = ring(SEL_ANAT_N.slice(0, 2), [[27.75, 38.97], [27.7, 39.2], [27.35, 39.35], [27.0, 39.3], [26.7, 39.0]]);
const R_PERGAMON_2 = ring(SEL_ANAT_N.slice(0, 3), [[28.2, 39.5], [27.5, 39.6], [27.0, 39.6], [26.62, 39.35], [26.7, 39.0]]);
// the Attalid north-west after 218: Pergamon, Mysia, Aeolis, the Troad and the Hellespont
const R_PERGAMON_5 = ring(SEL_ANAT_N.slice(0, 4), rev(BITH_IN.slice(0, 4)), [[28.0, 40.65]], rev(STRAITS.slice(0, 6)), rev(ASIA_W).slice(1, 9));
// the same once Prusias I held Myrleia, Prusa and the country under Olympus
const R_PERGAMON_5_T = ring(SEL_ANAT_N.slice(0, 4), rev(PRUSIAS_S), [[28.0, 40.65]], rev(STRAITS.slice(0, 6)), rev(ASIA_W).slice(1, 9));
// Aeolis and northern Ionia, Cyme and Phocaea down to Smyrna, Teos and Colophon, which Attalus won back in 218
const R_PERG_AEOLIS = ring(SEL_ANAT_N.slice(0, 2), [[27.35, 38.6], [27.35, 38.4], [27.3, 38.15], [27.18, 38.06], [27.0, 38.02]], ASIA_W.slice(14, 18));
// Seleucid Asia Minor west of Cilicia, which Attalus I held from 228 to 223, round Ptolemaic Ephesus
// (EPHESUS_IN is near-east's landward edge of Ephesus, which it holds for Ptolemy from 245 to 206)
const EPHESUS_IN: Pt[] = [[27.3, 37.8], [27.5, 37.88], [27.55, 38.0], [27.3, 38.15], [27.2, 38.02], [27.1, 37.97]];
const R_SEL_WEST = ring(SEL_ANAT_N.slice(0, 7), CAPP_W.slice(0, 3).reverse(), [[33.6, 36.9], [33.4, 36.55]], rev(SEL_ANAT_S).slice(2), [[27.1, 37.15]], ASIA_W.slice(8, 13), EPHESUS_IN, ASIA_W.slice(13, 18));
// what Eumenes II won at Apamea: Lydia, Ionia, Phrygia and Lycaonia's north, with Phrygia Epiktetos from Bithynia
const R_ATTALID_ASIA = ring(SEL_ANAT_N.slice(0, 7), [[33.6, 38.0]], rev(PHRYG_S), rev(MAEANDER).slice(1), [[27.25, 37.6]], ASIA_W.slice(10, 18));
const R_EPIKTETOS = ring([[29.5, 39.9], [29.6, 40.25], [30.2, 40.35], [30.6, 40.6], [31.0, 40.35], [31.0, 39.4]]);
// ---------------------------------------------------------------- Armenia and the Caucasus

// the Pontic mountains behind the coast, from the upper Euphrates east to Batumi
const ARM_NW: Pt[] = [[39.8, 40.9], [40.5, 40.75], [41.2, 41.05], [41.6, 41.45]];
// the Armenian Taurus south of Lake Van, west to east, Armenia's southern edge
const ARM_S: Pt[] = [[40.7, 38.65], [41.5, 38.4], [42.3, 38.25], [43.3, 38.15], [44.0, 38.0], [44.3, 38.3]];
// Sophene's northern and eastern edges, from the Euphrates round to the Taurus
const SOPHENE_N: Pt[] = [[38.73, 39.0], [39.5, 39.05], [40.3, 39.0], [40.7, 38.65], [40.3, 38.2]];
// the crest of the Greater Caucasus, from above Anapa to the Apsheron
const CAUCASUS_N: Pt[] = [[37.5, 44.8], [38.3, 44.55], [39.2, 44.1], [40.2, 43.7], [41.0, 43.5], [42.44, 43.35], [43.6, 42.75], [44.5, 42.7], [45.6, 42.4], [46.5, 41.95], [47.86, 41.22], [48.7, 40.95], [49.5, 40.6]];
// the Surami and Meskheti ranges between Colchis and Iberia, south to north
const COL_IBER: Pt[] = [[42.5, 41.2], [42.9, 41.7], [43.45, 41.95], [43.7, 42.3], [43.6, 42.75]];
// the Alazani country between Iberia and Albania, north to south
const IBER_ALB: Pt[] = [[45.6, 42.4], [45.9, 41.9], [46.2, 41.45], [46.1, 41.0], [45.95, 40.8]];
// Albania's northern edge, from the crest to the Caspian above Derbent
const ALB_N: Pt[] = [[47.86, 41.22], [47.9, 41.75], [48.35, 42.2], [48.6, 42.25]];
// the Colchian coast at sea, from Pityus south to Batumi, and the Caspian coast at sea from the Kura mouth to Derbent
const COLCHIS_SEA: Pt[] = [[40.0, 43.35], [40.3, 43.05], [40.6, 43.1], [41.0, 42.85], [41.4, 42.4], [41.5, 42.0], [41.5, 41.65]];
const CASPIAN_W: Pt[] = [[49.6, 39.0], [49.7, 39.5], [49.75, 40.0], [50.55, 40.2], [50.6, 40.6], [49.8, 40.8], [49.2, 41.35], [48.75, 41.85], [48.6, 42.25]];
// the western edge of Artsakh and Utik, the lands south of the Kura that Albania took in 387 CE
const UTIK_W: Pt[] = [[45.95, 40.8], [45.8, 40.4], [46.2, 39.9], [46.7, 39.4], [47.4, 39.2]];

const R_SOPHENE = ring([[38.62, 37.65], [38.6, 38.3]], SOPHENE_N, [[39.4, 38.0]]);
const R_ARMENIA = ring(rev(SOPHENE_N).slice(1), UPPER_EUPH.slice(2, 5), ARM_NW.slice(1), CAUCASUS_S.slice(1, 8), rev(ATRO_WN).slice(0, 7), rev(ARM_S).slice(1, 5));
// Tigranes's Mesopotamia: Gordyene, Arzanene and the land round Nisibis, between Osroene, Parthia and Adiabene
const R_TIGRANES_MESO = ring(
  [[39.2, 37.75], [39.9, 37.5], [40.0, 37.0], [39.5, 36.6], [40.75, 36.5], [41.9, 36.15], [42.7, 36.9], [43.4, 37.15], [44.3, 37.1], [44.6, 37.6]],
  rev(ARM_S),
  [[40.3, 38.2]],
);
// Gordyene and the upper Tigris between Armenia, Parthia, Adiabene and Atropatene, which Pompey left to Tigranes
const OUT_GORDYENE = ring([
  [42.0, 38.31], [42.3, 38.25], [43.3, 38.15], [44.0, 38.0], [44.3, 38.3], [44.6, 37.6], [44.75, 37.2], [44.3, 37.12], [43.4, 37.17], [42.75, 37.0],
  [42.45, 37.15], [42.3, 37.3], [42.2, 37.5], [42.0, 37.6],
]);
// Tigranes's Syria: the Seleucid north from the Amanus to the Eleutherus, with Cilicia
const R_TIGRANES_SYRIA = ring(
  [[36.6, 37.5], [36.75, 37.5], [36.95, 37.15], [37.4, 36.98], [37.92, 37.22], [38.02, 36.85], [38.08, 36.65], [38.2, 36.45], [38.12, 36.05], [38.4, 35.3], [38.0, 34.4], [37.6, 33.6]],
  [[37.2, 33.9], [36.75, 34.35], [36.4, 34.62], [35.98, 34.63], [35.7, 34.7]],
  LEVANT_SEA.slice(8),
  MED_N.slice(1, 4),
  CILICIA_N.slice(0, 6),
);
// Tigranes's vassal kingdoms, drawn as near-east draws them
const OUT_ATROPATENE = ring([[44.4, 39.4], [45.0, 39.25], [45.6, 38.95], [46.5, 38.9], [47.4, 39.2], [47.9, 39.4], [48.5, 38.9], [48.4, 37.8], [48.9, 37.0], [48.6, 36.45], [47.5, 36.15], [46.4, 35.95], [45.5, 36.35], [45.0, 36.95], [44.6, 37.6], [44.3, 38.3]]);
const OUT_ADIABENE = ring([[42.7, 36.9], [43.12, 36.35], [43.27, 36.0], [43.3, 35.6], [43.5, 35.22], [44.15, 35.75], [44.6, 36.0], [45.3, 36.3], [44.9, 36.75], [44.3, 37.1], [43.4, 37.15]]);
const OUT_OSROENE = ring([[38.62, 37.65], [38.58, 37.45], [37.92, 37.22], [38.02, 36.85], [38.08, 36.65], [38.9, 36.55], [39.5, 36.6], [40.0, 37.0], [39.9, 37.5], [39.2, 37.75]]);
const OUT_COMMAGENE = ring([[36.75, 37.5], [37.0, 37.9], [37.8, 38.2], [38.75, 38.1], [38.6, 37.75], [38.62, 37.65], [38.58, 37.45], [37.92, 37.22], [37.4, 36.98], [36.95, 37.15]]);
const R_COLCHIS = ring([[41.6, 41.45]], COL_IBER, rev(CAUCASUS_N.slice(3, 7)), COLCHIS_SEA);
const R_IBERIA = ring(CAUCASUS_S.slice(1, 5), rev(IBER_ALB), rev(CAUCASUS_N.slice(6, 8)), rev(COL_IBER).slice(1, 4));
const R_ALBANIA = ring(IBER_ALB, CAUCASUS_S.slice(5), CASPIAN_W.slice(1), rev(ALB_N).slice(1), [[46.5, 41.95]]);
const R_UTIK = ring([[45.95, 40.8]], CAUCASUS_S.slice(5, 8), [[47.9, 39.4]], rev(UTIK_W).slice(0, 4));
// the Persian share of Armenia after 387 CE, as near-east draws it, less Utik and Artsakh
const R_PERSARMENIA = ring(
  [[41.6, 40.6], [43.5, 41.15], [45.6, 40.9], [45.95, 40.8]],
  UTIK_W.slice(1),
  [[46.5, 38.9], [45.6, 38.95], [45.0, 39.25], [44.4, 39.4], [44.3, 38.3], [44.6, 37.6], [44.3, 37.4], [43.5, 37.85], [42.5, 38.1], [41.4, 38.35], [41.2, 39.4], [41.4, 40.0]],
);
// ---------------------------------------------------------------- the steppe and the north of the Black Sea

// the lower Danube from the Iron Gates to the delta
const DANUBE: Pt[] = [
  [22.4, 44.72], [22.66, 44.63], [22.6, 44.2], [22.87, 43.99], [23.23, 43.82], [24.0, 43.75], [24.47, 43.7], [24.9, 43.7], [25.35, 43.62], [25.96, 43.85],
  [26.5, 44.05], [27.26, 44.12], [28.03, 44.34], [27.95, 44.68], [27.95, 45.0], [27.97, 45.27], [28.05, 45.43], [28.46, 45.27], [28.8, 45.18], [29.2, 45.2], [29.75, 45.2],
];
// the western edge of the open steppe, from the Danube delta up past the Prut to the Dniester
const SCY_W: Pt[] = [[29.75, 45.2], [29.0, 45.35], [28.3, 45.45], [28.3, 46.0], [28.7, 46.5], [29.4, 47.0], [29.6, 47.6]];
// where the steppe meets the forest-steppe, from the Dniester to the Don
const FS: Pt[] = [[29.6, 47.6], [30.4, 48.2], [31.2, 48.6], [32.4, 49.0], [33.42, 49.07], [34.6, 49.6], [35.6, 49.9], [36.7, 50.2], [37.8, 50.3], [38.8, 50.2], [39.5, 50.0], [40.1, 50.45]];
// the Dnieper from Kremenchuk down to its estuary
const DNIEPER_S: Pt[] = [[33.42, 49.07], [34.2, 48.75], [35.05, 48.46], [35.14, 47.84], [34.4, 47.57], [33.47, 46.82], [32.6, 46.63], [32.25, 46.6]];
// the Don from its mouth up round the great bend to Pavlovsk
const DON: Pt[] = [[39.3, 47.1], [39.72, 47.23], [41.1, 47.58], [42.1, 47.65], [43.53, 48.69], [42.73, 49.58], [41.7, 49.63], [41.0, 49.94], [40.1, 50.45]];
// the landward edge of Tanais's land on the right bank of the Don delta, from the bay to the river above it
const TANAIS_IN: Pt[] = [[39.0, 47.07], [39.1, 47.32], [39.4, 47.34], [39.6, 47.27], [39.72, 47.23]];
// the north shore of the Sea of Azov at sea, east to west, and its east shore, north to south
const AZOV_N: Pt[] = [[39.3, 47.1], [38.8, 47.05], [37.5, 46.95], [36.6, 46.65], [35.6, 46.35], [34.9, 46.15]];
const AZOV_E: Pt[] = [[39.3, 47.1], [38.7, 46.95], [38.1, 46.85], [37.6, 46.6], [37.7, 46.2], [37.8, 45.9], [37.55, 45.65], [37.6, 45.55]];
// across the neck of the Crimea, then along the Karkinit gulf at sea to the Dnieper estuary
const PEREKOP: Pt[] = [[34.9, 46.15], [34.0, 46.1], [33.75, 46.15], [33.45, 46.05]];
const KARKINIT: Pt[] = [[33.45, 46.05], [32.8, 46.0], [32.2, 46.1], [31.6, 46.4]];
// the Akmonai isthmus, the Bosporan kingdom's western frontier in the Crimea, and the south coast at sea
const AKMONAI: Pt[] = [[35.3, 45.45], [35.35, 45.2], [35.25, 44.92]];
const CRIMEA_S: Pt[] = [[35.05, 44.72], [34.8, 44.65], [34.1, 44.35], [33.7, 44.35]];
// the Bosporan kingdom's eastern edge, from the sea below Gorgippia round the Sindian plain to the Kuban delta
const BOSP_E: Pt[] = [[37.3, 44.75], [37.75, 44.95], [38.05, 45.15], [38.15, 45.4], [38.1, 45.6]];
// the Kuban, the Maeotians' northern edge, downstream to upstream
const MAE_N: Pt[] = [[38.1, 45.6], [38.5, 45.75], [39.0, 45.6], [39.7, 45.22], [40.3, 45.1], [41.12, 45.0], [41.6, 44.7]];
// the Manych depression, the old frontier between the Pontic and Caspian steppes, west to east
const MANYCH: Pt[] = [[39.6, 47.0], [40.6, 46.9], [41.5, 46.6], [42.5, 46.3], [43.5, 46.1], [44.5, 45.9], [45.5, 45.7], [46.5, 45.3], [47.2, 45.0]];
// the north Caspian coast at sea, from the Kuma past the Volga delta to the Emba
const CASPIAN_N: Pt[] = [[47.2, 45.0], [47.6, 45.2], [48.6, 45.4], [49.6, 46.2], [51.0, 46.6], [52.5, 46.6], [52.95, 46.5]];
// the northern and eastern edge of the Sauromatian and Sarmatian steppe, from the Don to the southern Urals
const SAR_N: Pt[] = [[40.1, 50.45], [42.0, 50.8], [44.0, 51.2], [46.0, 51.6], [48.5, 52.3], [51.0, 52.6], [54.0, 53.0], [57.0, 53.2], [59.5, 53.0]];
const SAR_E: Pt[] = [[59.5, 53.0], [60.0, 51.5], [59.5, 49.0], [58.0, 47.0], [56.0, 46.8], [54.0, 46.6]];

// the steppe between the Danube and the Dnieper, Olbia and Tyras left out
const R_SCY_WEST = ring(SCY_W, FS.slice(1, 5), DNIEPER_S.slice(1), rev(OLBIA_IN).slice(1), [[31.0, 46.45]], rev(TYRAS_IN), [[30.1, 45.75], [29.85, 45.45]]);
// the steppe between the Dnieper and the Don
const R_SCY_EAST = ring(rev(DNIEPER_S), FS.slice(5), rev(DON).slice(1), AZOV_N.slice(1), PEREKOP.slice(1), KARKINIT.slice(1), [[31.6, 46.45], [32.0, 46.5]]);
// Tanais, the Bosporan trading town at the mouth of the Don, and the steppe without it
const R_TANAIS = ring(TANAIS_IN, [[39.3, 47.1]]);
const R_SCY_EAST_T = ring(rev(DNIEPER_S), FS.slice(5), rev(DON).slice(1, 8), rev(TANAIS_IN).slice(1), AZOV_N.slice(1), PEREKOP.slice(1), KARKINIT.slice(1), [[31.6, 46.45], [32.0, 46.5]]);
// the Crimean steppe and foothills, Chersonesus and the Bosporus left out, and Kerkinitis too (it has its own ring)
const R_SCY_CRIMEA = ring(rev(PEREKOP), [[35.2, 45.7]], AKMONAI, CRIMEA_S, rev(CHERS_IN), [[33.35, 44.85]], KERK_IN);
// the Kuban steppe between the Maeotians and the Manych
const R_SCY_KUBAN = ring(MAE_N, [[42.3, 45.2]], rev(MANYCH.slice(0, 4)), AZOV_E);
// the forest-steppe north of Scythia, where farming peoples lived under the Scythian kings' sway
const OUT_FOREST_STEPPE = ring(FS, [[39.5, 51.0], [37.0, 51.2], [34.5, 51.3], [32.0, 51.0], [30.0, 50.6], [28.0, 49.8], [27.0, 49.0], [28.2, 48.3], [29.0, 47.9]]);
// northern Dobruja behind the Greek towns of the coast, the Scythia Minor of later writers
const R_DOBRUJA_N = ring(DANUBE.slice(12), [[29.8, 44.8], [28.95, 44.7]], rev(WP_IN).slice(0, 3), [[28.5, 44.3]]);
const R_BOSPORUS_BIG = ring(AKMONAI, [[35.6, 44.9], [36.3, 44.95], [36.8, 44.95]], BOSP_E, [[37.6, 45.55], [36.7, 45.55], [36.3, 45.6], [35.8, 45.55]]);
const R_MAEOTIA = ring(BOSP_E.slice(1), MAE_N.slice(1), [[41.6, 44.2]], rev(CAUCASUS_N.slice(1, 5)), [[37.9, 44.75]]);
// the steppe east of the Don to the southern Urals, north of the Manych and the Caspian
const R_SAUROMATAE = ring(DON, SAR_N.slice(1), SAR_E.slice(1), rev(CASPIAN_N), rev(MANYCH).slice(1));
// the plains of the Kuma and the Terek under the Caucasus, east of the Kuban steppe, down to the foothills
// and the Caspian above Albania
const R_TEREK_KUMA = ring(
  [[41.6, 44.2], [41.6, 44.7], [42.3, 45.2]],
  MANYCH.slice(3),
  [[47.6, 44.6], [47.8, 44.0], [48.0, 43.5], [48.0, 43.1], [47.4, 43.15], [46.5, 43.25], [45.5, 43.3], [44.5, 43.35], [43.5, 43.45], [42.6, 43.65], [42.0, 44.0]],
);
// the valleys of the northern Caucasus, where the Alans held on after the Huns came
const R_ALANIA_CAUC = ring([[41.0, 43.5], [41.6, 44.2], [42.6, 44.4], [44.0, 44.2], [45.3, 43.8], [45.6, 43.3]], rev(CAUCASUS_N.slice(4, 9)));
// Pontus at its core: the valleys of the Iris and the Lycus and the coast from the Halys to Trapezus
const R_PONTUS = ring(HALYS.slice(0, 4), GAL_E.slice(1), ARIARATHES_S.slice(3, 5), LA_W.slice(1), [[39.7, 41.25]], rev(PONTUS_S.slice(5, 7)));
// the client kingdom of Polemon and his heirs: Pontus east of the Iris, out to Trapezus
// the early kingdom, inland Amaseia and the valleys of the Iris and the Lycus, stopping short of Cotyora,
// Cerasus and Trapezus; then the coast of Cotyora and Cerasus, which Pharnaces I took
const PONTUS_E_CUT: Pt[] = [[37.6, 40.1], [37.55, 40.6], [37.5, 41.0], [37.45, 41.4]];
const R_PONTUS_EARLY = ring(HALYS.slice(0, 4), GAL_E.slice(1), ARIARATHES_S.slice(3, 5), PONTUS_E_CUT, [[36.5, 41.6]]);
const R_PHARNACIA = ring(rev(PONTUS_E_CUT).slice(0, 3), [[38.0, 40.6], [38.5, 40.6], [38.75, 40.75], [38.8, 41.2]]);
const R_PONTUS_POLEMON = ring([[37.0, 41.3], [36.9, 40.8], [37.0, 40.4]], LA_W.slice(1), [[39.7, 41.25], [38.0, 41.25]]);
// ---------------------------------------------------------------- the Balkans and the Carpathian basin

// the middle Danube from Vienna round the bend at Visegrád and south to the Iron Gates
const DANUBE_MID: Pt[] = [
  [16.37, 48.21], [17.1, 48.14], [17.6, 47.85], [18.2, 47.75], [18.74, 47.79], [18.97, 47.78], [19.06, 47.5], [18.95, 47.0], [18.92, 46.5], [18.87, 46.1], [18.68, 45.95],
  [18.92, 45.6], [19.0, 45.35], [19.4, 45.25], [19.85, 45.25], [20.27, 45.15], [20.46, 44.82], [21.0, 44.75], [21.4, 44.78], [21.65, 44.65], [22.0, 44.55], [22.4, 44.72],
];
// the Drava from below Maribor to the Danube
const DRAVA: Pt[] = [[15.7, 46.4], [16.33, 46.3], [17.0, 46.0], [17.46, 45.96], [18.0, 45.75], [18.69, 45.56], [18.92, 45.6]];
// Noricum's and the Boii's south-eastern edge, as europe-west draws it, from the Isonzo round to the Danube at Bratislava
const NORIC_SE: Pt[] = [[13.6, 45.79], [13.62, 45.95], [13.65, 46.25], [13.95, 46.2], [14.5, 46.1], [15.25, 46.1], [15.7, 46.4], [16.0, 46.75], [16.1, 47.15], [15.83, 47.63], [16.05, 48.05], [16.06, 48.33], [16.37, 48.21], [16.97, 48.17]];
// the crest of the western Carpathians, as europe-west draws the edge of Germania, west to east
const CARP_N: Pt[] = [[16.97, 48.17], [17.45, 48.6], [18.1, 49.0], [18.4, 49.45], [19.9, 49.25], [21.5, 49.4], [22.6, 49.35]];
// the Tisza from its mouth upstream to the Maramureș
const TISZA: Pt[] = [[20.3, 45.2], [20.15, 46.25], [20.15, 46.71], [20.2, 47.17], [20.75, 47.62], [21.1, 47.86], [21.4, 48.12], [22.17, 48.4], [22.85, 48.1], [23.6, 48.0], [24.0, 48.1]];
// the arc of the Carpathians from the Iron Gates east along the Transylvanian Alps and north to the Uzhok pass
const CARP: Pt[] = [[22.2, 44.9], [22.8, 45.35], [23.5, 45.35], [24.6, 45.6], [25.45, 45.4], [26.0, 45.5], [26.6, 45.8], [26.4, 46.5], [25.9, 47.3], [25.2, 47.8], [24.5, 48.15], [23.4, 48.6], [22.6, 49.1]];
// Transylvania's western edge along the Apuseni, north to south
const TRANS_W: Pt[] = [[23.6, 47.9], [23.1, 47.55], [22.6, 47.1], [22.4, 46.6], [22.3, 46.0], [22.5, 45.45], [22.8, 45.35]];
// the lower Siret, between Wallachia and Moldavia, and the Olt, between Oltenia and Muntenia
const SIRET_LOW: Pt[] = [[28.05, 45.43], [27.55, 45.8], [27.1, 45.95], [26.6, 45.8]];
const OLT: Pt[] = [[24.6, 45.6], [24.37, 45.1], [24.37, 44.43], [24.9, 43.7]];
// the Adriatic at sea from the Drin to the Isonzo, outside the islands
const ILL_SEA_N: Pt[] = [[16.5, 43.05], [16.3, 42.95], [15.9, 43.1], [15.3, 43.6], [14.6, 44.1], [14.2, 44.5], [13.8, 44.8], [13.45, 45.1], [13.5, 45.5], [13.6, 45.79]];
// the Ardiaei's landward edge, from the Neretva channel round to the Drin at Lissus
const ARD_IN: Pt[] = [[17.2, 43.1], [17.7, 43.3], [18.5, 43.2], [19.1, 42.9], [19.8, 42.4], [19.95, 42.0], [19.65, 41.75]];
// Dardania's western edge, from Pelagonia round the Šar and Kosovo to the Morava, south to north
const DARD_W: Pt[] = [[21.35, 41.5], [21.1, 41.75], [20.8, 41.9], [20.4, 42.2], [20.2, 42.7], [20.5, 43.2], [21.0, 43.4], [21.6, 43.5]];
// the Triballi's western edge down the Morava valley to the Danube, and the Scordisci's southern edge
const MORAVA: Pt[] = [[21.6, 43.5], [21.3, 44.1], [21.0, 44.75]];
const SCORD_S: Pt[] = [[21.3, 44.1], [20.6, 44.0], [19.8, 44.3], [19.2, 44.8], [18.9, 45.05], [19.0, 45.35]];
// the Dinaric crest between the Illyrian coast and the interior, north to south
const DINARIC: Pt[] = [[14.5, 46.1], [14.8, 45.6], [15.3, 45.0], [16.0, 44.4], [16.8, 43.9], [17.7, 43.3]];

const R_PANNONIA_T = ring(NORIC_SE.slice(6), DANUBE_MID.slice(1, 12), rev(DRAVA).slice(1, 6));
// eastern Pannonia between Lake Balaton and the Danube, the Eravisci's country
const R_PANNONIA_E = ring(DANUBE_MID.slice(2, 12), rev(DRAVA).slice(1, 4), [[17.3, 46.6], [17.5, 47.3]]);
// the Great Hungarian Plain between the Danube and the Tisza, with the hills of southern Slovakia
const R_PLAIN_W = ring(DANUBE_MID.slice(1, 16), TISZA.slice(0, 8), [[22.6, 49.1]], rev(CARP_N));
// the plain east of the Tisza, the Banat and Crișana, up to the Maramureș
const R_PLAIN_E = ring(TISZA.slice(0, 8), rev(CARP).slice(0, 4), [[24.3, 47.9]], TRANS_W.slice(0, 6), CARP.slice(1, 2), CARP.slice(0, 1), [[22.4, 44.72]], rev(DANUBE_MID.slice(16, 21)), [[20.27, 45.15]]);
const R_TRANSYLVANIA = ring(CARP.slice(1, 10), [[24.3, 47.9]], TRANS_W.slice(0, 6));
// the Vekerzug culture's plain, from southern Slovakia down to the Körös and across the Tisza to the Apuseni
// foothills, and the part east of the Tisza left to it once Celts held the rest
const R_VEKERZUG = ring(
  DANUBE_MID.slice(2, 10),
  [[19.6, 46.0], [20.19, 46.0], [21.2, 46.0], [22.3, 46.0], [22.4, 46.6], [22.6, 47.1], [22.55, 47.8], [22.17, 48.4], [21.4, 48.65], [20.5, 48.75], [19.5, 48.65], [18.7, 48.45], [17.9, 48.1]],
);
const R_VEKERZUG_E = ring([[20.19, 46.0]], TISZA.slice(1, 8), [[22.55, 47.8], [22.6, 47.1], [22.4, 46.6], [22.3, 46.0]]);
// the Sarmatian Iazyges' plain, between the Danube and the Tisza below the northern hills, and the
// Banat and southern Crișana they spread into after 271. the Slovak hills and the upper Tisza were other peoples'
const R_IAZYGES = ring(DANUBE_MID.slice(6, 16), TISZA.slice(0, 6), [[20.4, 47.8], [19.6, 47.85]]);
const R_BANAT = ring(TISZA.slice(0, 4), [[21.3, 47.1]], TRANS_W.slice(2, 6), CARP.slice(1, 2), CARP.slice(0, 1), [[22.4, 44.72]], rev(DANUBE_MID.slice(16, 21)), [[20.27, 45.15]]);
// the plain east of the upper Tisza, between the Iazyges' Banat and the Apuseni: the Hasding Vandals' country
const R_HASDINGS = ring(TISZA.slice(3, 10), TRANS_W.slice(0, 3), [[21.3, 47.1]]);
const R_WALLACHIA = ring(DANUBE.slice(0, 17), SIRET_LOW.slice(1), rev(CARP.slice(0, 7)));
// Muntenia, Wallachia east of the Olt
const R_WALLACHIA_E = ring(OLT, DANUBE.slice(8, 17), SIRET_LOW.slice(1), rev(CARP.slice(3, 7)));
// Moldavia and Bessarabia between the Carpathians, the open steppe and the Dniester
const R_MOLDAVIA = ring(rev(SIRET_LOW), [[28.3, 45.45]], SCY_W.slice(3), [[29.0, 47.9], [28.2, 48.3], [27.0, 49.0], [25.8, 48.9]], rev(CARP.slice(6, 11)));
// the plain between the Haemus and the Danube east of the Vit, and southern Dobruja behind the Greek coast
const R_MOESIA_E = ring(DANUBE.slice(6, 13), [[28.5, 44.3]], rev(WP_IN).slice(3, 9), rev(HAEMUS).slice(1, 7), [[24.45, 43.3]]);
// the Triballi's country between the Morava and the Vit, north of the Haemus
const R_TRIBALLI = ring(DANUBE_MID.slice(17, 21), DANUBE.slice(0, 7), [[24.45, 43.3]], rev(HAEMUS.slice(0, 3)), [[22.5, 43.0], [22.0, 43.1]], MORAVA.slice(0, 2));
const R_DARDANIA = ring(PAEONIA_EDGE.slice(1, 4), [[22.0, 42.6], [22.0, 43.1]], rev(DARD_W).slice(0, 7));
const R_SCORDISCI = ring(DANUBE_MID.slice(12, 18), SCORD_S);
const R_ARDIAEI = ring(ARD_IN, [[19.4, 41.8], [19.0, 42.0], [18.5, 42.35], [17.9, 42.6], [16.55, 42.85], [16.5, 43.05]]);
// southern Illyria between the Aous and the Drin, before and after Philip took the lake country
const R_ILL_SOUTH_E = ring(rev(EPIRUS_N), UPPER_W.slice(2), DARD_W.slice(1, 4), ARD_IN.slice(5), [[19.45, 41.48]], EPID_IN.slice(1), [[19.3, 41.0]], APOL_IN);
const R_ILL_SOUTH_L = ring(rev(EPIRUS_N).slice(0, 5), UPPER_W_PHILIP.slice(3), DARD_W.slice(1, 4), ARD_IN.slice(5), [[19.45, 41.48]], EPID_IN.slice(1), [[19.3, 41.0]], APOL_IN);
// northern Illyria from the Ardiaei to the Drava: the Delmatae, Liburni, Iapodes and the Pannonians of the Sava
const R_ILL_NORTH = ring(ARD_IN.slice(0, 6), DARD_W.slice(3), MORAVA.slice(1, 2), SCORD_S.slice(1), [[18.92, 45.6]], rev(DRAVA).slice(1), rev(NORIC_SE.slice(0, 6)), rev(ILL_SEA_N).slice(1));
// the same once Issa stands on Vis: the sea edge passes north of the island instead of south of it
const R_ILL_NORTH_I = ring(
  ARD_IN.slice(0, 6), DARD_W.slice(3), MORAVA.slice(1, 2), SCORD_S.slice(1), [[18.92, 45.6]], rev(DRAVA).slice(1), rev(NORIC_SE.slice(0, 6)),
  rev(ILL_SEA_N.slice(3)).slice(1), [[15.95, 43.14], [16.33, 43.14], [16.5, 43.05]],
);
// the same interior without the coast, all that was left unconquered after 33 BCE
const R_ILL_INTERIOR = ring(DINARIC, ARD_IN.slice(2, 6), DARD_W.slice(3), MORAVA.slice(1, 2), SCORD_S.slice(1), [[18.92, 45.6]], rev(DRAVA).slice(1), [[15.25, 46.1]]);
// Thrace inside its Greek coasts: from the Nestos to the Black Sea and up to the Haemus
const R_THRACE_INNER = ring(NESTOS, TC_IN.slice(5), CHERS_NECK.slice(0, 2), PROP_IN.slice(1), THRACE_PONTIC.slice(1), WP_IN.slice(0, 3), rev(HAEMUS), THRACE_W.slice(1));
// the Celtic kingdom of Tylis in south-eastern Thrace
const R_TYLIS = ring(HAEMUS.slice(6), rev(WP_IN.slice(0, 2)), [[27.75, 42.25], [27.85, 42.25], [28.1, 42.0], [27.6, 41.75], [26.9, 41.85], [26.5, 42.2]]);
// inner Thrace without the Celtic kingdom of Tylis in its south-east corner
const R_THRACE_NOTYLIS = ring(NESTOS, TC_IN.slice(5), CHERS_NECK.slice(0, 2), PROP_IN.slice(1), THRACE_PONTIC.slice(1, 3), [[27.6, 41.75], [26.9, 41.85], [26.5, 42.2]], rev(HAEMUS).slice(2), THRACE_W.slice(1));

// ---------------------------------------------------------------- late antiquity

// the Sava from Belgrade upstream to Ljubljana's plain
const SAVA: Pt[] = [[20.46, 44.82], [19.6, 44.97], [19.0, 45.0], [18.7, 45.07], [18.0, 45.15], [17.25, 45.15], [16.37, 45.48], [15.98, 45.8]];
// the northern edge of the Heruli's country along the Sea of Azov, west to east
const HER_N: Pt[] = [[34.9, 46.15], [35.3, 46.9], [36.5, 47.35], [37.8, 47.5], [39.0, 47.55], [39.72, 47.23]];
// Syrmia between the Danube and the Sava, with Sirmium
const R_SYRMIA = ring(DANUBE_MID.slice(12, 17), SAVA.slice(1, 4), [[18.9, 45.25]]);
// Pannonia between the Drava and the Sava, with Syrmia
const R_SAVIA_SYRMIA = ring(DRAVA, DANUBE_MID.slice(12, 17), SAVA.slice(1), [[15.25, 46.1]]);
const R_HERULI_AZOV = ring(HER_N, [[39.3, 47.1]], AZOV_N.slice(1, 5));
// the Dnieper-Don steppe without the Heruli's coast
const R_SCY_EAST_N = ring(rev(DNIEPER_S), FS.slice(5), rev(DON).slice(1, 7), rev(HER_N), PEREKOP.slice(1), KARKINIT.slice(1), [[31.6, 46.45], [32.0, 46.5]]);
// the Heruli's kingdom north of the middle Danube, between the Morava and the Hron
const R_HERULI_DANUBE = ring(CARP_N.slice(0, 3), [[18.8, 48.8], [19.0, 48.1]], rev(DANUBE_MID.slice(1, 5)));
// the forest-steppe from the Dniester to the Donets, where the Chernyakhov culture flourished
const R_GOTH_FS = ring(FS.slice(0, 8), [[36.5, 51.0], [34.5, 51.3], [32.0, 51.0], [30.0, 50.6], [28.0, 49.8], [27.0, 49.0], [28.2, 48.3], [29.0, 47.9]]);
// the first Slav country: Volhynia, the Pripet and the forest-steppe as far as the Dnieper's left bank
const R_SLAV_CORE = ring([[24.0, 50.6], [24.0, 52.3], [26.5, 52.4], [29.0, 52.6], [31.0, 52.2], [32.5, 51.8], [34.5, 51.3], [35.5, 50.5]], rev(FS.slice(0, 7)), [[29.0, 47.9], [28.2, 48.3], [27.0, 49.0], [25.8, 48.9], [24.5, 49.2]]);
// Poland between the Oder, the Baltic, the Aesti, the Bug and the Carpathians, which europe-west leaves empty after 454
const R_POLAND = ring(
  [[14.72, 52.07], [14.55, 52.35], [14.65, 52.6], [14.4, 52.8], [14.35, 53.0], [14.55, 53.43], [14.35, 53.8], [13.7, 54.8], [17.5, 55.0], [19.7, 54.7]],
  [[19.8, 54.4], [20.05, 53.9], [20.2, 53.4], [21.6, 53.1], [22.8, 52.55], [23.66, 52.1], [24.0, 50.6], [23.4, 49.9]],
  rev(CARP_N).slice(0, 4),
  [[17.95, 49.65], [17.2, 50.25], [16.55, 50.35], [16.0, 50.62], [15.3, 50.8], [14.85, 50.92], [14.98, 51.6]],
);
// ---------------------------------------------------------------- the forests beyond the steppe

// the Balts of the upper Dnieper and the Dvina, east of the Aesti (whose edge is copied from europe-west)
const BALT_E: Pt[] = [[28.5, 56.6], [31.5, 56.9], [34.0, 56.3], [36.0, 55.3], [36.2, 54.0]];
const R_EAST_BALTS = ring(
  [[24.0, 53.1], [26.5, 53.4], [29.0, 53.8], [31.0, 54.6], [31.0, 56.0]],
  BALT_E,
  [[35.5, 53.0], [34.0, 52.3], [32.5, 51.8], [31.0, 52.2], [29.0, 52.6], [26.5, 52.4], [24.0, 52.3]],
);
// the Finno-Ugric forest peoples from the upper Volga to the Urals, east of europe-west's Finns
const R_VOLGA_FINNS = ring(
  [[30.5, 57.5], [32.5, 58.2], [34.5, 59.2], [36.0, 60.5], [35.0, 62.0], [36.0, 63.5], [45.0, 63.5], [55.0, 63.0], [60.0, 62.5], [59.5, 58.0]],
  rev(SAR_N).slice(0, 5),
  [[46.0, 52.5], [44.0, 52.3], [42.0, 52.2], [40.0, 52.4], [38.0, 53.2]],
  rev(BALT_E),
);
const R_MAC_PHILIP = [R_MAC_LOWER, R_MAC_UPPER_PHILIP, R_MAC_EAST, R_MAC_EAST_COAST];
const R_MAC_DIADOCHI = [R_MAC_LOWER, R_MAC_UPPER_PHILIP, R_MAC_EAST, R_MAC_EAST_COAST, R_CHALCIDICE, R_THESSALY];
const R_MAC_ALEX = [R_MAC_LOWER, R_MAC_UPPER_PHILIP, R_MAC_EAST, R_MAC_EAST_COAST, R_CHALCIDICE, R_THESSALY, R_THRACE_MAC];

export const polities: WorldPolity[] = [
  {
    id: 'phrygia',
    name: 'Phrygia',
    aka: 'the Phrygians',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -750,
    summary:
      'The Phrygians built a kingdom in the uplands of central Anatolia, ruled from Gordion on the Sangarius, where their kings lie under great earth mounds. Its most famous king, Midas, appears in Assyrian letters as Mita of Mushki, and Herodotus says he was the first foreign king to send an offering to Delphi. Cimmerian raiders broke the kingdom early in the seventh century, and the story went that Midas took his own life.',
    sources: ['Herodotus 1.14', 'Strabo 1.3.21', 'Sargon II, Annals', 'Rose and Darbyshire (eds.), The New Chronology of Iron Age Gordion'],
    phases: [
      { from: -950, to: -741, rings: [R_PHRYGIA_CORE], note: 'A kingdom grows up around Gordion on the Sangarius.' },
      { from: -740, to: -696, rings: [R_PHRYGIA], note: 'Under Midas, Phrygia reaches from the Lydian border to the Halys.' },
      { from: -695, to: -591, rings: [R_PHRYGIA_CORE], note: "After the Cimmerian invasions, Phrygian princes hold on around Gordion, more and more in Lydia's shadow." },
    ],
  },
  {
    id: 'lydia',
    name: 'Lydia',
    aka: 'the Lydians, in Homer the Maeonians',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -800,
    summary:
      'Lydia grew rich on the gold of the river Pactolus below its capital, Sardis, and Herodotus believed the Lydians were the first people to strike coins. Gyges took the throne around 680 BCE, and his heirs pushed east to the Halys, where a war with the Medes ended in 585 BCE, Herodotus says, because an eclipse frightened both armies into making peace. Croesus, the last king, made the Greek cities of Asia pay him tribute before Cyrus took Sardis around 546 BCE.',
    sources: ['Herodotus 1.6–94', 'Homer, Iliad 2.864–866', 'Ashurbanipal, Prism A', 'Roosevelt, The Archaeology of Lydia, from Gyges to Alexander'],
    phases: [
      { from: -1000, to: -681, rings: [R_LYDIA_1], note: "Herodotus's Heraclid kings rule the Hermus valley from Sardis. We know almost nothing about them." },
      {
        from: -680,
        to: -591,
        rings: [R_LYDIA_2],
        note: 'Gyges takes the throne around 680 BCE. A generation later Cimmerian raiders overrun Lydia and sack Sardis, all but its citadel.',
      },
      { from: -590, to: -561, rings: [R_LYDIA_4], note: 'Alyattes drives out the Cimmerians, takes Phrygia and meets the Medes on the Halys.' },
      { from: -560, to: -547, rings: [R_LYDIA_5], note: 'Croesus makes the Greek cities of the coast pay tribute and rules everything west of the Halys except Lycia and Cilicia.' },
    ],
  },
  {
    id: 'carians',
    name: 'the Carians',
    family: 'near-eastern',
    kind: 'peoples',
    rank: 3,
    knownFrom: -1000,
    summary:
      'The Carians lived in the hills south of the Maeander, behind the Greek cities of the coast, and wrote their Anatolian language in an alphabet of their own that scholars have only learned to read in the last few decades. They were famous as soldiers for hire, and Carian mercenaries scratched their names on monuments in Egypt. Croesus brought them under Lydia around 560 BCE.',
    sources: ['Herodotus 1.146, 1.171', 'Homer, Iliad 2.867', 'Adiego, The Carian Language'],
    phases: [{ from: -1000, to: -561, rings: [R_CARIA] }],
  },
  {
    id: 'lycians',
    name: 'the Lycians',
    aka: 'the Termilae',
    family: 'near-eastern',
    kind: 'peoples',
    rank: 3,
    knownFrom: -800,
    summary:
      "The Lycians lived in the mountains and river valleys of Anatolia's south-west corner and spoke a language closely related to Luwian. They called themselves Trmmili, which Herodotus wrote as Termilae. Homer knew them as Troy's most loyal allies, led by Sarpedon and Glaucus. Croesus never conquered them, and when the Persian general Harpagus came in the 540s BCE, Herodotus says the men of Xanthos burned their own families and fought to the last.",
    sources: ['Herodotus 1.173–176', 'Homer, Iliad 2.876–877', 'Keen, Dynastic Lycia'],
    phases: [{ from: -1000, to: -547, rings: [R_LYCIA] }],
  },
  {
    id: 'tabal',
    name: 'Tabal',
    family: 'near-eastern',
    kind: 'confederation',
    rank: 3,
    summary:
      'Tabal was the Assyrian name for a cluster of small kingdoms on the plateau that the Greeks later called Cappadocia. Their kings carved inscriptions in Luwian hieroglyphs, the old script of the Hittite world, and Shalmaneser III counted twenty-four of them in 837 BCE. Sargon II made part of Tabal a province for a few years, and its last kings we hear of were sending gifts to Ashurbanipal around 660 BCE.',
    sources: ['Shalmaneser III, Annals', 'Sargon II, Annals', 'Hawkins, Corpus of Hieroglyphic Luwian Inscriptions', 'Bryce, The World of the Neo-Hittite Kingdoms'],
    phases: [{ from: -1000, to: -641, rings: [R_TABAL], note: 'Luwian kings on the plateau south of the Halys.' }],
  },
  {
    id: 'melid',
    name: 'Melid',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Melid, the great mound of Arslantepe outside modern Malatya, was one of the kingdoms that carried Hittite traditions into the first millennium, with lion gates and royal reliefs in the old style. It sat where Assyria and Urartu both wanted influence and paid tribute to each in turn, until Sargon II annexed it in 712 BCE.',
    sources: ['Sargon II, Annals', 'Hawkins, Corpus of Hieroglyphic Luwian Inscriptions', 'Bryce, The World of the Neo-Hittite Kingdoms'],
    phases: [{ from: -1000, to: -712, rings: [R_MELID] }],
  },
  {
    id: 'cilicia',
    name: 'Cilicia',
    aka: 'the Cilicians',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -800,
    summary:
      'In the eighth century the plain around Adana was the kingdom of Que, whose rulers set up inscriptions in both Luwian and Phoenician, while the rugged country to the west was Hilakku, which gave the region its later name. Assyria ruled Que as a province from the late eighth century. Once Assyria fell, kings who bore the name or title Syennesis held the whole of Cilicia, and one of them helped broker the peace between Lydia and the Medes in 585 BCE.',
    sources: ['Herodotus 1.74', 'Sargon II, Annals', 'Kilamuwa inscription (KAI 24)', 'Goldman, Excavations at Gözlü Kule, Tarsus', 'Çambel, Corpus of Hieroglyphic Luwian Inscriptions II: Karatepe-Aslantaş', 'Bryce, The World of the Neo-Hittite Kingdoms'],
    phases: [
      { from: -1000, to: -721, rings: [R_QUE, R_HILAKKU], note: 'Que holds the plain and Hilakku the mountains to the west.' },
      { from: -720, to: -626, rings: [R_HILAKKU], note: 'Que becomes an Assyrian province, and Hilakku keeps its freedom in the mountains.' },
      { from: -625, to: -547, rings: [R_QUE, R_HILAKKU], note: 'With Assyria gone, the Syennesis kings rule the plain and the mountains together.' },
    ],
  },
  {
    id: 'cappadocians',
    name: 'the Cappadocians',
    aka: 'the Syrians',
    family: 'near-eastern',
    kind: 'peoples',
    rank: 3,
    knownFrom: -547,
    summary:
      "Once the Luwian kings of Tabal drop out of the Assyrian records, the plateau the Greeks later called Cappadocia belonged to peoples we know only dimly. Herodotus says the Greeks called the Cappadocians Syrians, and he tells how Croesus crossed the Halys against them in 547 BCE and took Pteria, which many archaeologists place at the great walled city on Kerkenes Dağ. Inside the bend of the Halys, at Kerkenes and Boğazköy, people wrote and built in the Phrygian way.",
    sources: ['Herodotus 1.72, 1.76, 7.72', 'Strabo 12.3.9', 'Summers, "The Identification of the Iron Age City on Kerkenes Dağ in Central Anatolia"', 'Bryce, The World of the Neo-Hittite Kingdoms'],
    phases: [
      {
        from: -640,
        to: -547,
        rings: [R_CAPPADOCIANS],
        note: 'With Tabal gone, the plateau east of the Halys is a country of small lordships between Lydia, Cilicia and, from 585 BCE, the Medes.',
      },
    ],
  },
  {
    id: 'greek-poleis',
    name: 'the Greek city-states',
    aka: 'Hellas',
    family: 'hellenistic',
    kind: 'city-states',
    rank: 1,
    knownFrom: -1000,
    summary:
      "In these centuries Greece meant hundreds of small self-governing cities, each with its own laws and its own calendar, scattered from the Black Sea to Cyrenaica and held together by a shared language and shared festivals such as the Olympic Games. The globe draws them as one family, Athens's fifth-century allies on the coast of Asia among them, and the free cities drop away one by one as Lydia, Persia, Macedon and finally Rome take them over.",
    sources: [
      'Herodotus',
      'Thucydides',
      'Hansen and Nielsen (eds.), An Inventory of Archaic and Classical Poleis',
      'Tsetskhladze (ed.), Greek Colonisation: An Account of Greek Colonies and Other Settlements Overseas',
      'Meiggs, The Athenian Empire',
      'Demosthenes 15, On the Freedom of the Rhodians',
      'Diodorus 16.7.3',
      'Arrian, Anabasis 3.24.4',
      'Livy 33.20',
    ],
    phases: [
      {
        from: -1000,
        to: -821,
        rings: [R_GREECE_EARLY, R_AMBRACIA, R_THESSALY, R_IONIA, R_NE_ISLES, R_CYPRUS],
        name: 'the Greeks',
        note: 'Greek communities ring the Aegean from Thessaly to Crete and across to the coast of Asia, and Greek kings rule most of Cyprus.',
      },
      {
        // a round date from the archaeology of the first Phoenician temple at Kition
        from: -820,
        to: -751,
        rings: [R_GREECE_EARLY, R_AMBRACIA, R_THESSALY, R_IONIA, R_NE_ISLES, R_CYPRUS_GR],
        name: 'the Greeks',
        note: 'Phoenicians from Tyre settle at Kition on the south coast of Cyprus, and the rest of the island stays with its Greek kings.',
      },
      {
        from: -750,
        to: -681,
        rings: [R_GREECE_EARLY, R_AMBRACIA, R_THESSALY, R_IONIA, R_NE_ISLES, R_CYPRUS_GR, R_CHALCIDICE, R_CORCYRA, R_ASTACUS, R_PROPONTIS_ASIA],
        note: 'Euboeans settle the peninsula of Chalcidice, Corinthians found Corcyra in 733 BCE, and the first Greek towns go up on the Asian shore of the Propontis.',
      },
      {
        from: -680,
        to: -631,
        rings: [
          R_GREECE_EARLY, R_AMBRACIA, R_THESSALY, R_IONIA, R_NE_ISLES, R_CYPRUS_GR, R_CHALCIDICE, R_CORCYRA, R_THRACE_COAST, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM,
          R_CHALCEDON, R_ASTACUS, R_PROPONTIS_ASIA,
        ],
        note: 'Parians settle Thasos, and Megarians and others found Byzantium, Chalcedon and the towns of the Propontis.',
      },
      {
        from: -630,
        to: -561,
        rings: [
          R_GREECE_EARLY, R_AMBRACIA, R_THESSALY, R_IONIA, R_NE_ISLES, R_CYPRUS_GR, R_CHALCIDICE, R_CORCYRA, R_THRACE_COAST, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM,
          R_CHALCEDON, R_ASTACUS, R_PROPONTIS_ASIA, R_WEST_PONTIC, R_OLBIA, R_SINOPE, R_BOSPORUS_CITIES, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA,
        ],
        note: 'Milesians plant cities round the Black Sea, from Histria and Olbia to Panticapaeum and Sinope, and settlers from Thera found Cyrene in about 631 BCE.',
      },
      {
        from: -560,
        to: -547,
        rings: [
          R_GREECE_EARLY, R_AMBRACIA, R_THESSALY, R_NE_ISLES, R_CYPRUS_GR, R_CHALCIDICE, R_CORCYRA, R_THRACE_COAST, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM,
          R_WEST_PONTIC, R_OLBIA, R_SINOPE, R_HERACLEA, R_BOSPORUS_CITIES, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA,
        ],
        note: 'Croesus of Lydia makes the cities of Ionia and Aeolis pay him tribute, and Heraclea is founded on the Black Sea.',
      },
      {
        from: -546,
        to: -526,
        rings: [
          R_GREECE_EARLY, R_AMBRACIA, R_THESSALY, R_CYPRUS_GR, R_CHALCIDICE, R_CORCYRA, R_THRACE_COAST, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM,
          R_WEST_PONTIC, R_OLBIA, R_BOSPORUS_CITIES, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA,
        ],
        outer: [R_HERACLEA, R_SINOPE],
        note: "Cyrus's general Harpagus conquers the Greek cities of Asia, and the islands off the coast come to terms with Persia.",
      },
      {
        from: -525,
        to: -480,
        rings: [
          R_GREECE_EARLY, R_AMBRACIA, R_THESSALY, R_CHALCIDICE, R_CORCYRA, R_THRACE_COAST, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_BOSPORUS_CITIES, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA,
        ],
        outer: [R_HERACLEA, R_SINOPE],
        note: 'The kings of Cyprus submit to Cambyses, and in 512 BCE Darius brings the Thracian coast under Persia.',
      },
      {
        from: -479,
        to: -422,
        rings: [
          R_GREECE, R_AMBRACIA, R_THESSALY, R_CHALCIDICE, R_CORCYRA, R_THRACE_COAST, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM,
          R_IONIA, R_NE_ISLES, R_HELLESPONT_ASIA, R_PROPONTIS_ASIA, R_ASTACUS, R_CHALCEDON,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA,
        ],
        outer: [R_HERACLEA, R_SINOPE],
        note: 'After the Persian Wars Athens leads the Delian League, and the alliance hardens into an Athenian empire that takes in the islands, Ionia, the Greek peninsulas of Caria and the cities of the straits. The little towns of the Troad coast, Assos, Hamaxitus and Lamponeia among them, paid Athens tribute too, but the globe leaves that thin strip with the Persian satrapy behind it.',
      },
      {
        from: -421,
        to: -405,
        rings: [
          R_GREECE, R_AMBRACIA, R_THESSALY, R_CHALCIDICE, R_CORCYRA, R_THRACE_COAST, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM,
          R_IONIA, R_NE_ISLES, R_HELLESPONT_ASIA, R_PROPONTIS_ASIA, R_ASTACUS, R_CHALCEDON,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA,
        ],
        outer: [R_HERACLEA, R_SINOPE],
        note: 'Settlers from Heraclea Pontica found Chersonesus in the Crimea.',
      },
      {
        from: -404,
        to: -391,
        rings: [
          R_GREECE, R_AMBRACIA, R_THESSALY, R_CHALCIDICE, R_CORCYRA, R_THRACE_COAST, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM, R_NE_ISLES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_HERACLEA, R_SINOPE, R_TRAPEZUS, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA,
        ],
        note: 'Athens loses the Peloponnesian War, and Sparta and Persia fight over the cities of the Asian coast, while the islands off it and the Greek cities of the Black Sea stay out of Persian hands.',
      },
      {
        from: -390,
        to: -360,
        rings: [
          R_GREECE, R_AMBRACIA, R_THESSALY, R_CHALCIDICE, R_CORCYRA, R_THRACE_COAST, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM, R_NE_ISLES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_HERACLEA, R_SINOPE, R_TRAPEZUS, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        note: "Around 390 BCE Syracusans settle Issa on the island of Vis, most likely sent by Dionysius I, and in 386 BCE the King's Peace confirms Persia's hold on the cities of Asia while leaving the other Greeks free.",
      },
      {
        from: -359,
        to: -353,
        rings: [
          R_GREECE, R_AMBRACIA, R_THESSALY, R_CHALCIDICE, R_CORCYRA, R_THRACE_COAST_E, R_THASOS, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM, R_NE_ISLES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_HERACLEA, R_SINOPE, R_TRAPEZUS, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        note: "Philip II of Macedon takes Amphipolis in 357 BCE and the Greek towns of the coast between the Strymon and the Nestos. From about 355 BCE, after their war with Athens, Rhodes, Kos and Chios fall under Mausolus and then Artemisia, the King's satraps in Caria, who garrison Rhodes and Kos and back the oligarchs of Chios; the globe still leaves the islands outside the Persian empire.",
      },
      {
        from: -352,
        to: -349,
        rings: [
          R_GREECE, R_AMBRACIA, R_CHALCIDICE, R_CORCYRA, R_THRACE_COAST_E, R_THASOS, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM, R_NE_ISLES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_HERACLEA, R_SINOPE, R_TRAPEZUS, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        note: 'Philip II of Macedon beats the Phocians at the Crocus Field in 352 BCE, and the Thessalians make him the head of their league.',
      },
      {
        from: -348,
        to: -344,
        rings: [
          R_GREECE, R_AMBRACIA, R_CORCYRA, R_THRACE_COAST_E, R_THASOS, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM, R_NE_ISLES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_HERACLEA, R_SINOPE, R_TRAPEZUS, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        note: 'Philip destroys Olynthus in 348 BCE and takes the cities of Chalcidice.',
      },
      {
        from: -343,
        to: -342,
        rings: [
          R_GREECE, R_AMBRACIA, R_CORCYRA, R_THRACE_COAST_E, R_THASOS, R_CHERSONESE, R_PROPONTIS, R_BYZANTIUM, R_NE_ISLES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_HERACLEA, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        outer: [R_SINOPE],
        note: "Sinope and its colony Trapezus are counted among the Persian king's subjects, while Heraclea keeps its own tyrants.",
      },
      {
        from: -341,
        to: -335,
        rings: [
          R_GREECE, R_AMBRACIA, R_CORCYRA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_NE_ISLES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_HERACLEA, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        outer: [R_SINOPE],
        note: 'Philip conquers Thrace, and after his victory at Chaeronea in 338 BCE the Greek states join the League of Corinth under Macedonian leadership.',
      },
      {
        from: -334,
        to: -333,
        rings: [
          R_GREECE, R_AMBRACIA, R_CORCYRA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_SAMOS,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_HERACLEA, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        outer: [R_SINOPE, R_NE_ISLES],
        note: "Alexander crosses into Asia, and his fleet and Persia's fight over the islands off its coast, but Samos, where Athenian settlers have farmed since Timotheus drove out its Persian garrison in 365 BCE, stays Athenian. Chalcedon on the Bosporus, which no source puts on either side in these two years, is left to itself.",
      },
      {
        from: -332,
        to: -323,
        rings: [
          R_GREECE, R_AMBRACIA, R_CORCYRA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_SAMOS,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_CYRENAICA, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        outer: [R_NE_ISLES],
        note: "With Persian rule in Asia Minor gone, Sinope is left to itself, though its envoys were still with Darius in 330 BCE and Alexander treated the city as the King's subject rather than a member of his Greek league.",
      },
      {
        from: -322,
        to: -302,
        rings: [
          R_GREECE, R_AMBRACIA, R_CORCYRA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_LESBOS, R_RHODES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        outer: [R_NE_ISLES],
        note: 'Cyrene passes to Ptolemy, and the cities of Greece live in the shadow of the Macedonian kings, many of them banding together in the Aetolian and Achaean Leagues.',
      },
      {
        from: -301,
        to: -296,
        rings: [
          R_GREECE_DEM, R_AMBRACIA, R_CORCYRA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_LESBOS, R_RHODES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_AMISUS, R_TRAPEZUS, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        outer: [R_NE_ISLES],
        note: 'Demetrius keeps his garrison on the Acrocorinth after Ipsus, and with Antigonus dead, Amisus and Trapezus on the Black Sea answer to no king.',
      },
      {
        from: -295,
        to: -295,
        rings: [
          R_GREECE_DEM, R_CORCYRA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_LESBOS, R_RHODES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_AMISUS, R_TRAPEZUS, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        outer: [R_NE_ISLES],
        note: 'Pyrrhus of Epirus takes Ambracia and makes it his capital.',
      },
      {
        from: -294,
        to: -281,
        rings: [
          R_GREECE_294, R_CORCYRA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_LESBOS, R_RHODES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_AMISUS, R_TRAPEZUS, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        outer: [R_NE_ISLES],
        note: 'Demetrius seizes Macedon in 294 BCE and from there lords it over the cities of Greece, with garrisons in the Piraeus and Chalcis as well as on the Acrocorinth. He loses Macedon in 288, but the garrisons stay, held for him and then for his son Antigonus Gonatas.',
      },
      {
        from: -280,
        to: -278,
        rings: [
          R_GREECE_294, R_CORCYRA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_LESBOS, R_RHODES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_TRAPEZUS, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        outer: [R_NE_ISLES],
        note: 'Amisus comes under the new kings of Pontus at some point in the third century; we cannot date it more closely.',
      },
      {
        from: -277,
        to: -244,
        rings: [
          R_GREECE_277, R_CORCYRA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_LESBOS, R_RHODES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_TRAPEZUS, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        outer: [R_NE_ISLES],
        note: 'Antigonus Gonatas, king of Macedon again, keeps his garrisons in Chalcis, the Piraeus and the Acrocorinth, and Thera takes a Ptolemaic one.',
      },
      {
        from: -243,
        to: -230,
        rings: [
          R_GREECE_243, R_CORCYRA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_LESBOS, R_RHODES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_TRAPEZUS, R_EPIDAMNUS, R_APOLLONIA, R_ISSA,
        ],
        outer: [R_NE_ISLES],
        note: 'Aratus of Sicyon takes the Acrocorinth for the Achaean League in 243 BCE.',
      },
      {
        from: -229,
        to: -225,
        rings: [
          R_GREECE_229, R_AMBRACIA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_LESBOS, R_RHODES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_TRAPEZUS,
        ],
        outer: [R_NE_ISLES],
        note: 'The Macedonian garrison leaves the Piraeus, and after the First Illyrian War Corcyra, Apollonia, Epidamnus and Issa come under Roman protection.',
      },
      {
        from: -224,
        to: -201,
        rings: [
          R_GREECE_224, R_AMBRACIA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_LESBOS, R_RHODES,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_TRAPEZUS,
        ],
        outer: [R_NE_ISLES],
        note: 'Antigonus Doson gets the Acrocorinth back as his price for helping the Achaeans against Sparta.',
      },
      {
        // near-east's Seleucid and Ptolemaic phases cut these three places out of Asia from 200, so they start here too
        from: -200,
        to: -197,
        rings: [
          R_GREECE_224, R_AMBRACIA, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_LESBOS, R_RHODES, R_SMYRNA, R_HALICARNASSUS, R_CAUNUS,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_TRAPEZUS,
        ],
        outer: [R_NE_ISLES],
        note: 'Smyrna keeps its freedom while Antiochus III takes back the Ionian coast, and in 197 BCE Rhodes protects Caunus, Myndus and Halicarnassus against him (Livy 33.20). Until then those three were still Ptolemaic, but the globe draws Egypt losing the whole coast in 200, so it shows them free from that year.',
      },
      {
        from: -196,
        to: -189,
        rings: [
          R_GREECE_196, R_AMBRACIA, R_THESSALY, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_CHALCEDON, R_LESBOS, R_RHODES, R_NE_ISLES, R_SMYRNA, R_HALICARNASSUS, R_CAUNUS,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_TRAPEZUS,
        ],
        note: 'Flamininus proclaims the freedom of the Greeks at the Isthmian Games of 196 BCE, and Thessaly is free of Macedon. In Asia, Smyrna, Halicarnassus, Myndus and the islands off the coast hold out against Antiochus III.',
      },
      {
        from: -188,
        to: -184,
        rings: [
          R_GREECE_196, R_AMBRACIA, R_THESSALY, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_LESBOS, R_RHODES, R_NE_ISLES, R_HALICARNASSUS, R_CAUNUS, R_CHALCEDON,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_SINOPE, R_HERACLEA, R_TRAPEZUS,
        ],
        note: "After the peace of Apamea, Chios, Samos and Kos stay free as allies of Rome, and Rhodes keeps Caunus, which it bought from Ptolemy's generals.",
      },
      {
        from: -183,
        to: -147,
        rings: [
          R_GREECE_196, R_AMBRACIA, R_THESSALY, R_THASOS, R_SAMOTHRACE, R_BYZANTIUM, R_LESBOS, R_RHODES, R_NE_ISLES, R_HALICARNASSUS, R_CAUNUS, R_CHALCEDON,
          R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_KERKINITIS, R_HERACLEA, R_TRAPEZUS,
        ],
        note: 'Pharnaces I of Pontus takes Sinope and makes it his capital.',
      },
      {
        from: -146,
        to: -120,
        rings: [R_CRETE, R_RHODES, R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_HERACLEA, R_CHALCEDON, R_TRAPEZUS],
        note: 'Rome sacks Corinth in 146 BCE, and the free Greek world shrinks to Crete, Rhodes and the cities of the Black Sea.',
      },
      {
        from: -119,
        to: -108,
        rings: [R_CRETE, R_RHODES, R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_CHERSONESUS, R_HERACLEA, R_CHALCEDON],
        note: 'Trapezus passes to Mithridates VI of Pontus.',
      },
      {
        from: -107,
        to: -75,
        rings: [R_CRETE, R_RHODES, R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_HERACLEA, R_CHALCEDON],
        note: 'Chersonesus calls on Mithridates of Pontus against the Scythians and passes into his kingdom.',
      },
      {
        from: -74,
        to: -71,
        rings: [R_CRETE, R_RHODES, R_WEST_PONTIC, R_OLBIA, R_TYRAS, R_HERACLEA],
        note: 'Nicomedes IV of Bithynia dies and leaves his kingdom to Rome, and Chalcedon, which had passed to the Bithynian kings at a date we cannot fix, goes with it.',
      },
      {
        from: -70,
        to: -68,
        rings: [R_CRETE, R_RHODES, R_OLBIA, R_TYRAS],
        note: 'Roman armies take the west Pontic cities and Heraclea, and in 69 BCE Metellus lands on Crete.',
      },
      { from: -67, to: -56, rings: [R_RHODES, R_OLBIA, R_TYRAS], note: 'Metellus finishes the conquest of Crete in 67 BCE.' },
      { from: -55, to: -43, rings: [R_RHODES], note: "Burebista's Getae sack Olbia, and Rhodes is left as the last free Greek state of the Aegean." },
    ],
  },
  {
    id: 'argead-macedon',
    name: 'Macedon',
    aka: 'the Macedonians',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 1,
    knownFrom: -700,
    summary:
      'Macedon began as a small kingdom of horse-breeding hill country round Aigai, whose Argead kings claimed descent from Heracles; Herodotus says Alexander I had to prove he was Greek before he could run at Olympia. Philip II made it the strongest power in the Balkans between 359 and 336 BCE, and his son Alexander led its army through the whole Persian empire to the Indus in eleven years of campaigning. Alexander died at Babylon in 323 BCE, and his generals divided what he had won.',
    sources: [
      'Hesiod, Catalogue of Women',
      'Herodotus 5.17–22, 8.137–139',
      'Thucydides 2.99',
      'Arrian, Anabasis of Alexander',
      'Hammond and Griffith, A History of Macedonia, vol. II',
      'Bosworth, Conquest and Empire: The Reign of Alexander the Great',
    ],
    phases: [
      { from: -700, to: -480, rings: [R_MAC_EARLY], note: 'Argead kings rule the coastal plain and the hills round Aigai, and from about 510 BCE they answer to Persia.' },
      {
        from: -479,
        to: -360,
        rings: [R_MAC_LOWER],
        outer: [R_MAC_UPPER],
        note: 'With the Persians gone, Alexander I pushes the kingdom east to the Strymon, while the upland cantons keep kings of their own.',
      },
      {
        from: -359,
        to: -353,
        rings: R_MAC_PHILIP,
        outer: [R_PAEONIA],
        note: 'Philip II unites the uplands, beats the Illyrians and takes Amphipolis and the gold mines of Mount Pangaeum.',
      },
      {
        from: -352,
        to: -349,
        rings: [...R_MAC_PHILIP, R_THESSALY],
        outer: [R_PAEONIA],
        note: 'Victory over the Phocians at the Crocus Field makes Philip the head of the Thessalian League.',
      },
      {
        from: -348,
        to: -342,
        rings: [...R_MAC_PHILIP, R_CHALCIDICE, R_THESSALY],
        outer: [R_PAEONIA],
        note: 'Philip destroys Olynthus and takes Chalcidice.',
      },
      { from: -341, to: -339, rings: R_MAC_ALEX, outer: [R_PAEONIA], note: 'Philip conquers the Odrysian kingdom and rules Thrace to the Black Sea.' },
      {
        from: -338,
        to: -337,
        rings: R_MAC_ALEX,
        outer: [R_PAEONIA, R_GREECE],
        note: 'Victory at Chaeronea makes Philip leader of the Greeks through the League of Corinth.',
      },
      {
        from: -336,
        to: -335,
        rings: R_MAC_ALEX,
        outer: [R_PAEONIA, R_GREECE],
        note: 'Philip is murdered. Alexander razes rebel Thebes and campaigns north to the Danube.',
      },
      // from the crossing into Asia this is Alexander's empire, not the kingdom of Macedon: its
      // name went where the land's centre was (in Egypt in 332, in Afghanistan by 329), and
      // a reader took Macedon to be there. the empire's name sits in the middle of what he held
      {
        from: -334,
        to: -333,
        name: "Alexander's empire",
        rings: [...R_MAC_ALEX, R_ALEX_334],
        outer: [R_PAEONIA, R_GREECE],
        note: 'Alexander crosses into Asia, wins at the Granicus and takes the west of Asia Minor.',
      },
      {
        from: -332,
        to: -332,
        name: "Alexander's empire",
        // the computed centre is in Upper Egypt, his last conquest of the year. Syria is the middle
        label: [37.2, 35.3],
        rings: [...R_MAC_ALEX, R_ALEX_ANATOLIA_S, R_ALEX_LEVANT, R_CYPRUS],
        outer: [R_PAEONIA, R_GREECE, R_PAPHLAGONIA],
        note: 'After Issus, Asia Minor, Syria, Phoenicia and Egypt fall to Alexander.',
      },
      {
        from: -331,
        to: -331,
        name: "Alexander's empire",
        label: [37.2, 35.3],
        rings: [...R_MAC_ALEX, R_ALEX_ANATOLIA_S, R_ALEX_LEVANT, R_CYPRUS, R_ALEX_MESOPOTAMIA],
        outer: [R_PAEONIA, R_GREECE, R_PAPHLAGONIA],
        note: 'Victory at Gaugamela gives Alexander Babylon and Susa.',
      },
      {
        from: -330,
        to: -330,
        name: "Alexander's empire",
        rings: [...R_MAC_ALEX, R_ALEX_ANATOLIA_S, R_ALEX_LEVANT, R_CYPRUS, R_ALEX_MESOPOTAMIA, R_ALEX_IRAN],
        outer: [R_PAEONIA, R_GREECE, R_PAPHLAGONIA],
        note: 'Persepolis and Ecbatana fall, and Darius III is murdered by his own officers.',
      },
      {
        from: -329,
        to: -327,
        name: "Alexander's empire",
        // the computed centre falls in Afghanistan, where the eastern provinces make the shape widest.
        // central Iran is halfway between Pella and the Indus
        label: [52.5, 32.8],
        rings: [...R_MAC_ALEX, R_ALEX_ANATOLIA_S, R_ALEX_LEVANT, R_CYPRUS, R_ALEX_MESOPOTAMIA, R_ALEX_IRAN, R_ALEX_EAST],
        outer: [R_PAEONIA, R_GREECE, R_PAPHLAGONIA],
        note: 'Alexander fights his way through Bactria and Sogdia to the Jaxartes.',
      },
      {
        from: -326,
        to: -323,
        name: "Alexander's empire",
        label: [52.5, 32.8],
        rings: [...R_MAC_ALEX, R_ALEX_ANATOLIA_S, R_ALEX_LEVANT, R_CYPRUS, R_ALEX_MESOPOTAMIA, R_ALEX_IRAN, R_ALEX_EAST],
        outer: [R_PAEONIA, R_GREECE, R_PAPHLAGONIA, OUT_PUNJAB],
        note: 'Alexander beats Porus on the Hydaspes, but his army will go no further than the Hyphasis. He dies at Babylon in June 323 BCE.',
      },
    ],
  },
  {
    id: 'epirus',
    name: 'Epirus',
    aka: 'the Molossians; later the Epirote League',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -700,
    summary:
      "Epirus was a land of mountain tribes round the old oracle of Zeus at Dodona, and the kings of the strongest tribe, the Molossians, traced their line to Achilles's son Neoptolemus. In the 290s their king Pyrrhus made Epirus a power, fighting Macedon and then Rome, and his victories over the Romans cost him so many men that they gave us the phrase “Pyrrhic victory”. After the monarchy fell around 232 BCE the Epirotes governed themselves as a league, until in 167 BCE Rome sacked their towns and, Livy says, enslaved 150,000 people.",
    sources: ['Homer, Iliad 16.233–235', 'Herodotus 5.92, 6.127', 'Plutarch, Pyrrhus', 'Thucydides 1.136–137, 2.80', 'Livy 45.34', 'Hammond, Epirus'],
    phases: [
      {
        from: -700,
        to: -471,
        rings: [R_MOLOSSIA],
        name: 'the Molossians',
        note: "The Molossians hold the uplands round Dodona, whose oracle of Zeus was already old in Homer's day.",
      },
      { from: -470, to: -343, rings: [R_MOLOSSIA], name: 'the Molossian kingdom', note: 'Molossian kings rule the uplands round Dodona.' },
      {
        from: -342,
        to: -296,
        rings: [R_EPIRUS],
        note: 'Philip II puts his brother-in-law Alexander on the Molossian throne, and the Epirote tribes unite under him.',
      },
      { from: -295, to: -289, rings: [R_EPIRUS, R_AMBRACIA], note: 'Pyrrhus takes Ambracia and makes it his capital.' },
      {
        from: -288,
        to: -286,
        rings: [R_EPIRUS, R_AMBRACIA, R_MAC_LOWER_W, R_MAC_UPPER_PHILIP, R_THESSALY],
        note: 'Pyrrhus and Lysimachus drive out Demetrius and share Macedon between them, Pyrrhus taking the west and Thessaly.',
      },
      {
        from: -285,
        to: -232,
        rings: [R_EPIRUS, R_AMBRACIA],
        note: 'Lysimachus pushes Pyrrhus out of Macedon. Pyrrhus fights Rome in Italy from 280 to 275 BCE, briefly wins Macedon back, and is killed in a street fight at Argos in 272.',
      },
      { from: -231, to: -167, rings: [R_EPIRUS], note: 'The royal line dies out, and the Epirotes govern themselves as a league.' },
    ],
  },
  {
    id: 'antipatrid-macedon',
    name: 'Macedon of Antipater and Cassander',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -322,
    summary:
      "After Alexander died, his old general Antipater held Macedon and crushed the Greek revolt known as the Lamian War. Antipater's son Cassander fought his way to the throne, had Alexander's mother, widow and young son put to death, and took the title of king around 305 BCE; he founded Thessalonica and Cassandreia. His sons quarrelled after his death in 297, and Demetrius the Besieger seized the kingdom in 294.",
    sources: ['Diodorus 18–20', 'Plutarch, Demetrius', 'Hammond and Walbank, A History of Macedonia, vol. III', 'Errington, A History of the Hellenistic World'],
    phases: [
      {
        from: -322,
        to: -308,
        rings: R_MAC_DIADOCHI,
        outer: [R_PAEONIA, R_GREECE],
        note: 'Antipater wins the Lamian War and puts garrisons into Athens and other Greek cities.',
      },
      {
        from: -307,
        to: -295,
        rings: R_MAC_DIADOCHI,
        outer: [R_PAEONIA],
        name: 'the kingdom of Cassander',
        // the long name runs west over the Adriatic from the computed centre, so it sits east of the Axios
        label: [24.0, 41.15],
        note: "Demetrius the Besieger drives Cassander's men out of Athens, and around 305 BCE Cassander takes the title of king.",
      },
    ],
  },
  {
    id: 'antigonus',
    name: 'the kingdom of Antigonus the One-Eyed',
    aka: 'Antigonus Monophthalmus',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 1,
    knownFrom: -320,
    summary:
      "Antigonus, a one-eyed veteran of Philip's wars, was governor of Phrygia when Alexander died, and within a few years he had made himself master of nearly all of Asia; in 306 BCE he and his son Demetrius took the title of king, the first of Alexander's successors to do so. The others combined against him, and he died fighting them at Ipsus in Phrygia in 301 BCE, aged about eighty. Demetrius came out of the battle with the fleet, Cyprus and a string of ports and fortresses, and in 294 BCE he made himself king of Macedon.",
    sources: ['Diodorus 18–21', 'Plutarch, Eumenes and Demetrius', 'Polyaenus 5.19', 'Billows, Antigonos the One-Eyed and the Creation of the Hellenistic State'],
    phases: [
      // the royal title came in 306 BCE (see the summary), so before that these are his lands, not a kingdom
      {
        from: -320,
        to: -317,
        name: 'the lands of Antigonus the One-Eyed',
        rings: [R_ANTIG_1],
        note: 'After the settlement at Triparadisus, Antigonus holds Phrygia, Lycia and Pamphylia and leads the war against Eumenes.',
      },
      {
        from: -316,
        to: -313,
        name: 'the lands of Antigonus the One-Eyed',
        rings: [R_ALEX_ANATOLIA, R_ARIARATHES, R_PAPHLAGONIA, R_ANTIG_LEVANT, R_ALEX_MESOPOTAMIA, R_ANTIG_IRAN],
        outer: [R_ALEX_EAST],
        note: 'Antigonus defeats Eumenes and becomes master of Asia from the Aegean to Iran, while the far eastern governors keep their places.',
      },
      {
        from: -312,
        to: -307,
        name: 'the lands of Antigonus the One-Eyed',
        rings: [R_ALEX_ANATOLIA, R_ARIARATHES, R_PAPHLAGONIA, R_ANTIG_LEVANT],
        note: "Seleucus wins back Babylon, and Antigonus's power now ends at the Euphrates.",
      },
      {
        from: -306,
        to: -302,
        rings: [R_ALEX_ANATOLIA, R_ARIARATHES, R_PAPHLAGONIA, R_ANTIG_LEVANT, R_CYPRUS],
        note: 'Demetrius wins Cyprus in a sea battle off Salamis, and father and son take the title of king.',
      },
      {
        from: -301,
        to: -295,
        rings: [R_CYPRUS, R_TYRE_SIDON, R_CORINTH, R_EPH_MIL],
        name: 'the kingdom of Demetrius the Besieger',
        note: 'Antigonus dies at Ipsus, but his son Demetrius keeps the fleet, Cyprus, Tyre and Sidon, the Acrocorinth, and Ephesus and Miletus, until Ptolemy takes Cyprus in 295 or 294 BCE. Tyre and Sidon go to Ptolemy about then too, though some historians date their capture as late as about 287.',
      },
    ],
  },
  {
    id: 'lysimachus',
    name: 'the kingdom of Lysimachus',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -322,
    summary:
      "Lysimachus, one of Alexander's bodyguards, was given Thrace in 323 BCE and spent years fighting the Thracian king Seuthes III for it. His share of the victory over Antigonus at Ipsus brought him western Asia Minor, and in 285 he drove Pyrrhus out of Macedon, ruling for a few years from Thessaly to the Taurus. He fell in battle against Seleucus at Corupedium in 281 BCE, and his kingdom fell apart.",
    sources: ['Diodorus 18–21', 'Pausanias 1.9–10', 'Plutarch, Demetrius and Pyrrhus', 'Lund, Lysimachus: A Study in Early Hellenistic Kingship'],
    phases: [
      // he governs Thrace for the kings until he takes the title himself in 306
      { from: -322, to: -307, rings: [R_THRACE_LYS], name: 'Thrace under Lysimachus', note: 'Lysimachus takes over Thrace and fights Seuthes III, who keeps his own kingdom in the Tundzha valley.' },
      {
        from: -306,
        to: -302,
        rings: [R_THRACE_LYS],
        outer: [R_WEST_PONTIC],
        note: 'Lysimachus takes the title of king and has crushed a revolt of the Greek cities on the Black Sea coast.',
      },
      {
        from: -301,
        to: -295,
        rings: [R_THRACE_LYS, R_LYS_ASIA_301],
        outer: [R_WEST_PONTIC],
        note: 'Ipsus brings him western Asia Minor and Nicaea, though Demetrius holds on to Ephesus and Miletus for a few years.',
      },
      {
        from: -294,
        to: -289,
        rings: [R_THRACE_LYS, R_LYS_ASIA],
        outer: [R_WEST_PONTIC],
        note: "His general Lycus takes Ephesus from Demetrius's men.",
      },
      {
        from: -288,
        to: -286,
        rings: [R_THRACE_LYS, R_LYS_ASIA, R_MAC_LOWER_E, R_CHALCIDICE, R_MAC_EAST, R_MAC_EAST_COAST],
        outer: [R_WEST_PONTIC],
        note: 'He and Pyrrhus drive Demetrius out of Macedon and share it, Lysimachus taking the east.',
      },
      {
        from: -285,
        to: -282,
        rings: [R_THRACE_LYS, R_LYS_ASIA, ...R_MAC_DIADOCHI, R_PAEONIA],
        outer: [R_WEST_PONTIC, R_HERACLEA],
        note: 'He forces Pyrrhus out, rules all of Macedon and Thessaly, and takes Heraclea on the Black Sea.',
      },
    ],
  },
  {
    id: 'antigonid-macedon',
    name: 'Antigonid Macedon',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 1,
    knownFrom: -294,
    summary:
      'Demetrius the Besieger, son of Antigonus the One-Eyed, held Macedon for six years from 294 BCE, and his son Antigonus Gonatas won it back for good after beating a Celtic army near Lysimacheia in 277. His heirs ruled Macedon and Thessaly and kept garrisons in the key fortresses of Greece. Philip V fought Rome and lost at Cynoscephalae in 197 BCE, and his son Perseus lost the kingdom at Pydna in 168.',
    sources: ['Polybius', 'Livy 31–45', 'Plutarch, Demetrius, Aratus and Aemilius Paullus', 'Pausanias 2.8.6', 'Habicht, Athens from Alexander to Antony', 'Hammond and Walbank, A History of Macedonia, vol. III', 'Gabbert, Antigonus II Gonatas: A Political Biography'],
    phases: [
      {
        from: -294,
        to: -289,
        rings: [...R_MAC_DIADOCHI, R_CHALCIS, R_PIRAEUS, R_CORINTH],
        outer: [R_PAEONIA, R_GREECE_294],
        note: "Demetrius the Besieger has Cassander's son killed and takes the throne. He already holds the Acrocorinth, and once Athens surrenders to him in 294 he garrisons the Piraeus and Munychia, and Chalcis too.",
      },
      {
        from: -288,
        to: -278,
        rings: [R_CHALCIS, R_PIRAEUS, R_CORINTH],
        name: 'the Antigonid fortresses in Greece',
        note: 'Pyrrhus and Lysimachus drive Demetrius out of Macedon in 288 BCE, and he dies a prisoner of Seleucus in 283, but his son Antigonus Gonatas holds on to the Acrocorinth, Chalcis and the Piraeus through all of it.',
      },
      {
        from: -277,
        to: -244,
        rings: [...R_MAC_DIADOCHI, R_CHALCIS, R_PIRAEUS, R_CORINTH],
        outer: [R_PAEONIA],
        note: 'Antigonus Gonatas beats a Celtic army near Lysimacheia and wins Macedon back, with garrisons at Chalcis, the Piraeus and the Acrocorinth. For a few years around 249 BCE his rebel nephew Alexander holds Corinth and Chalcis against him.',
      },
      {
        from: -243,
        to: -230,
        rings: [...R_MAC_DIADOCHI, R_CHALCIS, R_PIRAEUS],
        outer: [R_PAEONIA],
        note: 'Aratus of Sicyon storms the Acrocorinth for the Achaean League.',
      },
      {
        from: -229,
        to: -225,
        rings: [...R_MAC_DIADOCHI, R_CHALCIS],
        outer: [R_PAEONIA],
        note: 'The garrison commander Diogenes hands the Piraeus back to the Athenians for a payment.',
      },
      {
        from: -224,
        to: -218,
        rings: [...R_MAC_DIADOCHI, R_CHALCIS, R_CORINTH],
        outer: [R_PAEONIA],
        note: 'Antigonus Doson takes back the Acrocorinth as the price of helping the Achaeans against Sparta.',
      },
      {
        from: -217,
        to: -197,
        rings: [...R_MAC_DIADOCHI, R_PAEONIA, R_CHALCIS, R_CORINTH],
        note: 'Philip V annexes Paeonia, and his alliance with Hannibal starts the first of his wars with Rome.',
      },
      {
        from: -196,
        to: -168,
        rings: [R_MAC_LOWER, R_MAC_UPPER_PHILIP, R_MAC_EAST, R_MAC_EAST_COAST, R_CHALCIDICE, R_PAEONIA],
        note: 'Beaten at Cynoscephalae in 197 BCE, Philip has to give up Thessaly and his fortresses in Greece.',
      },
    ],
  },
  {
    id: 'pergamon',
    name: 'the Attalid kingdom of Pergamon',
    aka: 'Pergamon',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -282,
    summary:
      "Pergamon began as a hilltop treasury. Philetaerus, Lysimachus's man in charge of 9,000 talents there, changed sides in 282 BCE and kept the money, and his heirs, the Attalids, won fame by beating the Galatians and spent their wealth on a great library and the Altar of Zeus. As Rome's loyal allies they were rewarded with most of Seleucid Asia Minor in 188 BCE, and the last king, Attalus III, left his kingdom to Rome in his will in 133.",
    sources: ['Strabo 13.4.1–2', 'Polybius 5.77–78, 18.41, 21.45–46', 'Hansen, The Attalids of Pergamon', 'Allen, The Attalid Kingdom: A Constitutional History'],
    phases: [
      {
        from: -282,
        to: -262,
        rings: [R_PERGAMON_1],
        name: 'Attalid Pergamon',
        note: 'Philetaerus holds Pergamon and its treasure, still nominally under the Seleucids.',
      },
      { from: -261, to: -239, rings: [R_PERGAMON_2], name: 'Attalid Pergamon', note: 'Eumenes I beats Antiochus I near Sardis and widens his lands.' },
      { from: -238, to: -229, rings: [R_PERGAMON_2], note: 'Attalus I defeats the Galatians and takes the title of king.' },
      {
        from: -228,
        to: -224,
        rings: [R_PERGAMON_5, R_SEL_WEST],
        note: 'Attalus I defeats the Seleucid prince Antiochus Hierax and for a few years holds most of Asia Minor.',
      },
      { from: -223, to: -219, rings: [R_PERGAMON_5], note: "The Seleucid general Achaeus takes Attalus's conquests back, leaving him the north-west." },
      {
        from: -218,
        to: -203,
        rings: [R_PERGAMON_5, R_PERG_AEOLIS],
        note: 'While Achaeus is away in Pisidia, Attalus wins back Cyme, Phocaea and the other towns of Aeolis, and Teos, Colophon and Smyrna come over to him.',
      },
      {
        from: -202,
        to: -189,
        rings: [R_PERGAMON_5_T],
        note: 'Antiochus III takes Teos and the Ionian coast back, and Prusias of Bithynia holds Myrleia, Prusa and the country under Olympus.',
      },
      {
        from: -188,
        to: -133,
        rings: [R_PERGAMON_5_T, R_ATTALID_ASIA, R_EPIKTETOS, R_CHERSONESE],
        note: 'The peace of Apamea gives Eumenes II most of Seleucid Asia Minor, and the Thracian Chersonese with it.',
      },
    ],
  },
  {
    id: 'bithynia',
    name: 'Bithynia',
    aka: 'the Bithynians',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -400,
    summary:
      "The Bithynians were Thracians who had crossed into Asia long before, Herodotus says, and their princes kept their freedom when Alexander's governors tried to bring them to heel. Zipoetes took the title of king in 297 BCE, Nicomedes I built Nicomedia as his capital, and Prusias I gave Hannibal his last refuge. Nicomedes IV, deep in debt to Rome, left the kingdom to the Romans in his will, and they took it over in 74 BCE.",
    sources: ['Herodotus 7.75', 'Memnon of Heraclea, History of Heraclea', 'Polybius 4.44, 15.21–23', 'Strabo 12.4', 'Livy 38.39', 'Appian, Mithridatic Wars', 'Vitucci, Il regno di Bitinia'],
    phases: [
      {
        from: -334,
        to: -333,
        rings: [R_BITH_334],
        note: "Alexander's win at the Granicus leaves the Bithynian prince Bas to himself. Memnon of Heraclea says Bas beat off Calas, the general Alexander sent against him, though not in which year.",
      },
      {
        from: -332,
        to: -282,
        rings: [R_BITH_0],
        note: 'Bas keeps his country free of Alexander. Chalcedon on the Bosporus is a free Greek city, and the Ascanian lake goes with the Macedonian governors, so Nicaea, when it is founded there, belongs to Antigonus and then Lysimachus.',
      },
      { from: -281, to: -203, rings: [R_BITH_1], note: 'After Lysimachus falls, Nicaea and the Ascanian lake pass to the Bithynian kings, though we cannot say exactly when.' },
      {
        from: -202,
        to: -189,
        rings: [R_BITH_2],
        note: 'Philip V hands Cius and Myrleia to Prusias I, who also holds Prusa under Olympus, a stretch of Mysia taken from Pergamon, and the land round Bithynion east of the Sangarius.',
      },
      {
        from: -188,
        to: -75,
        rings: [R_BITH_3],
        note: 'After Apamea, Rome gives the Mysian country back to Eumenes II. Chalcedon, free in 220 BCE, belongs to the kingdom by the time Rome inherits it, but we cannot say when it joined, so the globe leaves it free until then.',
      },
    ],
  },
  {
    id: 'cappadocia',
    name: 'Cappadocia',
    aka: 'the Cappadocians',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -333,
    summary:
      'Cappadocia was ruled by a Persian noble family, the Ariarathids, who had governed it for the Great King. Ariarathes I held out against Alexander, only to be defeated and crucified by Perdiccas in 322 BCE, but his family won the kingdom back around 301 and ruled it, more and more as friends of Rome, until the Romans installed a new king, Ariobarzanes, in the 90s BCE. The last king, Archelaus, died in Rome in 17 CE, and Tiberius made Cappadocia a province.',
    sources: ['Diodorus 18.16, 31.19', 'Strabo 12.1–2', 'Appian, Mithridatic Wars', 'Sullivan, Near Eastern Royalty and Rome, 100–30 BC'],
    phases: [
      { from: -332, to: -322, rings: [R_ARIARATHES], note: 'Ariarathes keeps northern Cappadocia and the Black Sea coast out of Alexander\'s hands.' },
      { from: -301, to: -189, rings: [R_CAPPADOCIA_1], note: 'Ariarathes II wins back the family kingdom with Armenian help.' },
      { from: -188, to: -21, rings: [R_CAPPADOCIA_2], note: 'After the peace of Apamea the kingdom reaches the Taurus.' },
      { from: -20, to: 17, rings: [R_CAPPADOCIA_2, R_LESSER_ARMENIA], note: 'Augustus gives King Archelaus Lesser Armenia and part of Rough Cilicia.' },
    ],
  },
  {
    id: 'paphlagonia',
    name: 'Paphlagonia',
    aka: 'the Paphlagonians',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -700,
    summary:
      "The Paphlagonians lived in the wooded hills between the Halys and Heraclea, and Homer already lists them among Troy's allies. After Alexander they were ruled by local princes, several of them named Pylaemenes after the Homeric hero, whose lands the kings of Pontus and Bithynia fought over. Pompey left the interior to the last princes, and Augustus added it to the province of Galatia in 6 BCE.",
    sources: ['Homer, Iliad 2.851–855', 'Strabo 12.3', 'Appian, Mithridatic Wars'],
    phases: [
      { from: -280, to: -203, rings: [R_PAPHLAGONIA], note: 'Local princes rule from Gangra and the hill forts.' },
      { from: -202, to: -108, rings: [R_PAPHLAGONIA_B], note: 'The kings of Bithynia take the plain of Bithynion.' },
      { from: -63, to: -6, rings: [R_PAPHLAGONIA_INNER], note: 'Pompey gives the coast to the new province and leaves the interior to Paphlagonian princes.' },
    ],
  },
  {
    id: 'galatia',
    name: 'Galatia',
    aka: 'the Galatians',
    family: 'celtic',
    kind: 'confederation',
    rank: 2,
    knownFrom: -278,
    summary:
      'In 278 BCE three Celtic tribes, the Tolistobogii, Tectosages and Trocmi, crossed into Asia as hired soldiers of the king of Bithynia and spent a generation raiding its cities. They settled on the plateau round Ancyra, where each tribe was split into four cantons under its own chief. Rome made the Tolistobogian chief Deiotarus a king, and when the last king, Amyntas, died in 25 BCE, Augustus turned Galatia into a province.',
    sources: ['Strabo 12.5.1–2', 'Livy 38.12–27', 'Memnon of Heraclea, History of Heraclea', 'Mitchell, Anatolia: Land, Men, and Gods in Asia Minor, vol. I'],
    phases: [
      {
        from: -277,
        to: -271,
        rings: [R_GALATIA],
        outer: [OUT_GALATIAN_RAIDS],
        note: 'Invited across the straits by Nicomedes of Bithynia, the Galatians raid western Asia Minor.',
      },
      { from: -270, to: -65, rings: [R_GALATIA], note: 'After their defeat by Antiochus I the tribes settle round Ancyra, Pessinus and Tavium.' },
      { from: -64, to: -48, rings: [R_GALATIA, R_LESSER_ARMENIA], note: 'Pompey rewards Deiotarus with Lesser Armenia, and Rome later recognizes him as king.' },
      { from: -47, to: -37, rings: [R_GALATIA], note: 'Caesar takes Lesser Armenia away from Deiotarus for siding with Pompey.' },
      { from: -36, to: -25, rings: [R_GALATIA, R_AMYNTAS_S], note: 'Antony makes Amyntas king of Galatia, with Lycaonia, Isauria and Pisidia added.' },
    ],
  },
  {
    id: 'lycian-league',
    name: 'the Lycian League',
    family: 'hellenistic',
    kind: 'confederation',
    rank: 3,
    knownFrom: -167,
    summary:
      'Freed from Rhodian rule by Rome in 167 BCE, the cities of Lycia formed a league whose assembly gave the largest cities three votes, the middling ones two and the smallest one, a system Montesquieu and, after him, Alexander Hamilton held up as a model. Lycia kept its independence as a Roman ally until the emperor Claudius made it a province in 43 CE.',
    sources: ['Strabo 14.3.2–3', 'Polybius 30.5', 'Behrwald, Der lykische Bund'],
    phases: [{ from: -167, to: 43, rings: [R_LYCIA] }],
  },
  {
    id: 'armenia',
    name: 'Armenia',
    aka: 'Greater Armenia',
    family: 'iranian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -440,
    summary:
      "Armenia's high plateau round Lake Van and Mount Ararat had been a Persian province, and its last governor, Orontes, kept it for his family after Alexander. A new line, founded around 189 BCE by Artaxias, who had governed Armenia for the Seleucid Antiochus III, produced Tigranes the Great, whose empire briefly reached Syria before Rome cut it back in 66 BCE; after that Rome and Parthia fought over the throne until both accepted the Arsacid Tiridates, crowned by Nero in 66 CE. Early in the fourth century Tiridates III made Christianity the faith of his court, by tradition the first king anywhere to do so, and the monarchy lasted until Persia ended it in 428.",
    sources: [
      'Strabo 11.14',
      'Plutarch, Lucullus and Pompey',
      'Tacitus, Annals 13–15',
      'Agathangelos, History of the Armenians',
      'Garsoïan, "The Emergence of Armenia", in Hovannisian (ed.), The Armenian People from Ancient to Modern Times, vol. I',
    ],
    phases: [
      { from: -330, to: -261, rings: [R_ARMENIA, R_SOPHENE], note: "Orontes, Darius III's governor, keeps Armenia for his family after Gaugamela." },
      { from: -260, to: -96, rings: [R_ARMENIA], note: 'Sophene goes its own way, and around 189 BCE Artaxias founds a new royal line at Artaxata.' },
      { from: -95, to: -89, rings: [R_ARMENIA, R_SOPHENE], note: 'Tigranes II comes to the throne and annexes Sophene.' },
      {
        from: -88,
        to: -84,
        rings: [R_ARMENIA, R_SOPHENE, R_TIGRANES_MESO],
        outer: [OUT_ATROPATENE, OUT_ADIABENE, OUT_OSROENE, OUT_COMMAGENE],
        note: 'Tigranes takes Gordyene and northern Mesopotamia, and the kings of Atropatene, Adiabene, Osroene and Commagene become his vassals.',
      },
      {
        from: -83,
        to: -70,
        rings: [R_ARMENIA, R_SOPHENE, R_TIGRANES_MESO, R_TIGRANES_SYRIA],
        outer: [OUT_ATROPATENE, OUT_ADIABENE, OUT_OSROENE, OUT_COMMAGENE],
        note: 'Tigranes takes Syria and Cilicia from the last Seleucids and calls himself King of Kings.',
      },
      { from: -69, to: -66, rings: [R_ARMENIA, R_SOPHENE], note: 'Lucullus storms Tigranocerta, and Syria and Mesopotamia are lost.' },
      {
        from: -65,
        to: 113,
        rings: [R_ARMENIA],
        outer: [OUT_GORDYENE],
        note: 'Pompey leaves Tigranes Armenia, with Gordyene to the south as a dependency. Rome and Parthia then compete to choose its kings, until Nero crowns the Arsacid Tiridates in 66 CE.',
      },
      {
        from: 118,
        to: 386,
        rings: [R_ARMENIA],
        note: "Hadrian gives up Trajan's short-lived province. Sasanian princes rule for part of the third century, and early in the fourth Tiridates III becomes a Christian.",
      },
      { from: 387, to: 428, rings: [R_PERSARMENIA], note: 'Rome and Persia divide Armenia, and Arsacid kings rule the larger Persian share until 428.' },
    ],
  },
  {
    id: 'sophene',
    name: 'Sophene',
    family: 'iranian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -212,
    summary:
      'Sophene was a small kingdom between the Euphrates and the headwaters of the Tigris, ruled by a branch of the Orontid family from the fortress of Arsamosata. Antiochus III besieged its king Xerxes in 212 BCE and later set his general Zariadris over it, and Zariadris made himself king after the Seleucid defeat at Magnesia. Tigranes the Great absorbed it into Armenia in the 90s BCE.',
    sources: ['Polybius 8.23', 'Strabo 11.14.5, 11.14.15'],
    phases: [{ from: -260, to: -96, rings: [R_SOPHENE], note: 'An Orontid prince rules Sophene apart from Armenia, from 212 BCE as a tributary of Antiochus III.' }],
  },
  {
    id: 'colchis',
    name: 'Colchis',
    aka: 'the Colchians',
    family: 'near-eastern',
    kind: 'peoples',
    rank: 3,
    knownFrom: -650,
    summary:
      'Colchis was the land at the eastern end of the Black Sea where Greek myth sent Jason and the Argonauts for the Golden Fleece. Its people farmed the rich, wet valley of the Phasis, and the hilltop town at Vani has yielded gold work worthy of the legend. Greek traders settled at Phasis and Dioscurias in the sixth century BCE, and Mithridates VI made the country part of his Black Sea empire.',
    sources: ['Herodotus 2.104–105, 3.97', 'Strabo 11.2.14–19', 'Braund, Georgia in Antiquity: A History of Colchis and Transcaucasian Iberia, 550 BC–AD 562'],
    phases: [
      { from: -800, to: -108, rings: [R_COLCHIS] },
      {
        from: -62,
        to: 129,
        rings: [R_COLCHIS],
        note: 'After Mithridates, Colchis passes to local princes and then to the kings and queens of Pontus, with Roman forts on the coast.',
      },
    ],
  },
  {
    id: 'lazica',
    name: 'Lazica',
    aka: 'the Lazi',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 3,
    knownFrom: 131,
    summary:
      'By the second century CE the Lazi had become the leading people of old Colchis, with kings whom Rome confirmed in office. Their kingdom turned Christian in the 520s and was fought over by Rome and Persia in the Lazic War of 541 to 562, which left it in Roman hands.',
    sources: ['Arrian, Periplus of the Euxine Sea 11', 'Procopius, Wars 2.15–30, 8.1–17', 'Braund, Georgia in Antiquity'],
    phases: [{ from: 130, to: 600, rings: [R_COLCHIS], note: 'Arrian finds the Lazi under a king appointed by Hadrian.' }],
  },
  {
    id: 'caucasian-iberia',
    name: 'Caucasian Iberia',
    aka: 'the Iberians',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -65,
    summary:
      "Iberia, the Georgians' Kartli, was a kingdom on the upper Kura with its capital at Mtskheta. Georgian tradition, written down centuries later, makes Pharnavaz its first king around 300 BCE, and Greek and Roman writers first describe it when Pompey fought his way through in 65 BCE. King Mirian III became a Christian in the 330s, converted, the story goes, by a captive woman whom Georgians remember as Nino, and the monarchy lasted until the Persians abolished it around 580 CE.",
    sources: ['Strabo 11.3', 'Appian, Mithridatic Wars 101–103', 'Rufinus, Ecclesiastical History 10.11', 'Braund, Georgia in Antiquity', 'Rapp, The Sasanian World through Georgian Eyes'],
    phases: [{ from: -300, to: 580, rings: [R_IBERIA], note: 'Georgian tradition makes Pharnavaz the first king of Kartli.' }],
  },
  {
    id: 'caucasian-albanians',
    name: 'the Caucasian Albanians',
    aka: 'the Albani',
    family: 'near-eastern',
    kind: 'peoples',
    rank: 3,
    knownFrom: -331,
    summary:
      "Long before they had a single king, the peoples between the eastern Caucasus and the Kura were known to the Greeks: Arrian, working from the accounts of Alexander's own officers, lists Albanians in the Persian battle line at Gaugamela in 331 BCE. Strabo says they spoke twenty-six languages and once had a king for each, so the globe draws them as a zone of peoples until they come under one king around 100 BCE.",
    sources: ['Arrian, Anabasis 3.8.4, 3.11.4', 'Strabo 11.4.6'],
    phases: [{ from: -331, to: -101, rings: [R_ALBANIA], note: 'Albanians fight for Darius III at Gaugamela.' }],
  },
  {
    id: 'caucasian-albania',
    name: 'Caucasian Albania',
    aka: 'the Albani',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -65,
    summary:
      'The Albani lived between the eastern Caucasus and the Kura, in a land Strabo says could give two or three crops from a single sowing, and he reports that its peoples, who spoke twenty-six languages and once had a king for each, had come to be ruled by one. Pompey fought them in 65 BCE. Their later kings, an Arsacid line by the fourth century CE, ruled from Cabalaca and then Partaw, turned Christian, and were finally set aside by the Sasanians around 510.',
    sources: ['Strabo 11.4', 'Plutarch, Pompey 34–35', 'Movses Daskhurantsi, History of the Country of Albania'],
    phases: [
      { from: -100, to: 386, rings: [R_ALBANIA], note: 'The Albanian tribes come under a single king; the first we can name, Oroeses, fights Pompey in 65 BCE.' },
      { from: 387, to: 460, rings: [R_ALBANIA, R_UTIK], note: 'When Armenia is divided, Albania takes Artsakh and Utik south of the Kura.' },
      { from: 487, to: 510, rings: [R_ALBANIA, R_UTIK], note: 'After a generation of Persian governors, Vachagan III restores the monarchy.' },
    ],
  },
  {
    id: 'cimmerians',
    name: 'the Cimmerians',
    family: 'steppe',
    kind: 'peoples',
    rank: 2,
    knownFrom: -660,
    summary:
      'Herodotus believed the Cimmerians had owned the steppe north of the Black Sea until the Scythians drove them south, and Assyrian scribes, who called them the Gimirri, first report them in the 710s BCE, beating the king of Urartu. For two generations they raided Anatolia: they broke Phrygia, overran Lydia, where Gyges died, and sacked Sardis, and Ionian poets wrote of the terror. Alyattes of Lydia finally drove them out around 600 BCE, and archaeologists still argue over which remains on the steppe are theirs.',
    sources: ['Herodotus 1.6, 1.15–16, 4.11–13', 'Strabo 1.3.21', 'Ashurbanipal, Prism A', 'Ivantchik, Les Cimmériens au Proche-Orient'],
    phases: [
      {
        from: -900,
        to: -715,
        rings: [R_SCY_WEST, R_SCY_EAST, R_SCY_CRIMEA, R_KERKINITIS, R_BOSPORUS_BIG],
        note: 'Herodotus gives the steppe north of the Black Sea to the Cimmerians before the Scythians came.',
      },
      {
        from: -714,
        to: -641,
        rings: [R_CIMMERIAN_ANATOLIA],
        outer: [OUT_CIMMERIAN_RAIDS],
        note: 'Assyrian spies report a Cimmerian victory over Urartu, and within a generation the Cimmerians are raiding across Anatolia.',
      },
      {
        from: -640,
        to: -600,
        rings: [R_CIMMERIAN_ANATOLIA],
        note: 'Their leader Lygdamis dies in Cilicia, and the survivors hold out on the Black Sea coast until Alyattes drives them away.',
      },
    ],
  },
  {
    id: 'scythians',
    name: 'the Scythians',
    aka: 'Skythai',
    family: 'steppe',
    kind: 'confederation',
    rank: 1,
    knownFrom: -650,
    summary:
      'The Scythians were Iranian-speaking horse nomads who took over the Pontic steppe around 700 BCE, raided as far as Media and Palestine, and grew rich selling grain and slaves through the Greek colonies on their coast. Herodotus describes their royal funerals in gruesome detail, and excavated burial mounds have borne much of it out, golden grave goods included. In the third century BCE the steppe kingdom collapsed under Sarmatian pressure, and a smaller Scythian kingdom held on in the Crimea until the Gothic invasions.',
    sources: ['Herodotus 4.1–144', 'Strabo 7.4', 'Rolle, The World of the Scythians', 'Cunliffe, The Scythians: Nomad Warriors of the Steppe'],
    phases: [
      {
        from: -700,
        to: -591,
        rings: [R_SCY_WEST, R_SCY_EAST, R_SCY_CRIMEA, R_KERKINITIS, R_SCY_KUBAN],
        note: 'Scythian horsemen take over the steppe, and their richest early burials lie in the Kuban.',
      },
      {
        from: -590,
        to: -360,
        rings: [R_SCY_WEST, R_SCY_EAST, R_SCY_CRIMEA, R_KERKINITIS],
        outer: [OUT_FOREST_STEPPE],
        note: 'The Scythia Herodotus knew stretches from the Danube to the Don, with the farming peoples of the forest-steppe under its kings.',
      },
      {
        from: -359,
        to: -341,
        rings: [R_SCY_WEST, R_SCY_EAST, R_SCY_CRIMEA, R_KERKINITIS, R_DOBRUJA_N],
        outer: [OUT_FOREST_STEPPE],
        note: 'King Ateas pushes south of the Danube into Dobruja.',
      },
      {
        from: -340,
        to: -280,
        rings: [R_SCY_WEST, R_SCY_EAST, R_SCY_CRIMEA, R_DOBRUJA_N],
        outer: [OUT_FOREST_STEPPE],
        note: 'Ateas dies fighting Philip II in 339 BCE, but this is the age of the great royal burial mounds.',
      },
      {
        from: -279,
        to: -147,
        rings: [R_SCY_WEST, R_SCY_CRIMEA, R_DOBRUJA_N],
        note: 'Sarmatian raids break the steppe kingdom east of the Dnieper, and the Scythians hold on in the Crimea and the west.',
      },
      {
        from: -146,
        to: -111,
        rings: [R_SCY_WEST, R_SCY_CRIMEA, R_KERKINITIS, R_DOBRUJA_N],
        note: 'Kings Scilurus and Palacus rule from Scythian Neapolis and take the north-west Crimea from Chersonesus.',
      },
    ],
  },
  {
    // the rump in the Crimea is a polity of its own, so it doesn't keep the great power's rank and soft edge
    id: 'late-scythians',
    name: 'the Late Scythian kingdom',
    family: 'steppe',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -110,
    summary:
      'After Mithridates\'s general Diophantus beat King Palacus around 110 BCE, what was left of Scythian power was a small kingdom in the Crimean steppe and foothills, ruled from Scythian Neapolis outside modern Simferopol. Its kings fought the Bosporan kings and Chersonesus for another three centuries, until Neapolis fell in the third century CE, probably to the Goths.',
    sources: ['Strabo 7.4.3–7', 'Diophantus decree (IOSPE I² 352)', 'Zaytsev, The Scythian Neapolis (2nd century BC to 3rd century AD)'],
    phases: [
      {
        from: -110,
        to: 250,
        rings: [R_SCY_CRIMEA, R_KERKINITIS],
        note: "Mithridates's general Diophantus beats Palacus, and the Scythians are left with the Crimean steppe and foothills.",
      },
    ],
  },
  {
    id: 'sarmatians',
    name: 'the Sarmatians',
    aka: 'the Sauromatae',
    family: 'steppe',
    kind: 'peoples',
    rank: 2,
    knownFrom: -440,
    summary:
      'Herodotus heard of the Sauromatae beyond the Don, whose women rode, hunted and fought, and archaeologists have found women buried with weapons in the steppe graves of the region. Their successors, the Sarmatians, moved west in the second and first centuries BCE, until tribes such as the Roxolani, Iazyges, Aorsi and Siraces held the steppe from the Danube to the Volga. Their armored lancers fought both for and against Rome, until the Alans and then the Goths overtook them.',
    sources: ['Herodotus 4.21, 4.110–117', 'Strabo 7.3.17, 11.2.1, 11.5.8', 'Tacitus, Histories 1.79', 'Sulimirski, The Sarmatians'],
    phases: [
      { from: -600, to: -280, rings: [R_SAUROMATAE], name: 'the Sauromatians', note: 'The Sauromatae roam the steppe between the Don and the southern Urals.' },
      { from: -279, to: -201, rings: [R_SAUROMATAE], outer: [R_SCY_EAST_T], note: 'Sarmatian raiders ravage Scythia east of the Dnieper.' },
      {
        from: -200,
        to: -111,
        rings: [R_SAUROMATAE, R_SCY_EAST_T, R_SCY_KUBAN, R_MAEOTIA],
        note: 'Sarmatian tribes cross the Don and take the steppe as far as the Dnieper, while the Siraces rule the Kuban.',
      },
      {
        from: -110,
        to: 49,
        rings: [R_SAUROMATAE, R_SCY_EAST_T, R_SCY_KUBAN, R_MAEOTIA, R_SCY_WEST],
        note: 'The Iazyges and the Roxolani push on to the Danube delta.',
      },
      { from: 50, to: 229, rings: [R_SCY_WEST, R_SCY_EAST_T], note: 'The Alans take over the steppe east of the Don, and the Iazyges move on to the plain of the Tisza.' },
      { from: 230, to: 370, rings: [R_SCY_EAST_N], note: 'The Goths take the steppe west of the Dnieper, and the Heruli settle on the Sea of Azov.' },
    ],
  },
  {
    id: 'maeotians',
    name: 'the Maeotians',
    aka: 'Maeotae',
    family: 'near-eastern',
    kind: 'peoples',
    rank: 3,
    knownFrom: -440,
    summary:
      'The Maeotians were farming peoples of the Kuban valley and the eastern shore of the Sea of Azov, which the Greeks called Lake Maeotis after them. In the fourth century BCE the Bosporan kings counted them among their subjects, and their fortified villages and cemeteries line the Kuban for close to a thousand years, under Scythian, Sarmatian and Alan overlords in turn.',
    sources: ['Herodotus 4.123', 'Strabo 11.2.4–11', 'Corpus Inscriptionum Regni Bosporani'],
    phases: [{ from: -800, to: -201, rings: [R_MAEOTIA], note: 'Farming villages line the Kuban and its tributaries.' }],
  },
  {
    id: 'bosporan-kingdom',
    name: 'the Bosporan Kingdom',
    aka: 'the Cimmerian Bosporus',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -479,
    summary:
      "Around 480 BCE the Greek cities on both sides of the Cimmerian Bosporus, the Kerch strait, came under a single ruling family, and from 438 the Spartocids grew rich shipping Scythian and Maeotian grain to Athens. After a spell as part of Mithridates's empire it became a Roman client kingdom, whose kings, all styled Tiberius Julius from the first century CE, ruled from Panticapaeum for another three hundred years. We lose sight of it after its last coins in the 340s CE, and the Huns seem to have crossed the strait around 370.",
    sources: ['Diodorus 12.31, 20.22–26', 'Demosthenes 20.31–33', 'Strabo 7.4.4, 11.2', 'Shelov, Tanais', 'Gajdukevič, Das Bosporanische Reich', 'Corpus Inscriptionum Regni Bosporani'],
    phases: [
      { from: -479, to: -390, rings: [R_BOSPORUS_CITIES], note: 'The Archaeanactids unite the Greek towns of the strait, and from 438 BCE the Spartocids rule.' },
      {
        from: -389,
        to: -309,
        rings: [R_BOSPORUS_BIG],
        outer: [R_MAEOTIA],
        note: 'Leucon I takes Theodosia and the Sindian coast and calls himself king of the Sindi and the Maeotians.',
      },
      { from: -308, to: -280, rings: [R_BOSPORUS_BIG], note: "Eumelus wins the war among Paerisades's sons." },
      { from: -279, to: -108, rings: [R_BOSPORUS_BIG, R_TANAIS], note: 'Bosporan Greeks found Tanais at the mouth of the Don, a market town on the edge of the steppe.' },
      {
        from: -62,
        to: 249,
        rings: [R_BOSPORUS_BIG, R_TANAIS],
        outer: [R_MAEOTIA],
        note: 'Pompey gives the kingdom to Pharnaces II, and it lives on as a Roman client, its kings claiming the Maeotians and governing Tanais, which Polemon sacks for disloyalty and his successors rebuild.',
      },
      {
        from: 250,
        to: 370,
        rings: [R_BOSPORUS_BIG],
        outer: [R_MAEOTIA],
        note: 'Tanais is destroyed around the middle of the third century, probably by Gothic raiders.',
      },
    ],
  },
  {
    id: 'alans',
    name: 'the Alans',
    aka: 'Alani',
    family: 'steppe',
    kind: 'peoples',
    rank: 2,
    knownFrom: 60,
    summary:
      'The Alans were an Iranian-speaking people who came to dominate the steppe north of the Caucasus in the first century CE, absorbing the older Sarmatian tribes, and in 72 CE they rode through the Caucasus passes to raid Media and Armenia. Ammianus Marcellinus describes them as tall, fair and devoted to their horses. When the Huns broke them around 370, some joined the invaders, some went west with the Vandals as far as Spain and Africa, and the rest held on in the northern Caucasus, where the Ossetians are their descendants.',
    sources: ['Josephus, Jewish War 7.244–251', 'Ammianus Marcellinus 31.2.12–25', 'Arrian, Order of Battle against the Alans', 'Bachrach, A History of the Alans in the West'],
    phases: [
      {
        from: 50,
        to: 370,
        rings: [R_SAUROMATAE, R_SCY_KUBAN, R_TEREK_KUMA],
        note: 'The Alans take over the steppe from the Don to the Urals and the plains under the Caucasus.',
      },
      { from: 371, to: 600, rings: [R_ALANIA_CAUC], note: 'After the Huns break them, the Alans who stay behind hold the valleys of the northern Caucasus.' },
    ],
  },
  {
    id: 'pontus',
    name: 'Pontus',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -301,
    summary:
      'Pontus was founded by Mithridates I, a Persian noble who fled Antigonus around 302 BCE and built a kingdom on the Black Sea coast of Anatolia, ruled by his heirs from Amaseia and later Sinope. Mithridates VI Eupator made it an empire round the Black Sea, ordered the massacre of the Italians in Asia in 88 BCE, and fought Rome in three wars before his death in 63. Its eastern part later became a Roman client kingdom under Polemon and his heirs, until Nero annexed it in 64 CE.',
    sources: ['Strabo 12.3', 'Appian, Mithridatic Wars', 'Plutarch, Lucullus and Pompey', 'McGing, The Foreign Policy of Mithridates VI Eupator, King of Pontus', 'Mayor, The Poison King'],
    phases: [
      { from: -301, to: -281, rings: [R_KIMIATA], note: 'Mithridates I holds out at Kimiata in Paphlagonia.' },
      { from: -280, to: -184, rings: [R_PONTUS_EARLY], note: 'Mithridates takes the title of king and moves east into the valleys of the Iris and the Lycus.' },
      {
        from: -183,
        to: -120,
        rings: [R_PONTUS_EARLY, R_PHARNACIA, R_SINOPE],
        note: 'Pharnaces I takes Sinope and makes it his capital, and moves the people of Cotyora into his new city of Pharnacia.',
      },
      { from: -119, to: -108, rings: [R_PONTUS, R_SINOPE, R_LESSER_ARMENIA], note: 'Mithridates VI comes to the throne, adds Lesser Armenia and takes Trapezus.' },
      {
        from: -107,
        to: -90,
        rings: [R_PONTUS, R_SINOPE, R_LESSER_ARMENIA, R_COLCHIS, R_BOSPORUS_BIG, R_TANAIS, R_CHERSONESUS],
        outer: [R_SCY_CRIMEA, R_OLBIA, R_TYRAS, R_WEST_PONTIC, R_PAPHLAGONIA],
        note: 'Called in to save Chersonesus from the Scythians, Mithridates wins the Bosporus and Colchis and rules round most of the Black Sea.',
      },
      {
        from: -89,
        to: -85,
        rings: [R_PONTUS, R_SINOPE, R_LESSER_ARMENIA, R_COLCHIS, R_BOSPORUS_BIG, R_TANAIS, R_CHERSONESUS],
        outer: [R_SCY_CRIMEA, R_OLBIA, R_TYRAS, R_WEST_PONTIC, R_PAPHLAGONIA, R_PERGAMON_5_T, R_ATTALID_ASIA, R_EPIKTETOS, R_BITH_3, R_GALATIA, R_CAPPADOCIA_2, R_GREECE],
        note: 'Mithridates overruns Roman Asia, orders the massacre of its Italians, and wins Athens to his side.',
      },
      {
        from: -84,
        to: -71,
        rings: [R_PONTUS, R_SINOPE, R_LESSER_ARMENIA, R_COLCHIS, R_BOSPORUS_BIG, R_TANAIS, R_CHERSONESUS],
        outer: [R_SCY_CRIMEA, R_OLBIA, R_TYRAS, R_PAPHLAGONIA],
        note: 'The peace of Dardanus sends him back to his Black Sea kingdom.',
      },
      { from: -70, to: -63, rings: [R_BOSPORUS_BIG, R_TANAIS, R_COLCHIS], note: 'Lucullus conquers Pontus, and Mithridates ends his days in the Bosporus, where he dies in 63 BCE.' },
      {
        from: -37,
        to: 64,
        rings: [R_PONTUS_POLEMON],
        outer: [R_COLCHIS],
        note: 'Antony makes Polemon king of eastern Pontus, and his family rules it under Rome until Nero annexes it.',
      },
    ],
  },
  {
    id: 'thracians',
    name: 'the Thracians',
    aka: 'Thraikes',
    family: 'balkan',
    kind: 'peoples',
    rank: 2,
    knownFrom: -700,
    summary:
      'Herodotus thought the Thracians the most numerous people on earth after the Indians, and said they would be the strongest too if only they could agree among themselves. Before the Odrysian kings united most of them in the fifth century BCE they lived as dozens of tribes between the Axios and the Black Sea, famous for their horses, their silver and their warrior nobles, and the Greeks who settled their coasts traded with them and fought them by turns. The Thyni and Bithyni who crossed into Asia were Thracians too, and so, archaeologists think, were the peoples of the Babadag and Basarabi cultures north of the Haemus, forebears of the Getae.',
    sources: ['Herodotus 5.3–10, 7.75', 'Archilochus', 'Archibald, The Odrysian Kingdom of Thrace: Orpheus Unmasked', 'Hoddinott, The Thracians'],
    phases: [
      {
        from: -1000,
        to: -751,
        rings: [
          R_MAC_LOWER_E, R_MAC_EAST, R_THRACE_INNER, R_THRACE_COAST, R_CHERSONESE, R_PROPONTIS, R_BITHYNIA,
          R_MOESIA_E, R_WALLACHIA, R_DOBRUJA_N, R_MOLDAVIA, R_TRANSYLVANIA,
        ],
        note: 'Thracian tribes hold the land from the Axios to the Black Sea and north to the Carpathians, and some have crossed into Asia.',
      },
      {
        from: -750,
        to: -681,
        rings: [
          R_MAC_LOWER_E, R_MAC_EAST, R_THRACE_INNER, R_THRACE_COAST, R_CHERSONESE, R_PROPONTIS, R_BITH_THR_A,
          R_MOESIA_E, R_WALLACHIA, R_DOBRUJA_N, R_MOLDAVIA, R_TRANSYLVANIA,
        ],
        note: 'Megarian settlers found Astacus among the Bithynian Thracians.',
      },
      {
        from: -680,
        to: -601,
        rings: [R_MAC_LOWER_E, R_MAC_EAST, R_THRACE_INNER, R_BITH_THR_AC, R_MOESIA_E, R_WALLACHIA, R_DOBRUJA_N, R_MOLDAVIA, R_TRANSYLVANIA],
        note: 'Greek colonists take over the coasts, from Thasos round to Byzantium and Chalcedon.',
      },
      {
        from: -600,
        to: -561,
        rings: [R_MAC_LOWER_E, R_MAC_EAST, R_THRACE_INNER, R_BITH_THR_AC],
        note: 'North of the Haemus the Getae, and in Transylvania the Agathyrsi, come into view as peoples of their own.',
      },
      {
        from: -560,
        to: -481,
        rings: [R_MAC_LOWER_E, R_MAC_EAST, R_THRACE_INNER],
        note: 'Croesus takes the Bithynian Thracians in Asia, and from 512 BCE Persia holds the coast of Thrace.',
      },
      {
        from: -277,
        to: -212,
        rings: [R_THRACE_NOTYLIS],
        note: 'With Lysimachus dead and the Celts in the south-east, the Thracian tribes of the interior go their own way.',
      },
    ],
  },
  {
    id: 'odrysian-kingdom',
    name: 'the Odrysian kingdom',
    aka: 'the Odrysae',
    family: 'balkan',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -480,
    summary:
      'Around 480 BCE, as the Persians withdrew from Europe, the Odrysian king Teres made his tribe the masters of most of Thrace, and under his son Sitalces the kingdom stretched from Abdera to the mouth of the Danube and could, Thucydides says, put 150,000 men in the field. It split among rival kings after 360 and fell to Philip II, revived under Seuthes III, whose capital Seuthopolis has been excavated, and in the last centuries BCE its kings became clients of Rome. The emperor Claudius annexed the last of them in 46 CE.',
    sources: ['Thucydides 2.29, 2.95–101', 'Xenophon, Anabasis 7', 'Tacitus, Annals 2.64–67, 4.46–51', 'Archibald, The Odrysian Kingdom of Thrace: Orpheus Unmasked'],
    phases: [
      { from: -480, to: -432, rings: [R_THRACE_INNER], note: 'Teres I unites the Thracian tribes south of the Haemus.' },
      {
        from: -431,
        to: -360,
        rings: [R_THRACE_INNER, R_MOESIA_E],
        outer: [R_MAC_EAST],
        note: 'Sitalces rules from Abdera to the Danube, and the Getae pay him tribute.',
      },
      { from: -359, to: -342, rings: [R_THRACE_INNER], note: 'After Cotys I is murdered the kingdom splits among three kings, and Philip II picks them off one by one.' },
      { from: -322, to: -278, rings: [R_SEUTHES], note: 'Seuthes III revives the kingdom in the Tundzha valley and builds Seuthopolis.' },
      {
        from: -211,
        to: 46,
        rings: [R_THRACE_INNER],
        note: 'The Thracians throw off the Celtic kingdom of Tylis, and Odrysian and later Sapaean kings rule much of Thrace, in time as clients of Rome.',
      },
    ],
  },
  {
    id: 'tylis',
    name: 'the kingdom of Tylis',
    family: 'celtic',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -277,
    summary:
      'Some of the Celts who invaded Greece in 279 BCE stayed behind in Thrace and set up a kingdom with its capital at Tylis, near the Black Sea. For about sixty years they made the Greek cities of the coast pay heavy tribute, Byzantium above all, until the Thracians rose against them and destroyed the kingdom around 212 BCE.',
    sources: ['Polybius 4.45–46, 8.22'],
    phases: [{ from: -277, to: -212, rings: [R_TYLIS], note: "Comontorius's Celts settle in south-eastern Thrace." }],
  },
  {
    id: 'getae',
    name: 'the Getae',
    aka: 'Getai',
    family: 'balkan',
    kind: 'peoples',
    rank: 2,
    knownFrom: -513,
    summary:
      'Herodotus calls the Getae the bravest and most just of the Thracians, and tells how they believed in immortality through their god Zalmoxis. They lived on both banks of the lower Danube, where they faced Darius in 513 BCE and Alexander in 335, and one of their kings, Dromichaetes, captured Lysimachus around 292 and sent him home after a feast. Burebista made them the core of his Geto-Dacian kingdom, and the last Getic princes south of the Danube were conquered by Rome in 29 and 28 BCE.',
    sources: ['Herodotus 4.93–96', 'Arrian, Anabasis 1.3–4', 'Diodorus 21.11–12', 'Strabo 7.3', 'Cassius Dio 51.23–27'],
    phases: [
      { from: -600, to: -432, rings: [R_MOESIA_E, R_WALLACHIA, R_DOBRUJA_N, R_MOLDAVIA], note: 'Getic tribes hold the lower Danube on both banks.' },
      { from: -431, to: -360, rings: [R_WALLACHIA, R_DOBRUJA_N, R_MOLDAVIA], note: 'The Getae south of the Danube pay tribute to the Odrysian kings.' },
      {
        from: -359,
        to: -231,
        rings: [R_WALLACHIA, R_MOESIA_E, R_MOLDAVIA],
        note: 'Scythians under Ateas take northern Dobruja, and the Getae south of the river are free again.',
      },
      { from: -230, to: -83, rings: [R_WALLACHIA, R_MOESIA_E], note: 'The Bastarnae move into Moldavia.' },
      {
        from: -82,
        to: -56,
        rings: [R_MOESIA_E, R_DOBRUJA_N],
        note: 'Burebista joins the Getae north of the Danube to his Dacians, while those south of the river keep their own princes.',
      },
      {
        from: -43,
        to: -29,
        rings: [R_MOESIA_E, R_DOBRUJA_N],
        note: 'After Burebista dies, Getic princes rule on south of the Danube until Crassus conquers them.',
      },
    ],
  },
  {
    id: 'triballi',
    name: 'the Triballi',
    family: 'balkan',
    kind: 'peoples',
    rank: 3,
    knownFrom: -440,
    summary:
      'The Triballi were a warlike Thracian people of the plains north of the Haemus, between the Morava and the Iskar. They killed the Odrysian king Sitalces in battle in 424 BCE, wounded Philip II in 339, and submitted to Alexander only after he crossed the Haemus against them in 335. Celtic invaders broke their power in the 270s BCE, and by Roman times they were a small people near Oescus on the Danube.',
    sources: ['Herodotus 4.49', 'Thucydides 2.96, 4.101', 'Arrian, Anabasis 1.1–4', 'Justin 9.3'],
    phases: [{ from: -800, to: -29, rings: [R_TRIBALLI] }],
  },
  {
    id: 'paeonians',
    name: 'the Paeonians',
    aka: 'Paiones',
    family: 'balkan',
    kind: 'peoples',
    rank: 3,
    knownFrom: -700,
    summary:
      "The Paeonians held the valley of the Axios, the modern Vardar, and Homer already counts them among Troy's allies. Darius deported thousands of them to Asia and the Macedonian kings took their lower valley, but in the fourth and third centuries BCE they had kings of their own who struck silver coins under Macedonian overlordship. Philip V annexed the last of Paeonia in 217 BCE.",
    sources: ['Homer, Iliad 2.848–850', 'Herodotus 5.12–17', 'Thucydides 2.99', 'Polybius 5.97'],
    phases: [
      { from: -1000, to: -286, rings: [R_PAEONIA], note: 'Paeonian tribes hold the middle Axios.' },
      { from: -281, to: -218, rings: [R_PAEONIA], note: 'After Lysimachus falls, Paeonian kings rule again in the shadow of Macedon.' },
    ],
  },
  {
    id: 'dardani',
    name: 'the Dardani',
    aka: 'the Dardanians',
    family: 'balkan',
    kind: 'peoples',
    rank: 3,
    knownFrom: -279,
    summary:
      'The Dardani lived in the upland basins of Kosovo and the upper Morava, on the border between the Illyrian and Thracian worlds; Strabo describes them as utterly wild, living in caves dug under dung heaps, yet devoted to music. In 279 BCE a Dardanian king offered Ptolemy Keraunus of Macedon 20,000 men against the invading Gauls and was turned away, and later Dardanian kings raided Macedonia again and again. Rome subdued them in the first century BCE, and their country became part of the province of Moesia.',
    sources: ['Strabo 7.5.6–7', 'Justin 24.4', 'Polybius 2.6, 28.8', 'Livy 31.28, 40.57'],
    phases: [{ from: -400, to: -29, rings: [R_DARDANIA], note: "The Dardani of Kosovo and the upper Morava emerge as a power on Macedon's northern border." }],
  },
  {
    id: 'illyrians',
    name: 'the Illyrians',
    aka: 'Illyrioi',
    family: 'balkan',
    kind: 'peoples',
    rank: 2,
    knownFrom: -600,
    summary:
      'Illyrians was the Greek name for the many peoples of the western Balkans, from the Liburnians of the Adriatic islands and the Delmatae of the Dalmatian hills to the Pannonians of the Sava valley, who spoke related languages but rarely shared a ruler. Kings such as Bardylis and Glaucias fought Macedon for the lakes and passes of the south, and Illyrian pirates were the terror of the Adriatic. Rome took the coast piece by piece from 229 BCE and conquered the interior by 9 BCE, though a great revolt from 6 to 9 CE nearly undid it.',
    sources: ['Strabo 7.5', 'Appian, Illyrian Wars', 'Cassius Dio 49.34–38, 55.29–34', 'Wilkes, The Illyrians'],
    phases: [
      {
        from: -1000,
        to: -401,
        rings: [R_ILL_SOUTH_E, R_ARDIAEI, R_ILL_NORTH, R_SCORDISCI, R_DARDANIA, R_PANNONIA_T],
        note: 'Illyrian peoples hold the western Balkans, and their Pannonian kin the land beyond the Drava.',
      },
      {
        from: -400,
        to: -391,
        rings: [R_ILL_SOUTH_E, R_ARDIAEI, R_ILL_NORTH, R_SCORDISCI],
        note: 'Celts settle beyond the Drava, and Bardylis leads the Illyrians against Macedon.',
      },
      {
        from: -390,
        to: -360,
        rings: [R_ILL_SOUTH_E, R_ARDIAEI, R_ILL_NORTH_I, R_SCORDISCI],
        note: 'Around 390 BCE Greeks from Syracuse settle Issa on the island of Vis. Parians found Pharos on Hvar in 385 BCE with the help of Dionysius of Syracuse (Diodorus 15.13–14), but they shared that island with Illyrians who fought them for it, so the globe leaves Hvar inside the Illyrian land.',
      },
      {
        from: -359,
        to: -278,
        rings: [R_ILL_SOUTH_L, R_ARDIAEI, R_ILL_NORTH_I, R_SCORDISCI],
        note: 'Philip II defeats Bardylis and takes the lake country round Lychnidus.',
      },
      { from: -277, to: -260, rings: [R_ILL_SOUTH_L, R_ARDIAEI, R_ILL_NORTH_I], note: 'The Celtic Scordisci settle where the Sava meets the Danube.' },
      {
        from: -259,
        to: -34,
        rings: [R_ILL_NORTH_I],
        note: 'The Ardiaean kings take the south, and after 229 BCE Rome takes the coast round Apollonia and Epidamnus under its protection.',
      },
      {
        from: -33,
        to: -9,
        rings: [R_ILL_INTERIOR],
        note: 'Octavian conquers the Dalmatian coast and the Iapodes, leaving the Pannonians and the hill peoples of the interior.',
      },
    ],
  },
  {
    id: 'illyrian-kingdom',
    name: 'the Illyrian kingdom of the Ardiaei',
    aka: 'the Ardiaei',
    family: 'balkan',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -231,
    summary:
      'In the 230s BCE King Agron of the Ardiaei ruled a strong kingdom on the southern Adriatic, and after his death his widow Teuta let her ships plunder Greek and Italian traders until Rome sent its first army across the Adriatic in 229 BCE. The kingdom survived two wars with Rome, but its last king, Genthius, sided with Perseus of Macedon, was captured in 168 BCE, and saw his kingdom broken up.',
    sources: ['Polybius 2.2–12', 'Appian, Illyrian Wars 7–9', 'Livy 44.30–32', 'Wilkes, The Illyrians'],
    phases: [
      { from: -259, to: -230, rings: [R_ARDIAEI, R_ILL_SOUTH_L], note: 'The Ardiaean kings rule from the Neretva to the borders of Epirus.' },
      { from: -229, to: -168, rings: [R_ARDIAEI], note: 'Beaten by Rome, Teuta gives up the south and keeps her ships north of Lissus.' },
    ],
  },
  {
    id: 'scordisci',
    name: 'the Scordisci',
    family: 'celtic',
    kind: 'peoples',
    rank: 3,
    knownFrom: -179,
    summary:
      "The Scordisci were Celts who settled where the Sava meets the Danube after the great raid on Delphi in 279 BCE, with Singidunum, the future Belgrade, among their strongholds. For two centuries they raided Macedonia and Thrace, and Roman generals fought them again and again. By Augustus's time they had been subdued, and in 12 BCE they fought on Rome's side against the Pannonians.",
    sources: ['Strabo 7.5.2, 7.5.12', 'Athenaeus 6.234', 'Livy, Periochae 63', 'Cassius Dio 54.31'],
    phases: [{ from: -277, to: -12, rings: [R_SCORDISCI], note: 'Survivors of the Celtic invasion of Greece settle at the meeting of the Sava and the Danube.' }],
  },
  {
    id: 'agathyrsi',
    name: 'the Agathyrsi',
    family: 'steppe',
    kind: 'peoples',
    rank: 3,
    knownFrom: -440,
    summary:
      'Herodotus places the Agathyrsi where the river Maris rises, which puts them in Transylvania, and describes them as rich in gold, fond of fine things and sharing their wives. Their graves and hoards show a mix of Scythian and local Thracian ways, and by the fourth century BCE they fade from view.',
    sources: ['Herodotus 4.49, 4.100–104'],
    phases: [{ from: -600, to: -351, rings: [R_TRANSYLVANIA], note: 'The Agathyrsi hold the Transylvanian basin.' }],
  },
  {
    id: 'vekerzug',
    name: 'the Vekerzug culture',
    family: 'steppe',
    kind: 'peoples',
    rank: 3,
    summary:
      "From the middle of the sixth century BCE, horse-riding people across the Great Hungarian Plain and southern Slovakia were buried with Scythian-style arrowheads, bridles and animal ornaments; archaeologists call them the Vekerzug culture, after a cemetery near Szentes. Whether they were incomers from the steppe or local people who took up Scythian ways is still argued. Some scholars connect them with the Sigynnae, whom Herodotus heard of beyond the Danube, but that is a guess.",
    sources: ['Herodotus 5.9', 'Párducz, "Le cimetière hallstattien de Szentes-Vekerzug"', 'Chochorowski, Die Vekerzug-Kultur: Charakteristik der Funde'],
    phases: [
      { from: -550, to: -401, rings: [R_VEKERZUG], note: 'Riders with Scythian gear settle the plain between the Danube and the Apuseni hills.' },
      { from: -400, to: -351, rings: [R_VEKERZUG_E], note: 'Celts take the plain west of the Tisza.' },
    ],
  },
  {
    id: 'carpathian-celts',
    name: 'the Celts of the Danube basin',
    family: 'celtic',
    kind: 'peoples',
    rank: 3,
    knownFrom: -335,
    summary:
      'In the fourth century BCE Celtic tribes moved down the Danube into the Carpathian basin and Transylvania, and from there they launched the great raid on Greece in 279 BCE. When Celtic envoys from the Adriatic met Alexander on the Danube in 335, they told him they feared nothing except that the sky might fall on them. They lost Transylvania to the Dacians in the second century BCE and the north-west of Pannonia to Burebista, but the Eravisci and their neighbors were still there when Rome took Pannonia.',
    sources: ['Arrian, Anabasis 1.4.6–8', 'Strabo 7.3.11, 7.5.2', "Szabó, Les Celtes de l'Est"],
    phases: [
      { from: -400, to: -351, rings: [R_PANNONIA_T, R_PLAIN_W], note: 'La Tène Celts settle in western Hungary and the northern plain.' },
      { from: -350, to: -151, rings: [R_PANNONIA_T, R_PLAIN_W, R_PLAIN_E, R_TRANSYLVANIA], note: 'Celtic warriors spread into Transylvania and the plain east of the Tisza.' },
      { from: -150, to: -83, rings: [R_PANNONIA_T, R_PLAIN_W, R_PLAIN_E], note: 'The Dacians take Transylvania.' },
      { from: -82, to: -61, rings: [R_PANNONIA_T, R_PLAIN_W], note: "Burebista's Dacians take the plain east of the Tisza." },
      { from: -60, to: -9, rings: [R_PANNONIA_E], note: 'Burebista crushes the Boii and the Taurisci, and the Eravisci hold on east of Lake Balaton.' },
    ],
  },
  {
    id: 'dacians',
    name: 'the Dacians',
    aka: 'Daci',
    family: 'balkan',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -60,
    summary:
      'The Dacians of Transylvania, close kin of the Getae, built hill forts and sanctuaries in the mountains round Sarmizegetusa. Around 82 BCE King Burebista united them with the Getae in a kingdom that reached from the middle Danube to the Black Sea, and Caesar was planning a war against him when both men were killed in 44. A century later Decebalus reunited the Dacians and fought Domitian and then Trajan, who conquered the kingdom in two wars and made it a province in 106 CE.',
    sources: ['Strabo 7.3.5, 7.3.11', 'Dio Chrysostom, Orations 36.4', 'Cassius Dio 67.6–7, 68.6–14', 'Dionysopolis decree for Acornion (IGBulg I² 13)', 'Oltean, Dacia: Landscape, Colonisation and Romanisation'],
    phases: [
      { from: -150, to: -83, rings: [R_TRANSYLVANIA], note: 'Dacian chiefs take Transylvania from the Celts.' },
      { from: -82, to: -61, rings: [R_TRANSYLVANIA, R_PLAIN_E, R_WALLACHIA], note: 'Burebista unites the Dacians with the Getae north of the Danube.' },
      {
        from: -60,
        to: -56,
        rings: [R_TRANSYLVANIA, R_PLAIN_E, R_WALLACHIA],
        outer: [R_PLAIN_W, R_PANNONIA_T],
        note: 'Burebista crushes the Celtic Boii and the Taurisci in the west.',
      },
      {
        from: -55,
        to: -44,
        rings: [R_TRANSYLVANIA, R_PLAIN_E, R_WALLACHIA, R_MOESIA_E, R_DOBRUJA_N],
        outer: [R_MOLDAVIA, R_PLAIN_W, R_PANNONIA_T, R_SCY_WEST, R_WEST_PONTIC, R_OLBIA, R_TYRAS],
        note: 'Burebista crosses the Danube, takes the Greek cities of the coast from Histria to Apollonia, and sacks Olbia.',
      },
      {
        from: -43,
        to: 86,
        rings: [R_TRANSYLVANIA, R_PLAIN_E, R_WALLACHIA],
        name: 'the Dacian kingdoms',
        note: "Burebista's kingdom splits, Strabo says into four parts and later five, and the strongest of its heirs rule from the mountains round Sarmizegetusa.",
      },
      {
        from: 87,
        to: 106,
        rings: [R_TRANSYLVANIA, R_PLAIN_E, R_WALLACHIA],
        note: 'Decebalus reunites the Dacians and fights Domitian and then Trajan.',
      },
    ],
  },
  {
    id: 'free-dacians',
    name: 'the free Dacians',
    aka: 'the Carpi and the Costoboci',
    family: 'balkan',
    kind: 'peoples',
    rank: 3,
    knownFrom: 107,
    summary:
      'Not every Dacian came under Rome in 106 CE. Outside the province, in Moldavia and the plain east of the Olt, Dacian peoples such as the Carpi and the Costoboci kept their freedom, and around 170 the Costoboci raided as far as Eleusis. The Carpi harried the lower Danube through the third century, until emperors from Aurelian to Galerius defeated them and settled many inside the empire.',
    sources: ['Pausanias 10.34.5', 'Zosimus 1.20', 'Ptolemy, Geography 3.5', 'Bichir, Archaeology and History of the Carpi from the Second to the Fourth Century AD'],
    phases: [{ from: 107, to: 270, rings: [R_MOLDAVIA, R_WALLACHIA_E], note: 'Dacians outside the new province keep their freedom east of the Carpathians.' }],
  },
  {
    id: 'bastarnae',
    name: 'the Bastarnae',
    aka: 'Bastarnai; the Peucini',
    family: 'germanic',
    kind: 'peoples',
    rank: 3,
    knownFrom: -179,
    summary:
      'The Bastarnae appeared in Moldavia in the late third century BCE, a people the Greeks and Romans could never quite place: Livy calls them Gauls, Strabo and Tacitus took them for Germans, and Tacitus adds that they had intermarried with the Sarmatians. Philip V of Macedon tried to use them against his enemies, and one group, the Peucini, lived on an island in the Danube delta. They raided the Roman frontier for three centuries, until Probus settled many of them inside the empire around 280 CE.',
    sources: ['Livy 40.5, 40.57–58', 'Strabo 7.3.15–17', 'Tacitus, Germania 46', 'Zosimus 1.71'],
    phases: [{ from: -230, to: 106, rings: [R_MOLDAVIA], note: 'The Bastarnae settle between the Carpathians and the Dniester.' }],
  },
  {
    id: 'iazyges',
    name: 'the Iazyges',
    aka: 'Iazyges Metanastae',
    family: 'steppe',
    kind: 'peoples',
    rank: 3,
    knownFrom: 20,
    summary:
      'The Iazyges were Sarmatians who left the Black Sea steppe early in the first century CE and settled on the plain between the Danube and the Tisza, which they held for nearly four hundred years. They fought Rome in the wars of Domitian and Marcus Aurelius, who made them send 8,000 horsemen into Roman service in 175, many of them to Britain. The Huns absorbed them early in the fifth century.',
    sources: ['Strabo 7.3.17', 'Tacitus, Annals 12.29–30', 'Pliny, Natural History 4.80', 'Cassius Dio 72.7–19'],
    phases: [
      { from: 20, to: 270, rings: [R_IAZYGES], note: 'Sarmatian Iazyges settle between the Danube and the Tisza.' },
      { from: 271, to: 420, rings: [R_IAZYGES, R_BANAT], note: 'When Rome leaves Dacia, Sarmatians spread east of the Tisza into the Banat.' },
    ],
  },
  {
    id: 'hasding-vandals',
    name: 'the Hasding Vandals and Victohali',
    aka: 'Astingi, Asdingi, Victohali',
    family: 'germanic',
    kind: 'peoples',
    rank: 3,
    knownFrom: 171,
    summary:
      "The Hasdings were one of the two great branches of the Vandals, the one their later kings came from. Cassius Dio says a band of them, the Astingi, came to the northern frontier of Roman Dacia in 171 asking for land, and the archaeology puts them on the plain of the upper Tisza from late in that century. Their neighbours the Victohali are harder to place: Eutropius, writing around 370, puts them with the Taifali and the Tervingi in the old province of Dacia itself. Jordanes, writing two centuries later, places the Vandals a little further south, by the Mureș and the Criș, and says Constantine settled them in Pannonia after the Goths beat them, which most historians doubt. Around 401 the Hasdings moved west, and at the end of 406 they crossed the Rhine on the road that took them to Spain and Africa.",
    sources: ['Cassius Dio 72.12', 'Eutropius 8.2', 'Jordanes, Getica 22', 'Merrills and Miles, The Vandals'],
    phases: [
      {
        from: 171,
        to: 270,
        rings: [R_HASDINGS],
        note: 'Cassius Dio has a band of Astingi on the northern edge of Roman Dacia in 171, and finds of the Przeworsk kind, the Vandal culture of the north, appear on the upper Tisza late in the second century.',
      },
      {
        from: 271,
        to: 400,
        rings: [R_HASDINGS],
        note: 'With Rome gone from Dacia, the Hasding Vandals hold the plain east of the upper Tisza, and the Victohali live somewhere near them, Eutropius says in the old province itself.',
      },
    ],
  },
  {
    id: 'goths',
    name: 'the Goths',
    aka: 'Gothi; the Tervingi and the Greuthungi',
    family: 'germanic',
    kind: 'peoples',
    rank: 1,
    knownFrom: 98,
    summary:
      'The Goths came south from the Vistula in the late second and early third centuries CE and made themselves masters of the lands north of the Black Sea, a world archaeologists know as the Chernyakhov culture. In 251 they killed the emperor Decius in battle, and in the fourth century they divided into the Tervingi, between the Danube and the Dniester, and the Greuthungi further east, whose king Ermanaric ruled over many peoples. When the Huns came around 375, his kingdom collapsed and the Tervingi asked to be let into the Roman Empire.',
    sources: ['Tacitus, Germania 44', 'Ammianus Marcellinus 31.3–5, 31.4.13', 'Zosimus 4.34', 'Jordanes, Getica 16–24', 'Heather, The Goths', "Kulikowski, Rome's Gothic Wars"],
    phases: [
      { from: 230, to: 270, rings: [R_SCY_WEST, R_GOTH_FS], note: 'Gothic war bands reach the Black Sea steppe and begin raiding the empire.' },
      {
        from: 271,
        to: 375,
        rings: [R_SCY_WEST, R_GOTH_FS, R_MOLDAVIA, R_WALLACHIA, R_TRANSYLVANIA, R_SCY_CRIMEA],
        note: 'When Aurelian gives up Dacia, the Tervingi take the lands down to the Danube.',
      },
      {
        from: 376,
        to: 380,
        rings: [R_TRANSYLVANIA],
        note: "Athanaric's Tervingi, who stay north of the Danube, drive the Sarmatians out of Caucaland and hold it until he goes to Constantinople in January 381. Caucaland may be Transylvania or the hills of the Buzău Carpathians; we can't be sure.",
      },
    ],
  },
  {
    id: 'heruli',
    name: 'the Heruli',
    aka: 'Eruli',
    family: 'germanic',
    kind: 'peoples',
    rank: 3,
    knownFrom: 267,
    summary:
      'The Heruli were a Germanic people who appear by the Sea of Azov in the 260s CE, when their ships raided the Aegean and sacked Athens. Ermanaric\'s Goths and then the Huns ruled them, and after Attila they built a kingdom of their own north of the middle Danube, until the Lombards destroyed it around 508. Some of them then settled in the Roman Balkans, and Procopius says others went all the way back to Scandinavia.',
    sources: ['Jordanes, Getica 23', 'Procopius, Wars 6.14–15', 'Dexippus, fragments'],
    phases: [
      { from: 250, to: 370, rings: [R_HERULI_AZOV], note: 'Heruli settle by the Sea of Azov and raid the Aegean.' },
      { from: 454, to: 508, rings: [R_HERULI_DANUBE], note: 'Free of the Huns, the Heruli build a kingdom north of the middle Danube.' },
    ],
  },
  {
    id: 'huns-europe',
    name: 'the Huns',
    aka: 'Hunni',
    family: 'steppe',
    kind: 'confederation',
    rank: 1,
    knownFrom: 376,
    summary:
      'The Huns burst onto the steppe north of the Black Sea around 370 CE, broke the Alans and the Gothic kingdoms, and set off the movement of peoples that carried the Goths into the Roman Empire. By the 420s their kings ruled from the Hungarian plain, and Attila, sole king from 445, extorted gold from Constantinople and invaded Gaul in 451 and Italy in 452. His empire fell apart soon after his death in 453, when the subject peoples rose and beat his sons at the river Nedao.',
    sources: ['Ammianus Marcellinus 31.2–3', 'Priscus, fragments', 'Jordanes, Getica 24, 34–50', 'Maenchen-Helfen, The World of the Huns', 'Kim, The Huns'],
    phases: [
      {
        from: 371,
        to: 375,
        rings: [R_SAUROMATAE, R_SCY_KUBAN, R_MAEOTIA, R_SCY_EAST],
        note: 'Crossing the Volga, the Huns break the Alans and turn on the Goths.',
      },
      {
        from: 376,
        to: 399,
        rings: [R_SAUROMATAE, R_SCY_KUBAN, R_MAEOTIA, R_SCY_EAST, R_SCY_WEST],
        outer: [R_GOTH_FS, R_MOLDAVIA, R_WALLACHIA, R_BOSPORUS_BIG, R_SCY_CRIMEA],
        note: 'The Gothic kingdoms collapse, and the Tervingi flee across the Danube into the empire.',
      },
      {
        from: 400,
        to: 420,
        rings: [R_SAUROMATAE, R_SCY_KUBAN, R_MAEOTIA, R_SCY_EAST, R_SCY_WEST, R_WALLACHIA],
        outer: [R_GOTH_FS, R_MOLDAVIA, R_BOSPORUS_BIG, R_SCY_CRIMEA],
        note: "Uldin's Huns hold the plain north of the lower Danube.",
      },
      {
        from: 421,
        to: 433,
        rings: [R_PLAIN_W, R_PLAIN_E, R_WALLACHIA, R_MOLDAVIA, R_SCY_WEST, R_SCY_EAST, R_SAUROMATAE, R_SCY_KUBAN, R_MAEOTIA],
        outer: [R_TRANSYLVANIA, R_GOTH_FS, R_BOSPORUS_BIG, R_SCY_CRIMEA],
        // on the Tisza plain where the kings lived; the computed centre falls beyond the Volga
        label: [20.3, 47.0],
        note: 'Rua and Octar rule from the Hungarian plain.',
      },
      {
        from: 434,
        to: 453,
        rings: [R_PLAIN_W, R_PLAIN_E, R_WALLACHIA, R_MOLDAVIA, R_SCY_WEST, R_SCY_EAST, R_SAUROMATAE, R_SCY_KUBAN, R_MAEOTIA],
        outer: [R_TRANSYLVANIA, R_GOTH_FS, R_BOSPORUS_BIG, R_SCY_CRIMEA, R_PANNONIA_T],
        label: [20.3, 47.0],
        note: 'Attila and his brother Bleda succeed Rua, and from 445 Attila rules alone.',
      },
      {
        from: 454,
        to: 469,
        rings: [R_SCY_WEST, R_SCY_EAST],
        note: "After the defeat at the Nedao, Attila's sons fall back on the Black Sea steppe, until Dengizich is killed in 469.",
      },
    ],
  },
  {
    id: 'gepids',
    name: 'the Gepids',
    aka: 'Gepidae',
    family: 'germanic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 269,
    summary:
      "The Gepids were a Germanic people, close kin of the Goths, who settled in the north of old Dacia in the third century and served Attila as loyal subjects. Their king Ardaric led the revolt that destroyed Hunnic power at the Nedao in 454, after which the Gepids ruled the plain east of the Tisza and Transylvania for a century, fighting the Ostrogoths and the Lombards for Sirmium. In 567 the Lombards and the Avars destroyed their kingdom between them.",
    sources: ['Jordanes, Getica 17, 50', 'Procopius, Wars 7.33–35, 8.18', 'Paul the Deacon, History of the Lombards 1.23–27'],
    phases: [
      { from: 454, to: 473, rings: [R_PLAIN_E, R_TRANSYLVANIA], note: 'Ardaric leads the subject peoples to victory over the Huns at the Nedao.' },
      { from: 474, to: 504, rings: [R_PLAIN_E, R_TRANSYLVANIA, R_SYRMIA], note: 'The Gepids take Sirmium after the Ostrogoths leave Pannonia.' },
      { from: 505, to: 535, rings: [R_PLAIN_E, R_TRANSYLVANIA], note: "Theoderic's Goths take Sirmium from them." },
      { from: 536, to: 567, rings: [R_PLAIN_E, R_TRANSYLVANIA, R_SYRMIA], note: 'While the Goths fight Justinian, the Gepids take Sirmium back.' },
    ],
  },
  {
    id: 'ostrogoths-pannonia',
    name: 'the Ostrogoths in Pannonia',
    family: 'germanic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 456,
    summary:
      "After the fall of the Huns, the Ostrogothic kings Valamir, Thiudimir and Vidimir settled their people in Pannonia as allies of the eastern empire, and it was there, around 454, that Thiudimir's son Theoderic was born. In 473 the Goths left Pannonia for the Balkans, and twenty years later Theoderic made himself king of Italy.",
    sources: ['Jordanes, Getica 52–56', 'Heather, The Goths'],
    phases: [{ from: 456, to: 473, rings: [R_PANNONIA_T, R_SAVIA_SYRMIA], note: 'The three Amal brothers settle their Goths in Pannonia.' }],
  },
  {
    id: 'lombards-pannonia',
    name: 'the Lombards in Pannonia',
    aka: 'Langobardi',
    family: 'germanic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 5,
    summary:
      "The Lombards moved down the Danube in the late fifth century and took Pannonia around 527, becoming Justinian's allies against the Goths and the Gepids. Their king Alboin destroyed the Gepids with Avar help in 567, made a drinking cup of the Gepid king's skull, and in 568 led his people over the Alps into Italy, leaving Pannonia to the Avars.",
    sources: ['Procopius, Wars 6.14–15, 7.33–35', 'Paul the Deacon, History of the Lombards 1.20–27, 2.7', 'Christie, The Lombards'],
    phases: [{ from: 527, to: 567, rings: [R_PANNONIA_T], note: 'The Lombards take Pannonia.' }],
  },
  {
    id: 'bulgars',
    name: 'the Bulgars',
    aka: 'the Onogurs, Kutrigurs and Utigurs',
    family: 'steppe',
    kind: 'peoples',
    rank: 3,
    knownFrom: 463,
    summary:
      'In the 460s new nomad peoples, the Saragurs, Onogurs and Urogi, reached the steppe north of the Caucasus, driven west, they said, by the Sabirs. Byzantine writers soon called many of these Turkic-speaking groups Bulgars, and Procopius knew two of them, the Kutrigurs west of the Sea of Azov and the Utigurs to its east, whom Justinian set against each other. The Avars subdued the Kutrigurs after 558, and the Utigurs fell under the Western Turks in the 570s.',
    sources: ['Priscus, fragment 40', 'Procopius, Wars 8.5, 8.18–19', 'Agathias 5.11–25', 'Golden, An Introduction to the History of the Turkic Peoples'],
    phases: [
      { from: 463, to: 469, rings: [R_SAUROMATAE, R_SCY_KUBAN, R_MAEOTIA], note: 'Saragurs, Onogurs and Urogi arrive from the east and send envoys to Constantinople.' },
      {
        from: 470,
        to: 557,
        rings: [R_SAUROMATAE, R_SCY_KUBAN, R_MAEOTIA, R_SCY_EAST, R_SCY_WEST],
        note: 'With the Huns gone, Bulgar tribes, the Kutrigurs and Utigurs among them, hold the steppe north of the Black Sea.',
      },
      {
        from: 558,
        to: 600,
        rings: [R_SAUROMATAE, R_SCY_KUBAN, R_MAEOTIA],
        note: 'The Avars subdue the Kutrigurs, and the Utigurs east of the Don fall under the Western Turks in the 570s.',
      },
    ],
  },
  {
    id: 'avars',
    name: 'the Avars',
    aka: 'Avares',
    family: 'steppe',
    kind: 'confederation',
    rank: 1,
    knownFrom: 558,
    summary:
      'The Avars reached the steppe north of the Caucasus in 557 or 558, fleeing the Turks, and sent an embassy to Justinian whose long braided hair astonished Constantinople. Under their khagan Bayan they subdued the Kutrigurs, the Antes and other peoples, helped the Lombards destroy the Gepids in 567, and in 568 took over the whole Carpathian basin. From there they raided and blackmailed the Byzantine Balkans for half a century, taking Sirmium in 582.',
    sources: ['Menander Protector, fragments', 'Theophylact Simocatta 1.3–8', 'Pohl, The Avars: A Steppe Empire in Central Europe, 567–822'],
    phases: [
      { from: 558, to: 567, rings: [R_SCY_EAST, R_SCY_WEST], note: 'The Avars reach the Black Sea steppe and subdue the Kutrigurs and the Antes.' },
      {
        from: 568,
        to: 600,
        rings: [R_PLAIN_W, R_PLAIN_E, R_TRANSYLVANIA, R_PANNONIA_T],
        outer: [R_SCY_WEST, R_SCY_EAST, R_WALLACHIA],
        note: 'With the Lombards gone to Italy, the Avars take the whole Carpathian basin.',
      },
    ],
  },
  {
    id: 'slavs',
    name: 'the Slavs',
    aka: 'the Sclaveni and the Antes',
    family: 'balkan',
    kind: 'peoples',
    rank: 2,
    knownFrom: 518,
    summary:
      'The Slavs first appear in our sources early in the sixth century, raiding across the lower Danube, and in the 550s Procopius and Jordanes describe the Sclaveni and the Antes living north of the river. Archaeologists trace them through the plain pottery and sunken huts of the Prague and Penkovka cultures, which spread from the forests and forest-steppe of what is now Ukraine and Belarus in the later fifth century. By 600 Slavic farmers had spread from the Dnieper to the Oder and were settling in the Balkans.',
    sources: [
      'Procopius, Wars 7.14.22–30',
      'Jordanes, Getica 34–35',
      'Curta, The Making of the Slavs: History and Archaeology of the Lower Danube Region, c. 500–700',
      'Barford, The Early Slavs',
    ],
    phases: [
      { from: 470, to: 529, rings: [R_SLAV_CORE], note: 'Villages of the Prague and Penkovka cultures spread across the forest-steppe and the Pripet country.' },
      { from: 530, to: 569, rings: [R_SLAV_CORE, R_MOLDAVIA, R_WALLACHIA], note: 'Sclaveni and Antes settle north of the lower Danube and raid across it.' },
      {
        from: 570,
        to: 600,
        rings: [R_SLAV_CORE, R_MOLDAVIA, R_WALLACHIA, R_POLAND],
        note: 'Slavic settlers move into the lands Germanic peoples have left, between the Vistula and the Oder.',
      },
    ],
  },
  {
    id: 'east-balts',
    name: 'the eastern Balts',
    family: 'germanic',
    kind: 'peoples',
    rank: 3,
    summary:
      'Baltic-speaking farmers lived in hillforts of earth and timber across the forests of the upper Dnieper and the Dvina, and the old river names of this country, far east of where Baltic is spoken today, are Baltic too. Herodotus heard of the Neuri beyond the Scythian farmers, and some scholars, Marija Gimbutas among them, have taken the Neuri for Balts. From the sixth century Slavs settled among them, and in time the eastern Balts took up Slavic speech.',
    sources: ['Herodotus 4.17', 'Herodotus 4.105', 'Gimbutas, The Balts', 'Mallory and Adams (eds.), Encyclopedia of Indo-European Culture'],
    phases: [{ from: -1000, to: 600, rings: [R_EAST_BALTS] }],
  },
  {
    id: 'volga-finns',
    name: 'the Volga and Kama Finns',
    aka: 'Merens and Mordens',
    family: 'steppe',
    kind: 'peoples',
    rank: 3,
    knownFrom: 551,
    summary:
      'Speakers of Uralic languages, ancestors of the Mordvins, the Mari, the Udmurts and the Komi, lived along the Oka, the middle Volga and the Kama by hunting, fishing, herding and small fields cut from the forest. Herodotus\'s gray-eyed, red-haired Budini and the hunting Iyrcae beyond them may have been among their forebears, though no one can be sure. In 551 Jordanes names the Merens and the Mordens, usually read as the Merya and the Mordvins, among the northern peoples he says the Gothic king Ermanaric ruled.',
    sources: ['Herodotus 4.22', 'Herodotus 4.108', 'Jordanes, Getica 116', 'Sinor (ed.), The Cambridge History of Early Inner Asia'],
    phases: [{ from: -1000, to: 600, rings: [R_VOLGA_FINNS] }],
  },
];

export const places: WorldPlace[] = [
  {
    id: 'cabalaca',
    at: [47.69, 40.89],
    names: [{ name: 'Cabalaca' }],
    spans: [[-400, null]],
    rank: 2,
    kind: 'city',
    modern: 'Chukhur Qabala, near Qabala, Azerbaijan',
    note: 'Pliny names it as the chief town of the Albanians, and their kings ruled from here until they moved to Partaw in the later fifth century.',
    knownFrom: 77,
  },
  {
    id: 'partaw',
    at: [47.13, 40.37],
    names: [{ name: 'Partaw' }],
    spans: [[460, null]],
    rank: 2,
    kind: 'city',
    modern: 'Barda, Azerbaijan',
    note: "Founded in the later fifth century and first named Perozapat after the Persian king Peroz, it replaced Cabalaca as Albania's capital.",
  },
  {
    id: 'derbent',
    at: [48.27, 42.05],
    names: [
      { name: 'Chor' },
      { name: 'Derbent', from: 500, note: 'Kavad I refounds the fortress, and its Persian name, the barred gate, comes into use.' },
    ],
    // the Iron Age village on the citadel hill has no name we know; the place begins with the Sasanian fort
    spans: [[440, null]],
    rank: 2,
    kind: 'fort',
    modern: 'Derbent, Dagestan, Russia',
    note: 'Here the Caucasus comes down almost to the Caspian, and the Persian kings shut the coast road against the steppe, first with a wall of mud brick in the fifth century and then with the stone walls that still stand.',
  },
  {
    id: 'filippovka',
    at: [54.12, 51.34],
    names: [{ name: 'Filippovka' }],
    spans: [[-450, -300]],
    rank: 3,
    kind: 'site',
    modern: 'near Filippovka, Orenburg Oblast, Russia',
    note: 'Burial mounds of steppe chiefs from the time when the Sauromatians were becoming the Sarmatians, rich in gold, with stags of carved wood sheathed in gold sheet.',
  },
  {
    id: 'ananyino',
    at: [52.13, 55.72],
    names: [{ name: 'Ananyino' }],
    spans: [[-750, -300]],
    rank: 3,
    kind: 'site',
    modern: 'near Yelabuga, Tatarstan, Russia',
    note: 'The cemetery that names the Ananyino culture, forest people of the Kama whose bronze and iron weapons show close ties with the Scythians.',
  },
];

export const checks: WorldCheck[] = [
  { year: -720, at: [31.99, 39.65], expect: 'phrygia', why: 'Gordion is the Phrygian capital in the time of Midas, before the Cimmerians come.' },
  { year: -560, at: [28.04, 38.49], expect: 'lydia', why: 'Croesus rules from Sardis until Cyrus takes it in about 547 BCE.' },
  { year: -450, at: [23.73, 37.97], expect: 'greek-poleis', why: 'Athens at the height of its empire is one of the free Greek cities.' },
  { year: -350, at: [22.42, 39.64], expect: 'argead-macedon', why: 'Larissa in Thessaly: since his victory at the Crocus Field in 352 BCE Philip II has led the Thessalian League.' },
  { year: -340, at: [22.52, 40.76], expect: 'argead-macedon', why: 'Pella is the capital of Philip II.' },
  { year: -326, at: [52.89, 29.94], expect: 'argead-macedon', why: 'After Gaugamela, Persepolis belongs to Alexander.' },
  { year: -300, at: [25.4, 42.62], expect: 'odrysian-kingdom', why: 'Seuthes III rules the Odrysians from his new city of Seuthopolis.' },
  { year: -300, at: [36.47, 45.35], expect: 'bosporan-kingdom', why: 'Panticapaeum is the capital of the Spartocid kings of the Bosporus.' },
  { year: -80, at: [36.47, 45.35], expect: 'pontus', why: 'Mithridates VI holds the Bosporus as part of his Black Sea empire.' },
  { year: -250, at: [20.79, 39.55], expect: 'epirus', why: 'Dodona, the oracle of Zeus, lies in the heart of the Epirote kingdom.' },
  { year: -200, at: [19.51, 42.07], expect: 'illyrian-kingdom', why: 'Scodra lies in the Illyrian kingdom; Rome captured its last king, Genthius, there in 168 BCE.' },
  { year: -200, at: [27.18, 39.13], expect: 'pergamon', why: 'Pergamon is the Attalid capital.' },
  { year: -200, at: [29.92, 40.77], expect: 'bithynia', why: 'Nicomedia is the capital of the Bithynian kings.' },
  { year: -150, at: [34.08, 44.95], expect: 'scythians', why: 'Neapolis in the Crimea is the last capital of the Scythian kings.' },
  { year: -150, at: [44.57, 39.88], expect: 'armenia', why: 'Artaxias I built Artaxata as his capital early in the second century BCE.' },
  { year: -100, at: [32.86, 39.93], expect: 'galatia', why: 'Ancyra is the chief town of the Tectosages, one of the three Galatian tribes.' },
  { year: -100, at: [35.48, 38.72], expect: 'cappadocia', why: 'Mazaca is the capital of the Cappadocian kings.' },
  { year: -75, at: [36.16, 36.2], expect: 'armenia', why: 'Tigranes the Great holds Antioch and Seleucid Syria from 83 to 69 BCE.' },
  { year: 100, at: [23.31, 45.62], expect: 'dacians', why: 'Sarmizegetusa Regia is the capital of Decebalus until Trajan takes it.' },
  { year: 150, at: [20.0, 46.8], expect: 'iazyges', why: 'The Iazyges hold the plain between the Danube and the Tisza.' },
  { year: 300, at: [44.72, 41.84], expect: 'caucasian-iberia', why: 'Mtskheta is the capital of the Iberian kings, who turn Christian under Mirian III in the fourth century.' },
  { year: 445, at: [20.0, 46.8], expect: 'huns-europe', why: 'Attila rules from the plain of the Tisza.' },
  { year: 500, at: [23.6, 46.77], expect: 'gepids', why: 'After the fall of the Huns the Gepids hold Transylvania and the Tisza.' },
  { year: 500, at: [47.69, 40.89], expect: 'caucasian-albania', why: 'Cabalaca lies in the Albanian kingdom Vachagan III restored.' },
  { year: 590, at: [19.05, 47.56], expect: 'avars', why: 'With the Lombards gone to Italy, the Avars hold Pannonia.' },
  { year: -509, at: [20.0, 47.0], expect: 'vekerzug', why: 'Riders of the Vekerzug culture hold the plain between the Danube and the Tisza.' },
  { year: -343, at: [23.85, 40.82], expect: 'argead-macedon', why: 'Amphipolis has been Macedonian since Philip II took it in 357 BCE.' },
  { year: -300, at: [33.36, 35.17], expect: 'antigonus', why: 'After Ipsus Demetrius still holds Cyprus, until Ptolemy takes it in 295 or 294 BCE.' },
  { year: -264, at: [23.6, 38.47], expect: 'antigonid-macedon', why: 'Chalcis, one of the fetters of Greece, holds a Macedonian garrison through the Chremonidean War.' },
  { year: 9, at: [34.08, 44.95], expect: 'late-scythians', why: 'Neapolis is the capital of the small Scythian kingdom left in the Crimea.' },
  { year: 100, at: [39.33, 47.27], expect: 'bosporan-kingdom', why: "Tanais at the mouth of the Don is governed by the Bosporan kings' envoys." },  { year: -450, at: [26.14, 38.37], expect: 'greek-poleis', why: 'Chios sends ships to the Delian League, free of Persia since Mycale.' },
  { year: -330, at: [26.94, 37.69], expect: 'greek-poleis', why: 'Samos is an Athenian cleruchy from 365 to 322 BCE, under Alexander as before.' },
  { year: -300, at: [16.18, 43.06], expect: 'greek-poleis', why: "Issa on Vis is a Greek city, Syracuse's colony, and never Illyrian land." },
  { year: -216, at: [23.6, 38.46], expect: 'antigonid-macedon', why: 'Chalcis is one of the fetters of Greece, garrisoned by Philip V until Flamininus frees it in 196 BCE.' },
  { year: -216, at: [29.03, 40.98], expect: 'greek-poleis', why: 'Chalcedon is a free city, not part of Bithynia.' },
  { year: 378, at: [22.0, 47.7], expect: 'hasding-vandals', why: 'The Hasding Vandals hold the plain east of the upper Tisza until they move west around 401.' },
];
