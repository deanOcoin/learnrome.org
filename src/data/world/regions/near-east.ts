// near-east. rules in docs/content/WORLD.md, voice in docs/content/VOICE.md
//
// Mesopotamia, the Levant, Egypt and Iran. Frontiers are written once below and
// shared, so neighbours meet exactly instead of overlapping or leaving slivers.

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

// ---------------------------------------------------------------- the southern Levant
// Philistia, Israel, Judah, Phoenicia, Aram and the Transjordan kingdoms tile together

const PHIL_N: Pt[] = [[34.55, 32.12], [34.79, 32.1], [34.92, 32.08], [34.93, 31.95]];
const PHIL_E: Pt[] = [[34.93, 31.95], [34.92, 31.8], [34.88, 31.62], [34.72, 31.42], [34.5, 31.22]];
const PHIL_S: Pt[] = [[34.5, 31.22], [34.26, 31.2], [34.22, 31.3], [34.1, 31.45]];
const PHIL_SEA: Pt[] = [[34.1, 31.45], [34.3, 31.85], [34.55, 32.12]];
const ISR_JUD: Pt[] = [[34.93, 31.95], [35.1, 31.93], [35.25, 31.9], [35.42, 31.84], [35.56, 31.77]];
// down the middle of the Dead Sea
const DEAD_SEA: Pt[] = [[35.56, 31.77], [35.5, 31.5], [35.44, 31.2], [35.42, 31.03]];
const JUD_S: Pt[] = [[35.42, 31.03], [35.15, 30.88], [34.75, 30.92], [34.5, 31.22]];
const ISR_PHO: Pt[] = [[34.85, 32.86], [35.03, 32.84], [35.25, 32.95], [35.45, 33.15], [35.6, 33.32]];
// the crest of Lebanon, north to Arwad's mainland
const PHO_IN: Pt[] = [[35.6, 33.32], [35.8, 33.75], [35.95, 34.0], [36.0, 34.3], [36.05, 34.6], [36.05, 34.85], [35.98, 35.25]];
const PHO_SEA: Pt[] = [[35.98, 35.25], [35.75, 35.28], [35.6, 34.5], [35.3, 33.95], [35.0, 33.3], [34.85, 32.86]];
// the upper Jordan, the Sea of Galilee and the Yarmuk
const ISR_ARAM: Pt[] = [[35.6, 33.32], [35.63, 33.05], [35.64, 32.88], [35.66, 32.7], [35.76, 32.67], [36.05, 32.62], [36.15, 32.38]];
const ISR_AMMON: Pt[] = [[36.15, 32.38], [35.95, 32.2], [35.8, 32.05], [35.72, 31.82]];
const MOAB_N: Pt[] = [[35.56, 31.77], [35.72, 31.82], [35.85, 31.74], [36.0, 31.7], [36.35, 31.75]];
const AMMON_E: Pt[] = [[36.15, 32.38], [36.4, 32.1], [36.35, 31.75]];
// the Zered, Wadi al-Hasa
const MOAB_S: Pt[] = [[36.3, 31.0], [35.95, 30.95], [35.42, 31.03]];
const EDOM_E: Pt[] = [[36.3, 31.0], [36.15, 30.3], [35.8, 29.75], [35.1, 29.47], [34.95, 29.45]];
const ARABAH: Pt[] = [[34.95, 29.45], [35.05, 29.8], [35.15, 30.2], [35.3, 30.6], [35.38, 30.9], [35.42, 31.03]];
const ARAM_N: Pt[] = [[35.95, 34.0], [36.3, 34.1], [36.65, 33.95], [37.1, 33.9]];
const ARAM_E: Pt[] = [[37.1, 33.9], [37.15, 33.2], [36.95, 32.45], [36.6, 32.3], [36.15, 32.38]];
// Samaria's hills, all that was left of Israel after 732
const ISR_REM_E: Pt[] = [[35.56, 31.77], [35.53, 32.05], [35.55, 32.35]];
const ISR_REM_N: Pt[] = [[35.55, 32.35], [35.4, 32.5], [35.1, 32.45], [34.98, 32.3], [34.92, 32.08]];

const R_PHILISTIA = ring(PHIL_N, PHIL_E, PHIL_S, PHIL_SEA);
const R_JUDAH = ring(ISR_JUD, DEAD_SEA, JUD_S, rev(PHIL_E));
const R_ISRAEL = ring(PHIL_N, ISR_JUD, [[35.72, 31.82]], rev(ISR_AMMON), rev(ISR_ARAM), rev(ISR_PHO));
const R_ISRAEL_REM = ring(ISR_JUD, ISR_REM_E, ISR_REM_N, [[34.93, 31.95]]);
const R_UNITED = ring(PHIL_N, PHIL_E, rev(JUD_S), rev(DEAD_SEA), [[35.72, 31.82]], rev(ISR_AMMON), rev(ISR_ARAM), rev(ISR_PHO));
const R_PHOENICIA = ring(ISR_PHO, PHO_IN, PHO_SEA);
const R_ARAM = ring(PHO_IN.slice(0, 3), ARAM_N, ARAM_E, rev(ISR_ARAM));
const R_AMMON = ring(rev(ISR_AMMON), AMMON_E, rev(MOAB_N).slice(1, 4));
const R_MOAB = ring(MOAB_N, [[36.3, 31.0]], MOAB_S, rev(DEAD_SEA));
const R_EDOM = ring(rev(MOAB_S), EDOM_E, ARABAH);
// Josiah's Judah once Assyria had gone: north to Bethel, with Jericho, back to the Jordan mouth
const JUD_N_JOSIAH: Pt[] = [[34.93, 31.95], [35.1, 32.0], [35.25, 32.0], [35.5, 31.95], [35.56, 31.77]];
const R_JUDAH_JOSIAH = ring(JUD_N_JOSIAH, DEAD_SEA, JUD_S, rev(PHIL_E));

// ---------------------------------------------------------------- Syria and the Euphrates

// Hamath's northern edge, from the coast north of Arwad
const HAMATH_N: Pt[] = [[35.98, 35.25], [36.25, 35.45], [36.5, 35.65], [37.0, 35.55], [37.6, 35.3]];
// Hamath's desert edge, south to Damascus's
const HAMATH_E: Pt[] = [[37.6, 35.3], [37.7, 34.5], [37.1, 33.9]];
// steppe between Hamath and the Euphrates bend
const SYR_STEPPE: Pt[] = [[37.7, 34.5], [38.4, 35.3], [38.6, 35.82]];
// the Euphrates from Samosata down past Carchemish to Emar
const EUPH_N: Pt[] = [[38.62, 37.65], [38.58, 37.45], [37.92, 37.22], [38.02, 36.85], [38.08, 36.65], [38.2, 36.45], [38.12, 36.05]];
// the desert side of the middle Euphrates, Emar to Hit
const EUPH_S1: Pt[] = [[38.12, 36.05], [38.6, 35.82], [39.6, 35.68]];
const EUPH_S2: Pt[] = [[39.6, 35.68], [40.2, 35.22], [40.75, 34.68], [41.2, 34.38], [41.95, 34.28], [42.4, 34.02], [42.75, 33.8]];
// north edge of the hill states (Kummuh, Gurgum, Sam'al), east to west, ending at Issus
const SH_N: Pt[] = [[38.62, 37.65], [38.5, 38.0], [37.3, 37.9], [36.6, 37.5], [36.25, 36.95]];
const SYR_COAST: Pt[] = [[36.25, 36.95], [35.9, 36.75], [35.9, 36.6], [35.8, 36.0], [35.6, 35.55], [35.75, 35.28]];
// south edge of Carchemish, Sam'al and Gurgum once Arpad and the Amuq were Assyrian
const NORTH_S: Pt[] = [[36.45, 37.2], [36.75, 36.85], [37.4, 36.9], [37.9, 36.72], [38.08, 36.65]];
const NORTH_S2: Pt[] = [[36.45, 37.2], [36.75, 36.85], [37.4, 36.95], [37.92, 37.22]];
// the Assyrian west edge before Bit-Adini fell
const ASSYR_W1: Pt[] = [[39.6, 35.68], [39.5, 36.4], [39.6, 37.2], [39.4, 38.0]];
// Que, the Cilician plain
const QUE: Pt[] = [[35.9, 36.75], [35.5, 36.45], [34.6, 36.6], [34.15, 36.4], [34.2, 36.75], [34.35, 37.05], [34.9, 37.35], [35.6, 37.45], [36.2, 37.35], [36.45, 37.2]];
// steppe from the Euphrates down to Damascus's desert edge, Assyrian once Damascus fell
const SYR_DESERT: Pt[] = [[38.6, 35.82], [38.4, 35.3], [38.0, 34.4], [37.6, 33.8], [37.15, 33.2]];

const R_HAMATH = ring(PHO_IN.slice(2), HAMATH_N, HAMATH_E, rev(ARAM_N));
const R_NORTH_STATES = ring([[36.6, 37.5]], NORTH_S, rev(EUPH_N.slice(0, 5)), SH_N.slice(1, 4));
const R_HILL_STATES = ring([[36.6, 37.5]], NORTH_S2, [[38.58, 37.45], [38.62, 37.65]], SH_N.slice(1, 4));

// ---------------------------------------------------------------- Mesopotamia and the Zagros

// Babylonia: the alluvium between the desert and the Zagros
const BAB_N: Pt[] = [[42.75, 33.8], [43.4, 34.0], [43.9, 34.15], [44.6, 34.35], [45.3, 34.5], [45.6, 34.4]];
const BAB_E: Pt[] = [[45.6, 34.4], [45.9, 33.7], [46.3, 33.1], [46.9, 32.5], [47.4, 31.65], [47.9, 30.9], [48.45, 30.25], [48.75, 29.75]];
const BAB_S: Pt[] = [[48.75, 29.75], [48.4, 29.7], [48.0, 30.0], [47.4, 30.3], [46.4, 30.7], [45.6, 31.05], [44.9, 31.5], [44.25, 31.95], [43.8, 32.5], [43.2, 33.1], [42.75, 33.8]];
const R_BABYLONIA = ring(BAB_N, BAB_E, BAB_S);

// Assyria's northern frontier, under the Kashiyari and the Armenian Taurus
const ASSYR_N: Pt[] = [[38.62, 37.65], [39.4, 38.0], [40.3, 38.2], [41.4, 38.0], [42.3, 37.55], [43.4, 37.35], [44.3, 37.1]];
// the Zagros foothills, Assyria's east edge before Tiglath-Pileser III
const ZAG_1: Pt[] = [[44.3, 37.1], [44.9, 36.75], [45.3, 36.3], [45.6, 35.7], [45.9, 35.0], [45.6, 34.4]];
const ZAG_2N: Pt[] = [[44.3, 37.1], [44.9, 36.75], [45.4, 36.3]];
// Mannaea, south of Lake Urmia
const URARTU_MANNAEA: Pt[] = [[45.0, 36.95], [45.6, 37.15], [45.8, 37.6], [46.3, 37.6]];
const MANNAEA_E: Pt[] = [[46.3, 37.6], [47.3, 37.3], [47.8, 36.3], [46.8, 35.65]];
const MANNAEA_S: Pt[] = [[46.8, 35.65], [46.0, 35.8], [45.4, 36.3], [45.0, 36.95]];
// the Assyrian provinces in the Zagros, Tiglath-Pileser III to Sennacherib
const ZAG_ASSYR: Pt[] = [[46.8, 35.65], [47.35, 35.35], [47.75, 34.9], [48.1, 34.2], [47.9, 33.4]];
// the same frontier once the Medes had taken Harhar and Kishesim
const ZAG_MEDES: Pt[] = [[46.0, 35.8], [46.45, 35.2], [46.75, 34.5], [47.15, 33.9], [47.3, 33.15]];
const ELAM_N: Pt[] = [[46.9, 32.5], [47.3, 33.15], [47.9, 33.4], [48.6, 33.55], [49.3, 33.4], [49.8, 33.0]];
const ELAM_E: Pt[] = [[49.8, 33.0], [50.4, 32.0], [50.8, 30.8], [51.0, 29.8], [50.6, 29.0]];
const GULF_HEAD: Pt[] = [[50.6, 29.0], [49.4, 29.6], [48.75, 29.75]];
// what was left of Elam after 646: the plain around Susa
const SUSIANA_N: Pt[] = [[46.9, 32.5], [47.6, 32.95], [48.6, 32.85], [49.4, 32.4]];
const SUSIANA_E: Pt[] = [[49.4, 32.4], [49.6, 31.4], [49.4, 30.6], [49.4, 29.9]];
// Media's northern rim along the Alborz, and its edge toward the central desert
const MEDIA_N: Pt[] = [[46.8, 35.65], [47.8, 36.3], [49.0, 36.45], [50.5, 36.35], [52.0, 35.95], [52.6, 35.6]];
const MEDIA_SE: Pt[] = [[52.6, 35.6], [52.4, 34.6], [51.5, 33.6], [50.4, 33.0], [49.8, 33.0]];
// Fars: the Persian heartland
const FARS_N: Pt[] = [[50.4, 32.0], [51.5, 31.6], [53.0, 31.0], [54.5, 30.0], [55.0, 28.8], [54.6, 27.4], [54.5, 26.5]];
const FARS_SEA: Pt[] = [[54.5, 26.5], [52.0, 27.3], [50.6, 28.6], [50.6, 29.0]];
// the Tigris from Cizre to the Lower Zab, then up the Lower Zab into the Zagros
const TIGRIS_N: Pt[] = [[42.2, 37.33], [42.7, 36.9], [43.12, 36.35], [43.27, 36.0], [43.3, 35.6], [43.5, 35.22]];
const LOWER_ZAB: Pt[] = [[43.5, 35.22], [44.15, 35.75], [44.6, 36.0]];
const ZAG_BAB: Pt[] = [[44.6, 36.0], [45.0, 35.5], [45.4, 35.0], [45.6, 34.4]];
// Babylon's northern edge after 612, along the Tur Abdin
const BAB_TAURUS: Pt[] = [[42.2, 37.33], [41.4, 37.75], [40.3, 37.9], [39.6, 37.4]];
// Harran and the Balikh, the last Assyrian ground
const HARRAN_E: Pt[] = [[39.6, 37.4], [39.7, 36.5], [39.6, 35.68]];

const R_ASSYRIA_CORE = ring([[42.6, 35.8], [42.6, 36.9], [43.6, 37.05], [44.4, 36.85], [44.85, 36.2], [44.55, 35.4], [43.65, 35.1], [43.0, 35.3]]);
const R_MANNAEA = ring(URARTU_MANNAEA, MANNAEA_E, MANNAEA_S);
const R_ELAM = ring(ELAM_N, ELAM_E, GULF_HEAD, rev(BAB_E).slice(1, 5));
const R_ELAM_LATE = ring(SUSIANA_N, SUSIANA_E, [[49.4, 29.6]], [[48.75, 29.75]], rev(BAB_E).slice(1, 5));
const R_ANSHAN = ring(FARS_N, FARS_SEA, rev(ELAM_E).slice(0, 4));
const R_HARRAN = ring([[38.58, 37.45], [38.9, 37.6]], [[39.6, 37.4]], HARRAN_E, rev(EUPH_S1), EUPH_N.slice(1, 6).reverse());

// ---------------------------------------------------------------- Urartu

const URARTU_S1: Pt[] = [[45.0, 36.95], [44.4, 37.3], [43.5, 37.85], [42.5, 38.1], [41.4, 38.35]];
const R_URARTU_1 = ring([[41.3, 38.4], [41.4, 39.2], [42.6, 39.8], [44.0, 39.85], [44.9, 39.0], [45.3, 38.2], [45.8, 37.6]], rev(URARTU_MANNAEA).slice(1), URARTU_S1.slice(1));
const R_URARTU_2 = ring(
  [[39.6, 38.55], [40.5, 39.6], [41.5, 40.4], [43.0, 40.9], [44.5, 40.95], [45.6, 40.6], [45.9, 39.8], [45.3, 39.2], [45.6, 38.25], [45.8, 37.6]],
  rev(URARTU_MANNAEA).slice(1),
  URARTU_S1.slice(1),
  [[40.4, 38.5]],
);
const R_URARTU_3 = ring(
  [[41.0, 38.6], [41.3, 39.6], [42.3, 40.4], [43.5, 40.8], [44.5, 40.95], [45.6, 40.6], [45.9, 39.8], [45.3, 39.2], [45.6, 38.25], [45.8, 37.6]],
  rev(URARTU_MANNAEA).slice(1),
  URARTU_S1.slice(1, 4),
  [[41.6, 38.3]],
);

// the Nairi lands before Urartu: the highlands round Lake Van, down to the Assyrian frontier under the Taurus
const R_NAIRI = ring(
  [[40.3, 38.2], [40.6, 38.7], [41.4, 39.2], [42.6, 39.8], [44.0, 39.85], [44.9, 39.0], [45.3, 38.2], [45.8, 37.6]],
  rev(URARTU_MANNAEA).slice(1),
  rev(ASSYR_N).slice(0, 4),
);

// ---------------------------------------------------------------- Egypt

const EGY_W: Pt[] = [[28.8, 31.4], [28.8, 30.6], [28.3, 28.6], [27.6, 27.2], [28.2, 25.8], [28.6, 24.7]];
// the First Cataract at Aswan was Egypt's southern frontier
const EGY_S: Pt[] = [[28.6, 24.7], [30.0, 24.0], [32.9, 24.0], [35.3, 24.0], [36.0, 24.4]];
const RED_SEA_W: Pt[] = [[36.0, 24.4], [35.6, 25.0], [34.6, 27.0], [34.05, 27.75], [33.4, 28.3], [32.9, 29.1], [32.52, 29.65], [32.56, 29.92]];
// the isthmus east of the Delta, Sinai left out
const ISTHMUS: Pt[] = [[32.56, 29.92], [32.45, 30.3], [32.3, 30.6], [32.75, 31.0], [32.8, 31.6]];
const MED_EGYPT: Pt[] = [[32.8, 31.6], [31.0, 31.85], [28.8, 31.4]];
const R_EGYPT = ring(EGY_W, EGY_S, RED_SEA_W, ISTHMUS, MED_EGYPT);
// Middle and Lower Egypt only, for the years Kush held Thebes and the south (africa draws Kush up to 27°N)
const R_EGYPT_NORTH = ring(EGY_W.slice(0, 4), [[27.8, 27.0], [30.75, 27.0], [31.91, 27.0]], RED_SEA_W.slice(2), ISTHMUS, MED_EGYPT);
const R_CYPRUS = ring([[32.0, 34.4], [34.4, 34.4], [35.0, 35.6], [34.7, 35.9], [32.6, 35.4], [32.0, 35.0]]);
// Kition and its land round Larnaca bay, the Tyrian city on Cyprus, and Cyprus with Kition's district cut out of
// its south side. The landward edge is europe-east's KITION_IN, so both Cypruses take the same cut
const KITION_IN: Pt[] = [[33.42, 34.4], [33.42, 34.6], [33.42, 34.88], [33.45, 35.05], [33.65, 35.08], [33.82, 35.0], [33.9, 34.6], [33.9, 34.4]];
const R_KITION = ring(KITION_IN);
const R_CYPRUS_K = ring([[32.0, 34.4]], KITION_IN, [[34.4, 34.4], [35.0, 35.6], [34.7, 35.9], [32.6, 35.4], [32.0, 35.0]]);

// ---------------------------------------------------------------- loosely held lands

// Judah, Philistia and the Transjordan kingdoms with the Negev, as one tributary block
const OUT_SOUTH_LEVANT = ring(PHIL_N, ISR_JUD, [[35.72, 31.82]], rev(ISR_AMMON), AMMON_E, [[36.3, 31.0]], EDOM_E.slice(1), [[34.6, 30.1], [34.3, 30.9]], PHIL_S.slice(1), PHIL_SEA);
// Necho II's Levant, from Gaza to Carchemish, 609 to 605
const OUT_NECHO = ring(PHIL_SEA, [[34.85, 32.86]], rev(PHO_SEA), rev(SYR_COAST), NORTH_S, EUPH_N.slice(5), SYR_DESERT.slice(1), ARAM_E.slice(2), [[36.4, 32.1], [36.35, 31.75], [36.3, 31.0]], EDOM_E.slice(1), [[34.6, 30.1], [34.3, 30.9]], PHIL_S.slice(1));
// Psamtik I's share of Assyria's Levant: the coastal plain, Samaria and the Jezreel valley up to Galilee,
// west of the Jordan only and north of Josiah's Judah
const OUT_PSAMTIK = ring(PHIL_N, JUD_N_JOSIAH.slice(1), ISR_REM_E.slice(1), [[35.57, 32.65]], rev(ISR_ARAM).slice(3), rev(ISR_PHO).slice(1));
// north Syria between the coast and the Euphrates, where Assyrian provinces may have lingered into the 610s
const OUT_NORTH_SYRIA = ring(SH_N, SYR_COAST.slice(1), rev(PHO_IN).slice(0, 5), ARAM_N.slice(1), [[37.7, 34.5]], SYR_STEPPE.slice(1), rev(EUPH_N));
// Nabonidus's Arabian oases: Tayma, Dedan, Khaybar, Yathrib
const OUT_TAYMA = ring([[37.9, 28.2], [39.2, 27.9], [40.2, 25.6], [39.9, 24.2], [39.0, 24.2], [37.6, 26.3]]);
// the Armenian highlands and Cappadocia to the Halys, Herodotus's Median sphere
const OUT_MEDIAN_WEST = ring(
  [[35.0, 38.3], [34.6, 38.75], [33.6, 39.6], [33.7, 40.4], [34.5, 41.1], [35.9, 41.75], [36.5, 41.6], [38.0, 41.25], [39.7, 41.25], [41.2, 41.55], [41.6, 41.45]],
  [[43.5, 41.15], [45.6, 40.9], [46.6, 39.6], [45.6, 38.25], [45.8, 37.6]],
  rev(URARTU_MANNAEA).slice(1),
  URARTU_S1.slice(1),
  [[40.4, 38.5], [38.6, 38.3], [37.0, 37.95], [36.0, 38.0]],
);

// ---------------------------------------------------------------- the Assyrian outlines

const R_ASSYRIA_1 = ring(ASSYR_N.slice(1), ZAG_1, rev(BAB_N), rev(EUPH_S2), rev(ASSYR_W1));
const R_ASSYRIA_2 = ring(ASSYR_N, ZAG_1, rev(BAB_N), rev(EUPH_S2), rev(EUPH_S1), rev(EUPH_N));
// the Zagros provinces down to Elam, and Babylonia's northern edge
const ASSYR_SE: Pt[] = ring(ZAG_2N, rev(MANNAEA_S).slice(1), ZAG_ASSYR, rev(ELAM_N.slice(0, 3)), rev(BAB_E.slice(0, 4)), rev(BAB_N));
const ASSYR_SE_BAB: Pt[] = ring(ZAG_2N, rev(MANNAEA_S).slice(1), ZAG_ASSYR, rev(ELAM_N.slice(0, 3)), BAB_E.slice(3), BAB_S);
const ASSYR_SE_LATE: Pt[] = ring(ZAG_2N, ZAG_MEDES, [[46.9, 32.5]], BAB_E.slice(4), BAB_S);
const ASSYR_SE_LATE_NOBAB: Pt[] = ring(ZAG_2N, ZAG_MEDES, rev(BAB_E.slice(0, 4)), rev(BAB_N));
// from the Euphrates round the southern Levant, leaving the vassals out, up the coast to Issus
const ASSYR_LEVANT: Pt[] = ring(SYR_DESERT, ARAM_E.slice(1), ISR_AMMON, [[35.56, 31.77]], rev(ISR_JUD), rev(PHIL_N), [[34.85, 32.86]], ISR_PHO, PHO_IN, [[35.75, 35.28]]);
// the same, going round Josiah's larger Judah
const ASSYR_LEVANT_J: Pt[] = ring(SYR_DESERT, ARAM_E.slice(1), ISR_AMMON, [[35.56, 31.77]], rev(JUD_N_JOSIAH), rev(PHIL_N), [[34.85, 32.86]], ISR_PHO, PHO_IN, [[35.75, 35.28]]);
// Tiglath-Pileser III's first years: the Zagros provinces, but Arpad still under siege
const R_ASSYRIA_2B = ring(ASSYR_N, ASSYR_SE, rev(EUPH_S2), rev(EUPH_S1), rev(EUPH_N));
const R_ASSYRIA_3 = ring(ASSYR_N, ASSYR_SE, rev(EUPH_S2), [[38.6, 35.82], [38.4, 35.3], [37.6, 35.3]], rev(HAMATH_N), [[35.75, 35.28]], rev(SYR_COAST), NORTH_S, rev(EUPH_N.slice(0, 5)));
const R_ASSYRIA_4 = ring(
  ASSYR_N,
  ASSYR_SE,
  rev(EUPH_S2),
  SYR_DESERT,
  ARAM_E.slice(1),
  ISR_AMMON,
  [[35.56, 31.77]],
  ISR_REM_E,
  ISR_REM_N,
  [[34.79, 32.1], [34.55, 32.12], [34.85, 32.86]],
  ISR_PHO,
  PHO_IN.slice(0, 3),
  ARAM_N,
  rev(HAMATH_E),
  rev(HAMATH_N),
  [[35.75, 35.28]],
  rev(SYR_COAST),
  NORTH_S,
  rev(EUPH_N.slice(0, 5)),
);
const R_ASSYRIA_5 = ring(ASSYR_N, ASSYR_SE, rev(EUPH_S2), ASSYR_LEVANT, SYR_COAST.slice(2, 5).reverse(), QUE, NORTH_S2, [[38.58, 37.45]]);
const R_ASSYRIA_6 = ring(ASSYR_N, ASSYR_SE_BAB, rev(EUPH_S2), ASSYR_LEVANT, SYR_COAST.slice(2, 5).reverse(), QUE, [[36.6, 37.5]], rev(SH_N.slice(0, 3)));
const R_ASSYRIA_7 = ring(ASSYR_N, ASSYR_SE_LATE, rev(EUPH_S2), ASSYR_LEVANT, SYR_COAST.slice(2, 5).reverse(), QUE, [[36.6, 37.5]], rev(SH_N.slice(0, 3)));
// from 626 Assyria rules only its heartland and the Jazira, up to the Euphrates; its hold west of the river had lapsed
const R_ASSYRIA_9 = ring(ASSYR_N, ASSYR_SE_LATE_NOBAB, rev(EUPH_S2), rev(EUPH_S1), rev(EUPH_N));

// ---------------------------------------------------------------- the Babylonian and Median outlines

const R_BABYLON_2 = ring(rev(HARRAN_E), rev(BAB_TAURUS), TIGRIS_N, LOWER_ZAB, ZAG_BAB, BAB_E.slice(1), BAB_S.slice(1), rev(EUPH_S2));
const R_BABYLON_3 = ring([[36.6, 37.5], [37.3, 37.9], [38.5, 38.0], [39.4, 38.0], [40.3, 37.9], [41.4, 37.75]], TIGRIS_N, LOWER_ZAB, ZAG_BAB, BAB_E.slice(1), BAB_S.slice(1), rev(EUPH_S2), ASSYR_LEVANT, rev(SYR_COAST), [[36.45, 37.2]]);
// while Judah still stands, Babylon's provinces go round Josiah's northern gains
const R_BABYLON_3J = ring([[36.6, 37.5], [37.3, 37.9], [38.5, 38.0], [39.4, 38.0], [40.3, 37.9], [41.4, 37.75]], TIGRIS_N, LOWER_ZAB, ZAG_BAB, BAB_E.slice(1), BAB_S.slice(1), rev(EUPH_S2), ASSYR_LEVANT_J, rev(SYR_COAST), [[36.45, 37.2]]);
const R_MEDES_0 = ring(rev(ZAG_ASSYR), MEDIA_N, MEDIA_SE, rev(ELAM_N).slice(1, 4));
const R_MEDES_1 = ring(rev(ZAG_MEDES), [[46.8, 35.65]], MEDIA_N, MEDIA_SE, rev(ELAM_N).slice(1, 5));
// after Nineveh: Assyria east of the Tigris, Mannaea and the Zagros
const MEDES_NORTH: Pt[] = ring(rev(MEDIA_N).slice(1, 5), rev(MANNAEA_E).slice(1), rev(URARTU_MANNAEA).slice(1), [[44.3, 37.1], [43.4, 37.35], [42.3, 37.55]]);
const R_MEDES_2 = ring(TIGRIS_N, LOWER_ZAB, ZAG_BAB, BAB_E.slice(1, 4), ELAM_N.slice(1), rev(MEDIA_SE).slice(1), MEDES_NORTH);

// ---------------------------------------------------------------- the Persian world: long frontiers

// the south shore of the Black Sea, out at sea, from the Bosporus to Batumi
const BLACK_SEA_S: Pt[] = [[29.13, 41.25], [30.5, 41.45], [32.0, 41.75], [34.0, 42.25], [35.2, 42.3], [36.5, 41.6], [38.0, 41.25], [39.7, 41.25], [41.2, 41.55]];
// the Kura and the Lesser Caucasus, to the Caspian
const CAUCASUS_S: Pt[] = [[41.6, 41.45], [42.5, 41.2], [43.5, 41.15], [44.6, 41.1], [45.6, 40.9], [46.7, 40.6], [47.8, 40.2], [48.8, 39.7], [49.25, 39.3], [49.6, 39.0]];
const CASPIAN_S: Pt[] = [[49.6, 39.0], [50.5, 38.0], [51.5, 37.2], [53.5, 37.0], [53.7, 38.2]];
// the edge of the Karakum, the Oxus crossing at Amul, Sogdia and the Jaxartes, the Pamirs, then down to the Indus.
// the Jaxartes bend at Khujand runs just north of Alexandria Eschate, so the city sits inside
const ACH_NE: Pt[] = [
  [54.2, 38.0], [55.5, 38.4], [57.0, 38.65], [58.3, 38.35], [60.0, 37.6], [61.2, 38.3], [62.6, 38.4], [63.6, 39.3], [64.3, 40.1],
  [65.8, 40.6], [67.3, 40.6], [68.8, 41.0], [69.25, 40.35], [69.65, 40.33], [69.8, 39.8], [70.3, 39.3], [71.2, 38.6], [71.6, 37.5],
  [71.5, 36.6], [71.0, 35.8], [72.3, 35.3], [72.9, 34.9],
];
// the Indus itself, Attock down to the delta: the empire's edge after the fifth century, when Taxila had its own
// king again by Alexander's day (south-asia draws the kingdoms east of it)
const INDUS: Pt[] = [[72.69, 34.09], [72.25, 33.9], [71.6, 33.0], [71.25, 32.4], [70.95, 31.8], [70.85, 30.5], [70.4, 29.0], [69.7, 28.42], [68.85, 27.72], [68.15, 27.3], [67.9, 26.45], [68.3, 25.45], [68.0, 24.8], [67.5, 24.15], [67.4, 23.9]];
// Darius's Gandhara and Hindush: across the Indus to take in the Taxila valley up to the Margalla hills
// (not the whole Potohar, which we can't show was Persian), then down the river and, in Sindh, over to
// the edge of the Thar, since Hindush lay on both banks. from 70.04,27.86 south this is south-asia's THAR_E
// to the sea, so Umerkot and the rest of Sindh out to the desert sit inside and the two modules share one edge
const INDUS_DARIUS: Pt[] = [
  [72.95, 34.1], [73.15, 33.85], [73.15, 33.68], [72.7, 33.62], [72.3, 33.6], [71.93, 33.45], [71.6, 33.0], [71.25, 32.4],
  [70.95, 31.8], [70.85, 30.5], [70.4, 29.0], [70.15, 28.3], [70.04, 27.86], [69.5, 27.4], [69.5, 26.6], [69.8, 25.6],
  [70.0, 24.6], [69.6, 24.3], [68.8, 24.2], [68.2, 23.6], [67.4, 23.9],
];
// before Darius took the Indus valley: Gandhara, Arachosia and Gedrosia only
const EAST_PRE_INDUS: Pt[] = [[72.69, 34.09], [72.25, 33.9], [71.6, 33.0], [70.3, 32.0], [69.6, 30.6], [68.4, 29.0], [67.4, 27.6], [67.1, 26.0], [66.65, 25.4], [66.4, 24.8]];
// out at sea from the Indus delta to the head of the Gulf
const SOUTH_COAST: Pt[] = [[67.4, 23.9], [64.0, 24.6], [61.5, 24.9], [58.5, 25.2], [57.3, 25.6], [56.55, 26.45], [55.5, 26.2], [54.5, 26.5], [54.0, 26.1], [52.5, 26.8], [51.0, 27.6], [50.2, 28.9], [49.4, 29.6], [48.75, 29.75]];
// the desert edge from the head of the Gulf to Aqaba. Herodotus (3.88) says the Arabs of the desert
// were allies who sent gifts, not subjects, so the empire stops where the farmland and the oases do
const ACH_ARABIA: Pt[] = ring(BAB_S, rev(EUPH_S2).slice(1, 5), [[39.0, 34.2], [37.6, 33.6], [37.4, 33.0], [37.1, 32.3], [36.6, 31.6], [36.3, 31.0]], EDOM_E.slice(1));
// down the Gulf of Aqaba and the Red Sea
const AQABA_RED: Pt[] = [[34.95, 29.45], [34.65, 28.6], [34.39, 27.98], [34.6, 27.0], [35.6, 25.0], [36.0, 24.4]];
// Egypt's frontier across north Sinai, Aqaba to the sea east of Rhinocorura
const SINAI_LINE: Pt[] = [[34.95, 29.45], [34.6, 29.9], [34.35, 30.5], [34.1, 31.0], [34.0, 31.5]];
const MED_SINAI: Pt[] = [[34.0, 31.5], [32.8, 31.6], [31.0, 31.85], [28.8, 31.4]];
// up the Levant coast at sea
const LEVANT_SEA: Pt[] = [[34.0, 31.5], [34.1, 31.45], [34.3, 31.85], [34.55, 32.12], [34.85, 32.86], [35.0, 33.3], [35.3, 33.95], [35.7, 34.7], [35.75, 35.28], [35.6, 35.55], [35.8, 36.0], [35.9, 36.6], [35.9, 36.75]];
// Cilicia, Lycia and the Aegean, at sea, east to west and north to the Hellespont
const MED_N: Pt[] = [
  [35.9, 36.75], [35.5, 36.45], [34.6, 36.6], [33.9, 36.2], [32.8, 35.9], [31.8, 36.4], [30.7, 36.6], [30.4, 36.2], [29.8, 36.05], [28.5, 35.7],
  [27.5, 35.8], [26.8, 36.6], [26.5, 37.3], [25.85, 37.45], [25.9, 38.0], [25.75, 38.6], [25.75, 39.3], [25.9, 39.9], [26.19, 40.02],
];
const STRAITS: Pt[] = [[26.19, 40.02], [26.37, 40.14], [26.55, 40.28], [26.67, 40.38], [26.85, 40.45], [27.5, 40.6], [28.5, 40.8], [28.95, 40.95], [29.02, 41.05], [29.05, 41.1], [29.07, 41.15], [29.12, 41.22], [29.13, 41.25]];
// the Asian shore at sea, south to north, threaded between the mainland and Rhodes, Kos, Samos, Chios and
// Lesbos, from Lycia to the Hellespont (as europe-east draws it, so the islands meet Asia on one seam)
const ASIA_W: Pt[] = [
  [29.0, 36.45], [28.6, 36.5], [28.15, 36.52], [27.82, 36.53], [27.65, 36.63], [27.3, 36.66], [27.42, 36.88], [27.18, 36.97], [27.08, 37.25],
  [27.12, 37.45], [27.06, 37.63], [27.08, 37.69], [27.15, 37.76], [26.95, 37.95], [26.55, 38.1], [26.22, 38.3], [26.27, 38.55], [26.33, 38.72],
  [26.6, 38.8], [26.7, 39.0], [26.62, 39.35], [26.25, 39.44], [26.0, 39.45], [26.02, 39.6], [26.13, 39.85], [26.19, 40.02],
];
// the landward edge of the Greek cities of Asia, Pitane south to Priene, and of the Dorian and Milesian
// peninsulas, south to north (as europe-east draws them)
const GR_ASIA_IN: Pt[] = [[26.95, 39.05], [27.15, 38.95], [27.2, 38.7], [27.35, 38.5], [27.4, 38.25], [27.45, 38.0], [27.5, 37.8], [27.55, 37.58]];
const GR_CARIA: Pt[] = [[28.08, 36.6], [28.1, 36.75], [28.03, 36.85], [27.6, 37.0], [27.55, 37.12], [27.55, 37.22], [27.45, 37.32], [27.45, 37.48], [27.55, 37.58]];
// the Greek towns on the Asian side of the straits, west to east, going round each: Sigeum, Dardanus and
// Abydos on the Hellespont, then Lampsacus, Parium and Cyzicus, then a lane at sea down the gulf to Astacus
// and round it, then round Chalcedon's land to the Bosporus mouth. From Lampsacus on these are europe-east's
// lines (its PROP_ASIA_IN, R_ASTACUS, ASTACUS_CUT and CHALC_IN), walked the other way
const PROP_ASIA_IN: Pt[] = [
  // round Sigeum, Athenian from the sixth century, point for point with europe-east's R_HELLESPONT_ASIA
  [26.19, 40.02], [26.17, 39.96], [26.3, 39.92], [26.45, 40.05], [26.55, 40.18],
  [26.64, 40.26], [26.8, 40.28], [27.0, 40.3], [27.3, 40.3], [27.5, 40.28], [27.75, 40.3], [27.95, 40.3], [28.1, 40.36], [28.12, 40.4], [28.15, 40.48],
  [28.55, 40.72], [29.0, 40.72], [29.45, 40.74],
  [29.68, 40.74], [29.75, 40.69], [29.95, 40.65], [30.05, 40.72], [29.95, 40.82], [29.7, 40.79], [29.65, 40.765], [29.45, 40.765],
  [29.25, 40.8], [29.28, 40.87], [29.25, 40.95], [29.15, 41.12], [29.07, 41.15], [29.12, 41.22], [29.13, 41.25],
];
// the landward edges of Heraclea's and Sinope's land (as europe-east draws them) and Trapezus's ring (likewise)
const HERACLEA_IN: Pt[] = [[30.8, 41.3], [30.75, 40.95], [31.2, 40.8], [31.8, 40.95], [32.3, 41.3], [32.45, 41.6], [32.6, 41.95]];
const SINOPE_IN: Pt[] = [[34.75, 41.95], [35.0, 41.8], [35.3, 41.9]];
const TRAPEZUS_IN: Pt[] = [[39.45, 41.2], [39.5, 41.0], [39.7, 40.92], [39.95, 40.95], [40.0, 41.2]];
// the Black Sea shore after 404, going round the free Greek cities of Heraclea, Sinope and Trapezus
const BLACK_SEA_FREE: Pt[] = ring(BLACK_SEA_S.slice(0, 2), HERACLEA_IN, [[34.0, 42.25]], SINOPE_IN, [[35.3, 42.15]], BLACK_SEA_S.slice(5, 7), TRAPEZUS_IN, BLACK_SEA_S.slice(8));
// the same shore going round Heraclea alone, which kept its own tyrants through the 340s and 330s
const BLACK_SEA_HERACLEA: Pt[] = ring(BLACK_SEA_S.slice(0, 2), HERACLEA_IN, BLACK_SEA_S.slice(3));
// Alexander's gains of 334: everything west of this line in Asia Minor
const WEST_ASIA_334: Pt[] = [[31.75, 36.35], [31.7, 36.65], [31.2, 37.6], [30.6, 38.7], [30.4, 40.0], [30.6, 41.1], [30.7, 41.4]];
// the upper Euphrates from Trapezus's hinterland to Samosata
const UPPER_EUPH: Pt[] = [[38.62, 37.65], [38.6, 38.3], [38.8, 39.4], [38.9, 40.0], [39.8, 40.9], [39.7, 41.25]];

const R_CYRENE_OUT = ring([[19.3, 30.5], [19.3, 31.0], [19.7, 32.0], [20.5, 33.0], [22.5, 33.2], [24.0, 32.5], [25.4, 31.75], [25.15, 31.3], [25.0, 30.3], [22.5, 29.5], [20.5, 29.8], [19.6, 30.1]]);
const R_THRACE_OUT = ring([[22.75, 40.3], [22.0, 40.6], [22.3, 41.2], [23.5, 41.6], [25.0, 42.1], [26.6, 42.6], [27.6, 42.65], [28.2, 42.6]], rev(STRAITS), [[25.9, 39.9], [25.6, 39.55], [24.0, 39.7], [22.95, 40.0]]);
const R_CHORASMIA_OUT = ring([[58.6, 43.6], [60.2, 43.7], [61.3, 42.6], [61.7, 41.3], [61.1, 40.7], [60.0, 41.0], [58.8, 42.0]]);

// the Achaemenid west: Egypt with Sinai, or Sinai left to the Arabs when Egypt was lost
const ACH_EGYPT: Pt[] = ring(AQABA_RED, rev(EGY_S), rev(EGY_W), MED_SINAI.slice(1, 3).reverse(), [[34.0, 31.5]]);
// from the Levant coast round the Phoenician cities and on to the Hellespont
const ACH_LEVANT_ASIA: Pt[] = ring(LEVANT_SEA.slice(0, 5), ISR_PHO.slice(1), PHO_IN.slice(1), LEVANT_SEA.slice(8), MED_N, STRAITS);
// after Mycale: the Greek coast of Asia, the islands and the Hellespontine towns are Athens's allies
const ACH_LEVANT_DELIAN: Pt[] = ring(
  LEVANT_SEA.slice(0, 5), ISR_PHO.slice(1), PHO_IN.slice(1), LEVANT_SEA.slice(8), MED_N.slice(0, 9), [[29.2, 36.25]],
  ASIA_W.slice(0, 3), GR_CARIA, rev(GR_ASIA_IN), ASIA_W.slice(19), PROP_ASIA_IN,
);
// after 404 the cities of Asia are the King's again (fought over until the peace of 386), but not the islands off them
const ACH_LEVANT_MAINLAND: Pt[] = ring(LEVANT_SEA.slice(0, 5), ISR_PHO.slice(1), PHO_IN.slice(1), LEVANT_SEA.slice(8), MED_N.slice(0, 9), [[29.2, 36.25]], ASIA_W, STRAITS);
const ACH_EAST_INDUS: Pt[] = ring(CAUCASUS_S, CASPIAN_S, ACH_NE, INDUS, SOUTH_COAST);
const ACH_EAST_DARIUS: Pt[] = ring(CAUCASUS_S, CASPIAN_S, ACH_NE, INDUS_DARIUS, SOUTH_COAST);
const ACH_EAST_PRE: Pt[] = ring(CAUCASUS_S, CASPIAN_S, ACH_NE, EAST_PRE_INDUS, SOUTH_COAST.slice(1));

const R_ACH_1 = ring(TIGRIS_N, LOWER_ZAB, ZAG_BAB, BAB_E.slice(1, 4), SUSIANA_N.slice(1), SUSIANA_E.slice(1), [[50.2, 28.9], [51.0, 27.6], [52.5, 26.8], [54.5, 26.5]], rev(FARS_N).slice(1, 4), [[53.5, 32.0], [52.6, 33.5], [52.6, 35.6]], MEDES_NORTH);
const R_ACH_2 = ring(
  BLACK_SEA_S,
  ACH_EAST_PRE.slice(0, -1),
  [[49.4, 29.9]],
  rev(SUSIANA_E).slice(1),
  rev(SUSIANA_N).slice(1),
  rev(BAB_E.slice(0, 4)).slice(1),
  rev(ZAG_BAB).slice(1),
  rev(LOWER_ZAB).slice(1),
  rev(TIGRIS_N).slice(1),
  [[41.4, 37.75], [40.3, 37.9], [39.4, 38.0], [38.5, 38.0], [37.3, 37.9], [36.6, 37.5], [36.45, 37.2], [36.25, 36.95]],
  MED_N,
  STRAITS,
);
const R_ACH_3 = ring(BLACK_SEA_S, ACH_EAST_PRE, ACH_ARABIA, SINAI_LINE, ACH_LEVANT_ASIA);
const R_ACH_4 = ring(BLACK_SEA_S, ACH_EAST_PRE, ACH_ARABIA, ACH_EGYPT, ACH_LEVANT_ASIA);
const R_ACH_5 = ring(BLACK_SEA_S, ACH_EAST_DARIUS, ACH_ARABIA, ACH_EGYPT, ACH_LEVANT_ASIA);
const R_ACH_6 = ring(BLACK_SEA_S, ACH_EAST_DARIUS, ACH_ARABIA, ACH_EGYPT, ACH_LEVANT_DELIAN);
// Artaxerxes III's empire, 343 to 335: Egypt back, the Indus as the eastern edge, and still not Heraclea. The
// islands off Asia go their own way, except Rhodes and Kos (and perhaps Chios), which the satraps of Caria have
// controlled since the Social War of 357 to 355 (Demosthenes 5.25, and 15, For the Liberty of the Rhodians;
// Diodorus 16.7). The globe leaves
// those with the Greek cities for now, a deliberate compromise. Samos was an Athenian cleruchy from 365
const R_ACH_8 = ring(BLACK_SEA_HERACLEA, ACH_EAST_INDUS, ACH_ARABIA, ACH_EGYPT, ACH_LEVANT_MAINLAND);
const R_ACH_7 = ring(BLACK_SEA_FREE, ACH_EAST_INDUS, ACH_ARABIA, SINAI_LINE, ACH_LEVANT_MAINLAND);
const R_ACH_9 = ring(BLACK_SEA_HERACLEA.slice(2), ACH_EAST_INDUS, ACH_ARABIA, ACH_EGYPT, LEVANT_SEA.slice(0, 5), ISR_PHO.slice(1), PHO_IN.slice(1), LEVANT_SEA.slice(8), MED_N.slice(0, 5), WEST_ASIA_334);
const R_ACH_10 = ring(BLACK_SEA_S.slice(7), ACH_EAST_INDUS, BAB_S.slice(1), rev(EUPH_S2), rev(EUPH_S1), rev(EUPH_N), UPPER_EUPH.slice(1));
const R_ACH_11 = ring(
  BLACK_SEA_S.slice(7),
  CAUCASUS_S,
  CASPIAN_S,
  ACH_NE,
  INDUS,
  SOUTH_COAST.slice(0, 12),
  [[50.6, 29.0]],
  rev(ELAM_E).slice(1),
  rev(ELAM_N).slice(1),
  rev(BAB_E.slice(0, 4)).slice(1),
  rev(ZAG_1).slice(1),
  rev(ASSYR_N).slice(1),
  UPPER_EUPH.slice(1),
);
const R_ACH_12 = ring([[53.5, 37.0], [53.7, 38.2]], ACH_NE, INDUS, SOUTH_COAST.slice(0, 8), [[54.6, 27.4], [55.0, 28.8], [54.5, 30.0], [54.0, 33.0], [53.0, 35.5], [53.2, 36.5]]);

// ---------------------------------------------------------------- Iran after Alexander

// Media Atropatene, north-west Iran south of the Araxes
const ATRO_N: Pt[] = [[44.4, 39.4], [45.0, 39.25], [45.6, 38.95], [46.5, 38.9], [47.4, 39.2], [47.9, 39.4]];
const ATRO_E: Pt[] = [[47.9, 39.4], [48.5, 38.9], [48.4, 37.8], [48.9, 37.0], [48.6, 36.45]];
const ATRO_S: Pt[] = [[48.6, 36.45], [47.5, 36.15], [46.4, 35.95], [45.5, 36.35], [45.0, 36.95]];
const ATRO_W: Pt[] = [[45.0, 36.95], [44.6, 37.6], [44.3, 38.3], [44.4, 39.4]];
const R_ATROPATENE = ring(ATRO_N, ATRO_E, ATRO_S, ATRO_W);
// the Alborz crest, leaving Gilan and Mazandaran to their hill peoples
const ALBORZ: Pt[] = [[48.6, 36.45], [49.5, 36.6], [50.5, 36.3], [51.5, 36.0], [52.3, 36.0], [53.2, 36.3], [54.0, 36.6], [53.9, 36.85]];
// Astauene, where the Parni first settled, and the Parthian homeland with Hyrcania
const R_ASTAUENE = ring([[55.6, 38.4], [55.8, 37.3], [57.0, 36.9], [58.9, 36.8], [59.6, 37.4], [58.6, 38.3], [57.0, 38.8]]);
// Parthia's northern edge runs along the Dahae's (central-asia's line) towards the Tejen, so from 238
// Apavarktikene round Abiverd, Parthian from the start, isn't left between them as a wedge of no one's land.
// before the Parni the Seleucid satrapy takes Astauene and everything up to that line (SEL_FAR_E_ALL, to 248);
// in 247 and 246 Astauene is theirs and the satrapy keeps the rest (SEL_FAR_E); in 245 to 239, when Andragoras
// holds the satrapy and the globe draws no one for him, it is empty with the rest of Parthia
const PAR_N: Pt[] = [[53.7, 38.2], [54.4, 38.5], [55.6, 38.6], [57.0, 38.8], [58.6, 38.3], [59.6, 37.8], [60.0, 37.6]];
const PAR_E: Pt[] = [[60.0, 37.6], [60.4, 36.6], [60.2, 35.6], [59.0, 34.8]];
const PAR_S: Pt[] = [[59.0, 34.8], [57.0, 34.6], [55.5, 34.4], [53.5, 34.6], [52.8, 35.3], [52.3, 36.0]];
const R_PARTHIA_2 = ring(PAR_N, PAR_E, PAR_S, [[52.3, 36.8], [53.5, 37.0]]);
// Margiana, Aria and Sistan, which Mithridates I took from the Bactrian Greeks, on central-asia's lines for them.
// from 148 Margiana's west edge follows the Dahae's edge towards the Tejen and meets Parthia's, so nothing is left
// empty between them. (before 148 central-asia's Greco-Bactrian Margiana stops further east, at 60.5,37.0)
const PAR_MARGIANA: Pt[] = [[63.6, 39.1], [62.5, 39.0], [61.0, 38.5], [60.87, 38.11], [60.0, 37.6], [60.4, 36.6], [61.5, 36.0], [63.0, 35.6], [64.0, 35.5], [64.0, 36.6], [64.6, 37.4], [65.2, 37.8]];
const PAR_ARIA: Pt[] = [[60.5, 37.0], [61.5, 36.0], [63.0, 35.6], [64.0, 35.5], [64.5, 33.0], [62.5, 33.5], [60.8, 32.0], [60.2, 33.5], [60.2, 35.6], [60.4, 36.6]];
const PAR_SISTAN: Pt[] = [[60.8, 30.0], [60.8, 32.0], [62.5, 33.5], [64.5, 33.0], [63.5, 31.0], [63.5, 29.8], [63.0, 29.5], [61.5, 29.2]];
// Margiana, Aria and the Lut, the Parthian east once Mithridates II had restored it
const PAR_FAR_E: Pt[] = [[60.0, 37.6], [61.2, 38.3], [62.6, 38.4], [62.8, 37.4], [62.6, 36.0], [62.3, 34.6], [62.0, 33.6], [61.0, 33.2], [60.0, 32.0], [59.3, 30.5], [58.8, 28.8], [58.6, 27.5], [58.5, 25.6], [58.5, 25.2]];
// the Mauryan frontier after the treaty of about 303, Gedrosia's coast north to the Hindu Kush, south to
// north (as south-asia draws it): Arachosia and eastern Gedrosia went to Chandragupta
const GEDROSIA_W: Pt[] = [[64.5, 25.0], [64.6, 26.2], [65.0, 27.5], [64.8, 29.2], [64.6, 30.2], [64.3, 31.3], [64.6, 32.4], [65.5, 33.4], [66.8, 34.3], [67.6, 34.9]];
// the Seleucid east before Bactria broke away: Margiana, Sogdia, Bactria, the Hindu Kush, Aria, Drangiana,
// western Gedrosia and Carmania, meeting the Maurya on one line
const SEL_FAR_E: Pt[] = ring(
  [[53.9, 36.85], [53.5, 37.0], [53.95, 37.45], [55.2, 37.6]],
  R_ASTAUENE.slice(1, 5),
  // back up Astauene's east edge and along the Dahae's line, so Apavarktikene is the satrapy's
  [[58.6, 38.3], [59.6, 37.8]],
  ACH_NE.slice(4, 19),
  // the Hindu Kush as south-asia draws it, so the seam has no overlap at the Paropamisadae
  [[70.5, 35.8], [69.6, 35.6], [68.5, 35.3]],
  rev(GEDROSIA_W),
  SOUTH_COAST.slice(1, 4),
);
// the same before the Parni came, from 312 to 248: Astauene (Nisa, the Atrek valley) and the coast up to the
// Dahae line were the heart of the satrapy of Parthia and Hyrcania, and skirting them left a hole of no one's land
const SEL_FAR_E_ALL: Pt[] = ring(
  [[53.9, 36.85], [53.5, 37.0]],
  PAR_N,
  ACH_NE.slice(5, 19),
  [[70.5, 35.8], [69.6, 35.6], [68.5, 35.3]],
  rev(GEDROSIA_W),
  SOUTH_COAST.slice(1, 4),
);
// Carmania alone, once the east was gone
const SEL_CARMANIA: Pt[] = [[59.0, 34.8], [58.2, 33.5], [57.5, 32.0], [58.0, 30.5], [58.7, 29.0], [58.6, 27.5], [58.5, 25.6], [58.5, 25.2]];

// Elymais in the hills above Susa, Persis in Fars, Characene at the head of the Gulf
const R_ELYMAIS = ring([[48.6, 32.85], [49.6, 33.05], [50.5, 32.4], [50.75, 31.2], [50.3, 30.5], [49.7, 30.75], [49.3, 31.3], [48.9, 32.0]]);
const PERSIS_N: Pt[] = [[50.75, 31.2], [51.6, 31.7], [53.2, 31.0], [54.6, 30.0], [55.2, 28.6], [54.8, 27.6], [54.5, 26.5]];
const R_PERSIS = ring(PERSIS_N, [[52.5, 26.8], [51.0, 27.6], [50.2, 28.9], [49.8, 29.9], [50.0, 30.2], [50.3, 30.5]]);
// Failaka, the island the Greeks called Ikaros (Arrian, Anabasis 7.20; Strabo 16.3.2), with a Seleucid fort, and a
// letter from the official Ikadion to Anaxarchos and the Ikarians passing on the king's orders for the island's
// sanctuary (Roueché and Sherwin-White, Chiron 15, 1985), found there. Seleucid from -301, then Characene's, then
// Ardashir's with Characene from 222 to 240; in -330 to -302 nobody holds it. Natural Earth's 50m land has no
// Failaka, so this ring draws nothing on the globe: it records who held the island, and the checks can see it
const R_IKAROS = ring([[48.24, 29.37], [48.24, 29.5], [48.45, 29.53], [48.47, 29.38]]);
const R_CHARACENE = ring([[46.3, 31.4], [47.2, 31.75], [47.9, 31.6], [48.6, 31.2], [49.0, 30.5], [49.4, 29.9], [48.75, 29.75]], BAB_S.slice(1, 6), [[46.0, 31.05]]);
// a Parthian or Sasanian outline has to go round these: Persis's north edge west, Elymais, the coast, Characene.
// Characene reaches up the Euphrates to 45.6,31.05 on BAB_S, by Ur, and the Parthian edge comes down to meet it
// there, so the river land round Nasiriyah isn't left to no one
const WRAP_SOUTH: Pt[] = ring(rev(PERSIS_N), [[50.5, 32.4], [49.6, 33.05], [48.6, 32.85], [48.9, 32.0], [49.3, 31.3], [49.7, 30.75], [50.3, 30.5], [50.0, 30.2], [49.8, 29.9], [49.4, 29.9], [49.0, 30.5], [48.6, 31.2], [47.9, 31.6], [47.2, 31.75], [46.3, 31.4], [46.0, 31.05]], BAB_S.slice(5));
// Media's southern edge, against Susiana, Elymais and Persis
const MEDIA_S: Pt[] = [[45.6, 34.4], [45.9, 33.7], [46.3, 33.1], [46.9, 32.5], [47.6, 32.95], [48.6, 32.85], [49.6, 33.05], [50.5, 32.4], [50.75, 31.2], [51.6, 31.7], [53.2, 31.0], [54.5, 32.5], [55.5, 34.4]];
// Ardashir's own kingdom before he beat Artabanus: Persis, Kerman, Isfahan, Khuzestan, Characene
const R_ARDASHIR = ring(
  [[46.0, 31.05], [46.3, 31.4], [46.9, 32.5], [47.6, 32.95], [48.6, 32.85], [49.6, 33.05], [50.5, 32.4], [51.2, 33.3], [52.4, 33.2], [53.2, 32.6], [55.0, 31.5], [57.5, 32.0], [58.0, 30.5], [58.7, 29.0], [58.6, 27.5], [58.5, 25.6], [58.5, 25.2]],
  SOUTH_COAST.slice(4),
  BAB_S.slice(1, 6),
);

// ---------------------------------------------------------------- Mesopotamia between Rome and Iran

// Osroene, the kingdom of Edessa, east of the Euphrates bend
const OSROENE_E: Pt[] = [[38.08, 36.65], [38.9, 36.55], [39.5, 36.6], [40.0, 37.0], [39.9, 37.5], [39.2, 37.75]];
const R_OSROENE = ring(EUPH_N.slice(0, 5), OSROENE_E);
const R_EDESSA = ring([[38.5, 37.35], [39.2, 37.5], [39.3, 37.0], [38.7, 36.85], [38.3, 37.05]]);
// Commagene, between the Taurus and the Euphrates
const R_COMMAGENE = ring([[36.75, 37.5], [37.0, 37.9], [37.8, 38.2], [38.75, 38.1], [38.6, 37.75]], EUPH_N.slice(0, 3), [[37.4, 36.98], [36.95, 37.15]]);
// Adiabene around Arbela, between the Tigris and the Zagros
const R_ADIABENE = ring(TIGRIS_N.slice(1), LOWER_ZAB.slice(1), [[45.3, 36.3], [44.9, 36.75], [44.3, 37.1], [43.4, 37.15]]);
// the steppe of the central Jazira, Araba, with the Euphrates below the Khabur: Arab country, Hatra's later kingdom
const ARABA: Pt[] = [[40.45, 35.15], [40.9, 35.9], [41.6, 36.1], [42.4, 36.15], [43.05, 36.0], [43.2, 35.5], [43.4, 34.9], [43.2, 34.2], [42.75, 33.8]];
const R_ARABA = ring(ARABA, rev(EUPH_S2).slice(1, 5), [[40.75, 34.68]]);
const R_HATRA = ring([[42.15, 35.05], [42.9, 35.0], [43.15, 35.4], [43.0, 35.95], [42.5, 36.05], [42.0, 35.7]]);
// the Khabur, Rome's frontier after 165
const KHABUR: Pt[] = [[40.1, 37.6], [40.0, 36.9], [40.75, 36.5], [40.45, 35.15]];
// Septimius Severus's province of Mesopotamia ran down to here: Singara and the Tigris
const SEVERAN: Pt[] = [[41.2, 34.38], [41.6, 35.0], [41.9, 36.15], [42.3, 36.5], [42.7, 36.9]];
// after Jovian's peace of 363, Nisibis on the Persian side, Dara on the Roman
const JOVIAN: Pt[] = [[40.75, 34.68], [40.85, 35.6], [40.9, 36.4], [41.0, 36.9], [41.1, 37.2], [41.3, 37.5], [42.2, 37.6], [43.4, 37.35], [44.3, 37.1]];
// the Lakhmids' desert edge, along the west bank of the lower Euphrates
const LAKHMID_E: Pt[] = [[42.75, 33.8], [43.3, 33.25], [43.9, 32.75], [44.35, 32.15], [44.55, 31.85], [45.2, 31.35], [46.2, 30.95], [46.9, 30.55], [47.6, 30.35], [48.0, 30.0]];
const R_LAKHMID = ring(LAKHMID_E, [[47.0, 29.3], [45.5, 29.0], [43.5, 29.8], [42.0, 31.0], [41.5, 32.2], [42.2, 33.3]]);
// the Iranian plateau's north rim, from Atropatene's corner by the Alborz to the Caspian, used by Parthians and Sasanians
const IRAN_N: Pt[] = ring([[45.3, 36.3], [45.5, 36.35]], rev(ATRO_S).slice(2), ALBORZ.slice(1, 3), [[50.5, 36.95], [50.5, 37.2], [51.5, 37.2], [53.5, 37.0]]);

// ---------------------------------------------------------------- the Hellenistic Levant and Asia Minor

// the Eleutherus, then the Homs gap and the desert: Coele-Syria's northern edge
const PTOL_SEL: Pt[] = [[35.7, 34.7], [35.98, 34.63], [36.4, 34.62], [36.75, 34.35], [37.2, 33.9], [37.6, 33.6]];
// Coele-Syria's southern edge against the Nabataeans, and its desert edge
const NAB_N: Pt[] = [[34.35, 30.5], [34.75, 30.92], [35.15, 30.88], [35.42, 31.03], [35.95, 30.95], [36.3, 31.0]];
const COELE_E: Pt[] = [[36.3, 31.0], [36.6, 31.6], [37.1, 32.3], [37.4, 33.0], [37.6, 33.6]];
// Cilicia's west and north, round to the Amanus
const CILICIA_N: Pt[] = [[33.6, 36.15], [33.4, 36.55], [33.6, 36.9], [34.4, 37.25], [35.2, 37.5], [36.0, 37.6], [36.6, 37.5]];
// Seleucid Asia Minor. The north edge leaves out Pergamon's corner and runs under Bithynia, Galatia and
// Cappadocia; the south edge is the line against Ptolemaic Lycia and Pamphylia
const SEL_ANAT_N: Pt[] = [[26.6, 38.75], [27.4, 38.85], [28.3, 39.15], [29.5, 39.9], [31.0, 39.4], [32.5, 38.9], [34.0, 38.6], [35.5, 38.0], [36.6, 37.5]];
const SEL_ANAT_S: Pt[] = [[27.35, 37.2], [27.8, 37.32], [28.6, 37.45], [29.2, 37.25], [30.3, 37.45], [31.5, 37.25], [32.6, 36.95], [33.4, 36.55], [33.6, 36.15]];
const R_PTOL_ANATOLIA = ring(SEL_ANAT_S, [[32.8, 35.9], [31.8, 36.4], [30.7, 36.6], [30.4, 36.2], [29.8, 36.05], [28.6, 36.25], [28.05, 36.6], [27.95, 36.45], [27.45, 36.4], [26.95, 36.6], [26.85, 36.95], [27.1, 37.15]]);
// the Seleucid north edge from the Amanus across the Euphrates to Media
const SEL_TAURUS: Pt[] = [[36.6, 37.5], [37.3, 37.9], [38.5, 38.0], [39.4, 38.0], [40.3, 37.9], [41.4, 37.75], [42.2, 37.33], [43.4, 37.35], [44.3, 37.1], [45.0, 36.95]];
// the same edge stepping round Commagene once it broke away
const SEL_TAURUS_C: Pt[] = ring([[36.6, 37.5], [36.75, 37.5], [36.95, 37.15], [37.4, 36.98]], EUPH_N.slice(0, 3).reverse(), [[38.6, 37.75], [38.75, 38.1]], SEL_TAURUS.slice(3));
const SEL_IRAN: Pt[] = ring(rev(ATRO_S).slice(1), ALBORZ.slice(1));
// Seleucid Syria's south-west, from Dura across the desert to the Eleutherus and up the coast to Cilicia
const SEL_SYRIA_W: Pt[] = ring(rev(EUPH_S2).slice(0, 5), [[39.0, 34.2], [37.6, 33.6]], rev(PTOL_SEL), LEVANT_SEA.slice(8), MED_N.slice(1, 4), CILICIA_N);
// with Coele-Syria: down the desert edge, along the Nabataean border, up the coast
const SEL_COELE_W: Pt[] = ring(rev(EUPH_S2).slice(0, 5), [[39.0, 34.2], [37.6, 33.6]], rev(COELE_E), rev(NAB_N), SINAI_LINE.slice(3), LEVANT_SEA.slice(1), MED_N.slice(1, 4), CILICIA_N);
// the same without Cilicia, which Pleistarchus and then Demetrius held from 301 to about 294
const SEL_SYRIA_W_NOCIL: Pt[] = ring(rev(EUPH_S2).slice(0, 5), [[39.0, 34.2], [37.6, 33.6]], rev(PTOL_SEL), LEVANT_SEA.slice(8), [[36.25, 36.95], [36.45, 37.2]]);
// the Ionian coast up to the Pergamene edge, keeping to the mainland: Chios, Samos and the other islands
// were never Seleucid
const SEL_AEGEAN: Pt[] = ring(MED_N.slice(1, 4), rev(SEL_ANAT_S), [[27.15, 37.3]], ASIA_W.slice(8, 18));
// Ephesus and its land, a Ptolemaic base from the Third Syrian War until 197. The north-west edge is
// europe-east's line for the Aeolis and northern Ionia that Attalus won back in 218, which leaves Colophon to him
const EPHESUS_IN: Pt[] = [[27.3, 37.8], [27.5, 37.88], [27.55, 38.0], [27.3, 38.15], [27.2, 38.02], [27.1, 37.97]];
const R_EPHESUS = ring([[27.15, 37.76]], EPHESUS_IN, [[26.95, 37.95]]);
const R_SAMOS = ring(ASIA_W.slice(9, 13), [[27.0, 37.9], [26.5, 37.85], [26.5, 37.55]]);
// Thera, a Ptolemaic naval base from the 270s until Ptolemy VIII pulled the garrisons out (europe-east's ring)
const R_THERA = ring([[25.58, 36.36], [25.55, 36.5], [25.2, 36.52], [25.2, 36.3], [25.5, 36.27]]);
// Miletus and its peninsula, Didyma included, up to the Maeander: Ptolemy II's from 279 until Antiochus II
// took it from the tyrant Timarchus. The landward edge is europe-east's line for the Milesian peninsula
const MILETUS_IN: Pt[] = [[27.35, 37.2], [27.45, 37.32], [27.45, 37.48], [27.55, 37.58], [27.35, 37.56], [27.11, 37.55]];
const R_MILETUS = ring([[27.15, 37.3]], MILETUS_IN, ASIA_W.slice(9, 10));
const SEL_AEGEAN_M: Pt[] = ring(MED_N.slice(1, 4), rev(SEL_ANAT_S), MILETUS_IN.slice(1), ASIA_W.slice(10, 18));
// Sophene and Armenia, which owed Antiochus III obedience from his siege of Arsamosata (about 212) and his
// generals Artaxias and Zariadris (from about 200) until Magnesia. europe-east's outlines
const R_SEL_SOPHENE_OUT = ring([[38.62, 37.65], [38.6, 38.3], [38.73, 39.0], [39.5, 39.05], [40.3, 39.0], [40.7, 38.65], [40.3, 38.2], [39.4, 38.0]]);
const R_SEL_ARMENIA_OUT = ring([
  [40.7, 38.65], [40.3, 39.0], [39.5, 39.05], [38.73, 39.0], [38.8, 39.4], [38.9, 40.0], [39.8, 40.9], [40.5, 40.75], [41.2, 41.05], [41.6, 41.45],
  [42.5, 41.2], [43.5, 41.15], [44.6, 41.1], [45.6, 40.9], [46.7, 40.6], [47.8, 40.2], [48.8, 39.7], [47.9, 39.4], [47.4, 39.2], [46.5, 38.9],
  [45.6, 38.95], [45.0, 39.25], [44.4, 39.4], [44.3, 38.3], [44.0, 38.0], [43.3, 38.15], [42.3, 38.25], [41.5, 38.4],
]);
const SEL_AEGEAN_E: Pt[] = ring(MED_N.slice(1, 4), rev(SEL_ANAT_S), [[27.15, 37.3]], ASIA_W.slice(8, 13), EPHESUS_IN, ASIA_W.slice(13, 18));
// the same while Attalus holds Aeolis, Smyrna, Teos and Colophon, 218 to 203: up europe-east's edge for them
// to the Pergamene line
const AEOLIS_218_E: Pt[] = [[27.3, 38.15], [27.35, 38.4], [27.35, 38.6], [27.4, 38.85]];
const SEL_AEGEAN_EA: Pt[] = ring(MED_N.slice(1, 4), rev(SEL_ANAT_S), [[27.15, 37.3]], ASIA_W.slice(8, 13), EPHESUS_IN.slice(0, 4), AEOLIS_218_E);
// Smyrna held out against Antiochus III from 197, so the coast goes round it: in through the gulf, round the
// city's land and back out on the water
const SMYRNA_SLIT: Pt[] = [
  [26.6, 38.62], [26.9, 38.45], [26.97, 38.425], [27.0, 38.418], [27.0, 38.37], [27.2, 38.33], [27.33, 38.43], [27.25, 38.5],
  [27.13, 38.46], [27.11, 38.443], [26.96, 38.44], [26.91, 38.465], [26.62, 38.64],
];
const SEL_AEGEAN_192: Pt[] = ring(MED_N.slice(1, 4), rev(SEL_ANAT_S), [[27.15, 37.3]], ASIA_W.slice(8, 18), SMYRNA_SLIT);
// Achaeus's kingdom, 220 to 213: Seleucid Asia Minor west of the Taurus and Cilicia, without Ptolemaic Ephesus
const R_ACHAEUS = ring(SEL_ANAT_N, rev(CILICIA_N).slice(1, 6), rev(SEL_ANAT_S).slice(2), [[27.15, 37.3]], ASIA_W.slice(8, 13), EPHESUS_IN, ASIA_W.slice(13, 18));
const R_ACHAEUS_A = ring(SEL_ANAT_N.slice(1), rev(CILICIA_N).slice(1, 6), rev(SEL_ANAT_S).slice(2), [[27.15, 37.3]], ASIA_W.slice(8, 13), EPHESUS_IN.slice(0, 4), AEOLIS_218_E.slice(1, 3));
const SEL_PERSIS_WRAP: Pt[] = ring(SOUTH_COAST.slice(4, 7), rev(PERSIS_N), [[50.3, 30.5], [50.0, 30.2], [49.8, 29.9], [49.4, 29.6], [48.75, 29.75]]);

const R_SEL_1 = ring(EUPH_N.slice(0, 1), SEL_TAURUS.slice(3), SEL_IRAN, SEL_FAR_E_ALL, SOUTH_COAST.slice(4), BAB_S.slice(1), rev(EUPH_S2), rev(EUPH_S1), rev(EUPH_N));
const R_SEL_2N = ring(SEL_TAURUS, SEL_IRAN, SEL_FAR_E_ALL, SOUTH_COAST.slice(4), BAB_S.slice(1), SEL_SYRIA_W_NOCIL);
const R_SEL_2 = ring(SEL_TAURUS, SEL_IRAN, SEL_FAR_E_ALL, SOUTH_COAST.slice(4), BAB_S.slice(1), SEL_SYRIA_W);
const R_SEL_3 = ring(SEL_ANAT_N, SEL_TAURUS.slice(1), SEL_IRAN, SEL_FAR_E_ALL, SOUTH_COAST.slice(4), BAB_S.slice(1), rev(EUPH_S2).slice(0, 5), [[39.0, 34.2], [37.6, 33.6]], rev(PTOL_SEL), LEVANT_SEA.slice(8), SEL_AEGEAN);
// 247 and 246: the Parni hold Astauene
const R_SEL_3_PARNI = ring(SEL_ANAT_N, SEL_TAURUS.slice(1), SEL_IRAN, SEL_FAR_E, SOUTH_COAST.slice(4), BAB_S.slice(1), rev(EUPH_S2).slice(0, 5), [[39.0, 34.2], [37.6, 33.6]], rev(PTOL_SEL), LEVANT_SEA.slice(8), SEL_AEGEAN);
const R_SEL_3M = ring(SEL_ANAT_N, SEL_TAURUS.slice(1), SEL_IRAN, SEL_FAR_E_ALL, SOUTH_COAST.slice(4), BAB_S.slice(1), rev(EUPH_S2).slice(0, 5), [[39.0, 34.2], [37.6, 33.6]], rev(PTOL_SEL), LEVANT_SEA.slice(8), SEL_AEGEAN_M);
const R_SEL_4 = ring(SEL_TAURUS, rev(ATRO_S).slice(1), ALBORZ.slice(1, 5), rev(PAR_S).slice(1), SEL_CARMANIA.slice(1), SOUTH_COAST.slice(4), BAB_S.slice(1), SEL_SYRIA_W);
const R_SEL_5 = ring(SEL_ANAT_N, SEL_TAURUS.slice(1), rev(ATRO_S).slice(1), ALBORZ.slice(1, 5), rev(PAR_S).slice(1), SEL_CARMANIA.slice(1), SOUTH_COAST.slice(4), BAB_S.slice(1), rev(EUPH_S2).slice(0, 5), [[39.0, 34.2], [37.6, 33.6]], rev(PTOL_SEL), LEVANT_SEA.slice(8), SEL_AEGEAN_E);
const R_SEL_5A = ring(SEL_ANAT_N.slice(1), SEL_TAURUS.slice(1), rev(ATRO_S).slice(1), ALBORZ.slice(1, 5), rev(PAR_S).slice(1), SEL_CARMANIA.slice(1), SOUTH_COAST.slice(4), BAB_S.slice(1), rev(EUPH_S2).slice(0, 5), [[39.0, 34.2], [37.6, 33.6]], rev(PTOL_SEL), LEVANT_SEA.slice(8), SEL_AEGEAN_EA);
const R_SEL_6 = ring(SEL_ANAT_N, SEL_TAURUS.slice(1), rev(ATRO_S).slice(1), ALBORZ.slice(1, 5), rev(PAR_S).slice(1), SEL_CARMANIA.slice(1), SEL_PERSIS_WRAP, BAB_S.slice(1), rev(EUPH_S2).slice(0, 5), [[39.0, 34.2], [37.6, 33.6]], rev(COELE_E), rev(NAB_N), SINAI_LINE.slice(3), LEVANT_SEA.slice(1), SEL_AEGEAN_192);
// Antiochus III's coastal gains of 197 without the places Rhodes protected (Caunus, Halicarnassus and Myndus)
// and without Kos
const R_PTOL_ANATOLIA_192 = ring(SEL_ANAT_S, [[32.8, 35.9], [31.8, 36.4], [30.7, 36.6], [30.4, 36.2], [29.8, 36.05], [28.6, 36.25], [28.85, 36.62], [28.78, 36.8], [28.72, 36.95], [28.55, 37.0], [28.4, 36.88], [28.38, 36.78], [28.35, 36.7], [28.05, 36.6], [27.95, 36.45], [27.45, 36.4], [27.42, 36.93], [27.5, 37.02], [27.53, 37.15], [27.45, 37.22]]);
// Antiochus III in Europe, 196 to 190: the Chersonese with Lysimachia, and the coast from Aenus to Maroneia
// (europe-east's Thracian and Chersonese edges)
const TC_IN_E: Pt[] = [[25.5, 41.0], [25.9, 40.95], [26.1, 40.85], [26.35, 40.62]];
const CHERS_NECK: Pt[] = [[26.6, 40.62], [26.78, 40.55], [26.92, 40.5]];
const R_SEL_THRACE = ring([[25.35, 40.75], [25.35, 41.01]], TC_IN_E, CHERS_NECK, rev(STRAITS.slice(0, 5)), [[26.12, 40.12], [26.15, 40.3], [26.3, 40.5], [25.85, 40.62]]);
// Drangiana and Arachosia, which acknowledged Antiochus III when he marched home through them in 206. The north
// edge is central-asia's line for Aria, which stays Greco-Bactrian
const R_SEL_UPPER_OUT = ring(SEL_CARMANIA.slice(1, 5), [[60.5, 29.3], [62.5, 29.3], [64.0, 29.4], [66.0, 29.3], [67.6, 29.5], [67.9, 30.6], [67.6, 32.0], [66.5, 32.9], [64.5, 33.0], [62.5, 33.5], [60.8, 32.0], [60.2, 33.5], [59.5, 33.6]]);
// Commagene stays a Seleucid province under its governor until 163
const R_SEL_7A = ring(SEL_TAURUS, rev(ATRO_S).slice(1), ALBORZ.slice(1, 5), rev(PAR_S).slice(1), SEL_CARMANIA.slice(1), SEL_PERSIS_WRAP, BAB_S.slice(1), SEL_COELE_W);
const R_SEL_7 = ring(SEL_TAURUS_C, rev(ATRO_S).slice(1), ALBORZ.slice(1, 5), rev(PAR_S).slice(1), SEL_CARMANIA.slice(1), SEL_PERSIS_WRAP, BAB_S.slice(1), SEL_COELE_W);
const R_SEL_8 = ring(SEL_TAURUS_C.slice(0, -1), ZAG_1.slice(1), MEDIA_S.slice(1, 6), [[48.9, 32.0], [49.3, 31.3], [49.7, 30.75], [50.3, 30.5], [50.0, 30.2], [49.8, 29.9], [49.4, 29.6], [48.75, 29.75]], BAB_S.slice(1), SEL_COELE_W);
// the Susa plain between the Karkheh and the Karun, which Kamnaskires of Elymais held for a few years
const SUSA_PLAIN_S: Pt[] = [[47.4, 32.4], [47.8, 31.85], [48.4, 31.55], [49.07, 31.7]];
const R_SUSA_PLAIN = ring([[47.6, 32.95], [48.6, 32.85], [48.9, 32.0]], rev(SUSA_PLAIN_S));
const R_SEL_8E = ring(SEL_TAURUS_C.slice(0, -1), ZAG_1.slice(1), MEDIA_S.slice(1, 5), SUSA_PLAIN_S, [[49.3, 31.3], [49.7, 30.75], [50.3, 30.5], [50.0, 30.2], [49.8, 29.9], [49.4, 29.6], [48.75, 29.75]], BAB_S.slice(1), SEL_COELE_W);
// Judea under the Hasmoneans: Simon's state, then John Hyrcanus's, then Alexander Jannaeus's, then what Pompey left
const R_HAS_1 = ring([[34.6, 32.12], [34.77, 32.08], [34.95, 32.1], [35.25, 32.05], [35.5, 31.95], [35.56, 31.77], [35.5, 31.5], [35.47, 31.4], [35.2, 31.45], [35.05, 31.62], [34.9, 31.75], [34.75, 31.85], [34.6, 31.9]]);
const R_HAS_2 = ring([[34.6, 32.12], [34.77, 32.08], [34.98, 32.3], [35.1, 32.45], [35.4, 32.5], [35.55, 32.35], [35.53, 32.05], [35.56, 31.77], [35.5, 31.5], [35.44, 31.2], [35.42, 31.03], [35.15, 30.88], [34.75, 30.92], [34.5, 31.22], [34.72, 31.42], [34.85, 31.7], [34.75, 31.85], [34.6, 31.9]]);
const HAS_3_NE: Pt[] = [[35.6, 33.32], [35.75, 33.3], [35.95, 33.1], [36.05, 32.75], [36.1, 32.4]];
const HAS_3_E: Pt[] = [[36.1, 32.4], [35.85, 32.05], [35.85, 31.8], [35.9, 31.45], [35.75, 31.15], [35.42, 31.03]];
const R_HAS_3 = ring(ISR_PHO, HAS_3_NE, HAS_3_E, rev(NAB_N.slice(0, 4)), SINAI_LINE.slice(3), LEVANT_SEA.slice(1, 4));
const R_HAS_4_GALILEE = ring([[35.15, 32.75], [35.25, 32.95], [35.45, 33.15], [35.6, 33.1], [35.63, 32.88], [35.6, 32.7], [35.45, 32.6], [35.2, 32.62]]);
const R_HAS_4_JUDEA = ring([[34.95, 32.05], [35.25, 32.05], [35.5, 32.0], [35.6, 32.35], [35.75, 32.3], [35.8, 31.75], [35.7, 31.5], [35.55, 31.45], [35.44, 31.2], [35.42, 31.03], [35.15, 30.88], [34.75, 30.92], [34.5, 31.22], [34.75, 31.6], [34.85, 31.85]]);

// the Nabataeans: Petra and the Negev, then with Damascus, then reaching into the Hejaz
const R_NAB_1 = ring([[34.95, 29.45], [34.6, 29.9]], NAB_N, [[36.6, 30.5], [36.8, 29.5], [36.0, 29.0], [35.1, 29.47]]);
const R_NAB_2 = ring([[34.95, 29.45], [34.6, 29.9]], NAB_N.slice(0, 4), rev(HAS_3_E).slice(1), rev(HAS_3_NE).slice(1, 4), [[35.9, 33.6], [36.2, 33.75], [36.6, 33.75], [37.0, 33.4], [37.1, 32.6], [36.9, 32.0], [36.6, 31.5], [36.5, 30.8], [36.6, 30.5], [36.8, 29.5], [36.0, 29.0], [35.1, 29.47]]);
const R_NAB_3 = ring(
  [[34.95, 29.45], [34.6, 29.9]],
  NAB_N.slice(0, 4),
  // down the Wadi Sirhan to Dumat al-Jandal, which a dedication of Malichus II's reign shows was Nabataean,
  // on the edge arabia-horn's tribes share
  // (its west edge runs under Judaea and the Decapolis, which the corpus draws over it: a strip of
  // Moab lay between the two with no holder)
  [[35.45, 31.2], [35.55, 31.5], [35.65, 31.85], [36.0, 31.75], [36.0, 32.3], [36.1, 32.8], [36.8, 33.0], [37.2, 32.6], [37.5, 31.5], [38.3, 31.0], [39.3, 30.5], [40.1, 30.0], [40.0, 29.4], [38.8, 28.0], [38.5, 27.0], [38.2, 26.4], [37.4, 26.0], [36.6, 26.0], [36.3, 25.9], [35.2, 27.4], [34.39, 27.98], [34.65, 28.6]],
);
// the Nabataeans before their kings: Petra, Edom, the Negev and the Hisma, between Coele-Syria and Thamud
// (arabia-horn's line along 28.5°N)
const R_NABATAEANS = ring([[34.95, 29.45], [34.6, 29.9]], NAB_N, [[37.2, 30.8], [38.3, 30.1], [38.2, 28.2], [37.6, 28.55], [36.2, 28.7], [34.75, 28.45]]);

// ---------------------------------------------------------------- Ptolemaic Egypt

const PT_LIBYA_N: Pt[] = [[28.8, 31.4], [27.5, 31.6], [25.5, 31.9], [24.0, 32.5], [22.5, 33.2], [20.5, 33.0], [19.7, 32.0], [19.3, 31.0], [19.3, 30.5]];
// the Cyrenaican plateau and the coast of Marmarica; the desert behind them was Libyan country
const PT_LIBYA_S: Pt[] = [[19.3, 30.5], [19.6, 30.2], [20.3, 30.6], [21.0, 31.3], [22.5, 31.65], [23.6, 31.65], [25.15, 31.3], [26.5, 31.0], [27.3, 30.95], [28.3, 30.65], [28.8, 30.6], [28.3, 28.6], [27.6, 27.2], [28.2, 25.8], [28.6, 24.7]];
// Marmarica without Cyrenaica, the frontier at the Catabathmus
const PT_MARMARICA: Pt[] = [[28.8, 31.4], [27.5, 31.6], [25.4, 31.75], [25.15, 31.3], [26.5, 31.0], [27.3, 30.95], [28.3, 30.65], [28.8, 30.6], [28.3, 28.6], [27.6, 27.2], [28.2, 25.8], [28.6, 24.7]];
// the Thebaid, held by native pharaohs from 205 to 186
const R_THEBAID = ring([[31.2, 24.0], [31.0, 25.4], [31.0, 26.2], [31.4, 26.7], [32.5, 26.7], [33.5, 26.2], [33.5, 24.0]]);
const EGY_S_REVOLT: Pt[] = ring([[28.6, 24.7], [30.0, 24.0]], R_THEBAID, [[33.5, 24.0], [35.3, 24.0], [36.0, 24.4]]);
const PT_COELE: Pt[] = ring([[34.6, 29.9]], NAB_N, COELE_E.slice(1), rev(PTOL_SEL).slice(1), [[35.3, 33.95], [35.0, 33.3], [34.85, 32.86], [34.55, 32.12], [34.3, 31.85], [34.1, 31.45], [34.0, 31.5]]);
// from Ptolemy II's Nubian campaign (c. 275) the frontier is Hiera Sykaminos, with Berenice on the Red Sea;
// this follows africa's Kush and Blemmyes edges at 23.1°N and 23.5°N
const EGY_S_PTOL: Pt[] = [[28.6, 24.7], [30.0, 24.0], [31.5, 23.5], [32.2, 23.1], [33.1, 23.1], [33.35, 23.5], [36.3, 23.5], [36.0, 24.4]];
const R_PTOL_1 = ring(PT_LIBYA_N, PT_LIBYA_S, EGY_S, rev(AQABA_RED), SINAI_LINE.slice(1), MED_SINAI);
const R_PTOL_1S = ring(PT_LIBYA_N, PT_LIBYA_S, EGY_S_PTOL, rev(AQABA_RED), SINAI_LINE.slice(1), MED_SINAI);
// Tyre and Sidon with their land, south to north. Demetrius kept them after Ipsus, and they were free cities
// again from 126 (Tyre) and 111 (Sidon)
const TYRE_SIDON_IN: Pt[] = [[34.95, 33.1], [35.12, 33.08], [35.3, 33.2], [35.4, 33.4], [35.5, 33.6], [35.48, 33.72], [35.3, 33.75]];
const PT_COELE_301: Pt[] = ring([[34.6, 29.9]], NAB_N, COELE_E.slice(1), rev(PTOL_SEL).slice(1), [[35.3, 33.95]], rev(TYRE_SIDON_IN), [[34.85, 32.86], [34.55, 32.12], [34.3, 31.85], [34.1, 31.45], [34.0, 31.5]]);
const R_PTOL_2 = ring(PT_LIBYA_N, PT_LIBYA_S, EGY_S, rev(AQABA_RED), PT_COELE_301, MED_SINAI.slice(1));
const R_PTOL_2S = ring(PT_LIBYA_N, PT_LIBYA_S, EGY_S_PTOL, rev(AQABA_RED), PT_COELE, MED_SINAI.slice(1));
// while Magas held Cyrene, 275 to 246: Egypt with Marmarica only, to the Catabathmus
const R_PTOL_2M = ring(PT_MARMARICA, EGY_S_PTOL, rev(AQABA_RED), PT_COELE, MED_SINAI.slice(1));
// Cyrenaica from the Catabathmus west, the Ptolemaic province Magas made his kingdom
const R_CYRENE_KINGDOM = ring([[25.4, 31.75]], rev(PT_LIBYA_S.slice(0, 7)), rev(PT_LIBYA_N).slice(1, 7));
const R_PTOL_4 = ring(PT_LIBYA_N, PT_LIBYA_S, EGY_S_REVOLT, rev(AQABA_RED), PT_COELE, MED_SINAI.slice(1));
const R_PTOL_5 = ring(PT_LIBYA_N, PT_LIBYA_S, EGY_S_REVOLT, rev(AQABA_RED), SINAI_LINE.slice(1), MED_SINAI);
const R_PTOL_7 = ring(PT_MARMARICA, EGY_S_PTOL, rev(AQABA_RED), SINAI_LINE.slice(1), MED_SINAI);

// ---------------------------------------------------------------- the last Seleucids

const R_SEL_9 = ring(
  [[36.6, 37.5], [36.75, 37.5], [36.95, 37.15], [37.4, 36.98]],
  EUPH_N.slice(2, 5),
  OSROENE_E.slice(1, 4),
  KHABUR.slice(1),
  [[40.75, 34.68], [39.0, 34.2], [37.6, 33.6]],
  rev(COELE_E).slice(1),
  rev(NAB_N).slice(1),
  SINAI_LINE.slice(3),
  LEVANT_SEA.slice(1, 3),
  rev(R_HAS_1),
  LEVANT_SEA.slice(4),
  MED_N.slice(1, 4),
  CILICIA_N,
);
const R_SEL_10 = ring(
  [[36.6, 37.5], [36.75, 37.5], [36.95, 37.15], [37.4, 36.98]],
  EUPH_N.slice(2),
  [[38.4, 35.3], [38.0, 34.4], [37.6, 33.6]],
  rev(COELE_E).slice(1, 3),
  [[36.6, 32.3]],
  rev(HAS_3_NE),
  rev(ISR_PHO).slice(1),
  TYRE_SIDON_IN,
  LEVANT_SEA.slice(6),
  MED_N.slice(1, 4),
  CILICIA_N,
);
const R_SEL_11 = ring([[35.6, 35.55], [35.8, 36.0], [35.9, 36.6], [35.9, 36.75], [36.25, 36.95], [36.45, 37.2], [36.75, 37.5], [36.95, 37.15], [37.4, 36.98]], EUPH_N.slice(2), [[37.6, 35.5], [37.0, 35.3], [36.5, 35.2], [35.98, 35.25], [35.75, 35.28]]);

// ---------------------------------------------------------------- Parthia

const R_PAR_3 = ring(PAR_N, PAR_E, PAR_S.slice(1, 3), rev(MEDIA_S).slice(1), rev(ZAG_1).slice(1, 4), IRAN_N.slice(1));
const R_PAR_4 = ring(PAR_N, PAR_E, PAR_S.slice(1, 3), [[54.5, 32.5]], WRAP_SOUTH.slice(4), rev(EUPH_S2).slice(1, 5), rev(KHABUR), [[41.4, 37.75], [42.2, 37.33], [43.4, 37.35], [44.3, 37.1], [44.9, 36.75]], IRAN_N);
const PAR_SOUTH: Pt[] = ring(PAR_N, PAR_FAR_E, SOUTH_COAST.slice(4, 7), WRAP_SOUTH);
// the left bank opposite Syria, up to Osroene: the river was the border
const EUPH_LEFT: Pt[] = [[38.12, 36.05], [38.2, 36.45], [38.08, 36.65]];
const R_PAR_5 = ring(PAR_SOUTH, rev(EUPH_S2).slice(1), [[38.6, 35.82]], EUPH_LEFT, OSROENE_E.slice(1), [[40.3, 37.9], [41.4, 37.75], [42.2, 37.33], [43.4, 37.35], [44.3, 37.1], [44.9, 36.75]], IRAN_N);
const R_PAR_6 = ring(PAR_SOUTH, rev(EUPH_S2).slice(1), [[38.6, 35.82], [38.9, 36.55], [39.5, 36.6], [40.75, 36.5], [41.9, 36.15]], TIGRIS_N.slice(1), LOWER_ZAB.slice(1), IRAN_N);
const R_PAR_7 = ring(PAR_SOUTH, rev(ARABA).slice(1), [[40.2, 35.22], [39.6, 35.68], [38.6, 35.82]], EUPH_LEFT, OSROENE_E.slice(1), [[40.3, 37.9], [41.4, 37.75], [42.2, 37.33]], TIGRIS_N.slice(1), LOWER_ZAB.slice(1), IRAN_N);
const R_PAR_8 = ring(PAR_SOUTH, rev(ARABA).slice(1), rev(KHABUR).slice(1), [[41.4, 37.75], [42.2, 37.33]], TIGRIS_N.slice(1), LOWER_ZAB.slice(1), IRAN_N);
const R_PAR_9 = ring(PAR_SOUTH, rev(ARABA).slice(1, 5), [[42.7, 36.6]], TIGRIS_N.slice(1), LOWER_ZAB.slice(1), IRAN_N);
const R_PAR_10 = ring(
  PAR_N,
  PAR_FAR_E.slice(0, 9),
  [[57.5, 32.0], [55.0, 31.5], [53.2, 32.6], [52.4, 33.2], [51.2, 33.3], [50.5, 32.4], [49.6, 33.05], [48.6, 32.85], [47.6, 32.95], [46.9, 32.5], [46.3, 31.4], [46.0, 31.05]],
  BAB_S.slice(5),
  rev(ARABA).slice(1, 5),
  [[42.7, 36.6]],
  TIGRIS_N.slice(1),
  LOWER_ZAB.slice(1),
  IRAN_N,
);
// Sakastan and Arachosia, under Saka and Parthian lords who answered loosely to the king
const R_SAKA_OUT = ring([[62.0, 33.6], [63.5, 33.5], [65.5, 33.0], [67.0, 32.0], [67.5, 30.5], [66.5, 29.0], [64.0, 29.5], [62.0, 29.5], [60.5, 30.0], [59.3, 30.5], [60.0, 32.0], [61.0, 33.2]]);
// what is left of that once the Indo-Parthian kings hold Sistan and Arachosia from about 20 CE: the strip west
// of their Sistan (central-asia's line)
const R_SAKA_W = ring([[60.0, 32.0], [61.0, 33.2], [62.0, 33.6], [62.5, 33.5], [60.8, 32.0], [60.8, 30.0], [60.5, 30.0], [59.3, 30.5]]);

// ---------------------------------------------------------------- the Sasanians

// Merv, Herat, Sistan and Makran
const SAS_E: Pt[] = [[60.0, 37.6], [61.2, 38.3], [62.6, 38.4], [62.8, 37.4], [62.6, 36.0], [62.6, 34.6], [62.6, 33.0], [63.0, 31.5], [63.0, 30.0], [62.0, 29.0], [63.5, 27.5], [64.5, 26.5], [64.5, 25.3], [64.0, 24.6]];
const SAS_SOUTH: Pt[] = ring(PAR_N, SAS_E, SOUTH_COAST.slice(1), [[48.4, 29.7], [48.0, 30.0]], rev(LAKHMID_E).slice(1));
// round Atropatene's north to the Araxes and along the Caspian
const SAS_NORTH: Pt[] = ring([[43.4, 37.15], [44.3, 37.1]], ATRO_W.slice(1), ATRO_N.slice(1), [[48.6, 39.6], [49.25, 39.3], [49.6, 39.0]], CASPIAN_S.slice(1));
const R_SAS_2 = ring(SAS_SOUTH, rev(ARABA).slice(1, 5), [[42.7, 36.6], [42.7, 36.9]], SAS_NORTH);
const R_SAS_3 = ring(SAS_SOUTH, rev(EUPH_S2).slice(1, 4), SEVERAN.slice(1), SAS_NORTH);
const R_SAS_4 = ring(SAS_SOUTH, rev(EUPH_S2).slice(1, 5), JOVIAN.slice(1), SAS_NORTH.slice(2));
const R_KUSHAN_OUT = ring([[62.8, 37.4], [63.6, 37.9], [65.0, 37.6], [66.5, 37.4], [68.0, 38.2], [70.0, 38.4], [71.6, 37.5], [71.5, 36.6], [71.0, 35.8], [72.3, 35.3], [72.9, 34.9], [72.69, 34.09], [72.25, 33.9], [71.0, 33.4], [69.5, 33.8], [68.0, 34.3], [66.0, 34.5], [64.0, 35.0], [62.6, 36.0]]);
// Persian Armenia without Utik and Artsakh, which went to Albania at the partition (its edge is R_UTIK's)
const R_PERSARMENIA_OUT = ring([[41.6, 40.6], [43.5, 41.15], [45.6, 40.9], [45.95, 40.8], [45.8, 40.4], [46.2, 39.9], [46.7, 39.4], [47.4, 39.2], [46.5, 38.9], [45.6, 38.95], [45.0, 39.25], [44.4, 39.4], [44.3, 38.3], [44.6, 37.6], [44.3, 37.4], [43.5, 37.85], [42.5, 38.1], [41.4, 38.35], [41.2, 39.4], [41.4, 40.0]]);
const R_YEMEN_OUT = ring([[42.3, 16.8], [42.6, 15.0], [43.2, 13.3], [44.5, 12.6], [46.5, 13.3], [48.5, 14.1], [49.0, 15.5], [47.0, 17.0], [44.5, 17.5], [43.0, 17.4]]);
// Sakastan's eastern march, Arachosia and Turan out to the Bolan and the Kirthar, under the Sakanshah and
// vassal kings until the Huns took Zabul. Its north edge is central-asia's Arachosia, meeting their Kabul
const R_SAS_TURAN_OUT = ring(
  SAS_E.slice(6, 13),
  [[64.6, 24.9], [65.5, 24.9], [66.5, 24.9], [66.9, 24.75], [67.2, 25.4], [67.4, 26.5], [67.6, 27.5], [67.75, 28.5]],
  [[68.0, 29.3], [69.5, 30.5], [70.8, 31.8], [69.8, 33.2], [68.4, 33.5], [67.6, 34.2], [66.5, 33.8], [64.5, 33.0]],
);
// Hajar and Bahrain: Thaj, the Hasa oasis and Tylos, with the coast from Jubail to the foot of Qatar
const R_HAJAR_OUT = ring([[48.0, 27.6], [49.6, 27.6], [50.3, 26.9], [50.9, 26.4], [50.72, 25.5], [50.78, 24.9], [50.75, 24.6], [49.3, 24.5], [48.3, 25.3], [47.8, 26.3]]);
// Mazun: the coast of Oman from Ras al-Khaimah round Musandam and down the Batinah to Ras al-Hadd,
// up to arabia-horn's line for the tribes of the mountains
const R_MAZUN_OUT = ring(
  [[55.8, 25.75], [56.0, 25.0], [56.2, 24.6], [56.6, 24.0], [57.4, 23.4], [58.3, 23.1], [59.0, 22.6], [59.2, 22.0], [58.8, 21.4]],
  [[59.8, 21.2], [60.2, 22.6], [59.0, 23.9], [57.0, 24.6], [56.5, 25.3], [56.5, 26.6], [55.9, 26.2]],
);
// Caucasian Albania with Utik, Derbent to the Kura and Artsakh (europe-east's outlines), for the years Persia
// ruled it through governors or held it as a dependency
const R_ALBANIA = ring([[45.6, 42.4], [45.9, 41.9], [46.2, 41.45], [46.1, 41.0], [45.95, 40.8], [46.7, 40.6], [47.8, 40.2], [48.8, 39.7], [49.25, 39.3], [49.6, 39.0], [49.7, 39.5], [49.75, 40.0], [50.55, 40.2], [50.6, 40.6], [49.8, 40.8], [49.2, 41.35], [48.75, 41.85], [48.6, 42.25], [48.35, 42.2], [47.9, 41.75], [47.86, 41.22], [46.5, 41.95]]);
const R_UTIK = ring([[45.95, 40.8], [46.7, 40.6], [47.8, 40.2], [48.8, 39.7], [47.9, 39.4], [47.4, 39.2], [46.7, 39.4], [46.2, 39.9], [45.8, 40.4]]);

// ---------------------------------------------------------------- Zenobia

const R_PALMYRENE = ring(
  [[32.6, 40.2], [34.0, 40.4], [36.0, 40.0], [38.0, 39.5], [39.5, 38.8], [40.5, 38.3], [41.3, 37.9], [42.2, 37.33], [42.7, 36.9]],
  rev(SEVERAN).slice(1),
  [[40.0, 33.0], [38.5, 31.5], [37.5, 29.8], [36.0, 29.0], [35.1, 29.47]],
  AQABA_RED,
  rev(EGY_S).slice(1),
  rev(EGY_W).slice(1),
  [[31.0, 31.85], [32.8, 31.6]],
  LEVANT_SEA,
  MED_N.slice(1, 4),
  [[33.6, 36.15], [33.4, 36.55], [32.6, 37.5], [32.3, 39.0]],
);
const R_PALMYRA = ring([[37.3, 35.2], [38.9, 35.1], [39.3, 34.3], [38.6, 33.7], [37.4, 34.0]]);

export const polities: WorldPolity[] = [
  {
    id: 'neo-assyrian',
    name: 'the Neo-Assyrian Empire',
    aka: 'Assyria',
    family: 'near-eastern',
    kind: 'empire',
    rank: 1,
    knownFrom: -1000,
    summary:
      "From its heartland on the Tigris around Assur and Nineveh, Assyria spent the late tenth and ninth centuries winning back the lands it had lost, and from 745 BCE its kings built an empire that by the 670s reached from western Iran to Egypt. Much of what we know comes from the kings' own inscriptions, which show Assyria as its rulers wanted it seen, though letters from the archives at Nineveh let us glimpse how it really worked. Its end came fast, with Nineveh sacked in 612 BCE and the last king's refuge at Harran lost two years later.",
    sources: [
      'Grayson, Assyrian Rulers of the Early First Millennium BC (RIMA 2 and 3)',
      'Tadmor and Yamada, The Royal Inscriptions of Tiglath-pileser III and Shalmaneser V',
      'Fall of Nineveh Chronicle (ABC 3)',
      'Parpola and Porter, The Helsinki Atlas of the Near East in the Neo-Assyrian Period',
      'Frahm (ed.), A Companion to Assyria',
    ],
    phases: [
      { from: -1000, to: -912, rings: [R_ASSYRIA_CORE], name: 'Assyria', note: 'Assyria holds little beyond its old heartland around Assur, Nineveh and Arbela.' },
      { from: -911, to: -857, rings: [R_ASSYRIA_1], note: 'Adad-nirari II and his heirs win back the Khabur valley and the middle Euphrates.' },
      { from: -856, to: -746, rings: [R_ASSYRIA_2], note: 'Shalmaneser III takes Bit-Adini and makes the Euphrates the western frontier.' },
      {
        from: -745,
        to: -741,
        rings: [R_ASSYRIA_2B],
        outer: [R_BABYLONIA],
        note: 'Tiglath-Pileser III makes provinces of the Zagros valleys and lays siege to Arpad.',
      },
      {
        from: -740,
        to: -733,
        rings: [R_ASSYRIA_3],
        outer: [R_BABYLONIA, R_PHOENICIA, R_ISRAEL, R_ARAM, OUT_SOUTH_LEVANT],
        note: 'Arpad falls in 740 BCE and the Amuq in 738, and the kings to the south pay tribute.',
      },
      {
        from: -732,
        to: -721,
        rings: [R_ASSYRIA_4],
        outer: [R_BABYLONIA, R_PHOENICIA, R_ISRAEL_REM, OUT_SOUTH_LEVANT],
        note: 'Damascus falls in 732 BCE, and Galilee and Gilead are taken from Israel.',
      },
      {
        from: -720,
        to: -709,
        rings: [R_ASSYRIA_5],
        outer: [R_BABYLONIA, R_PHOENICIA, OUT_SOUTH_LEVANT, R_CYPRUS],
        note: 'Sargon II annexes Samaria, Hamath and Carchemish, and Que in Cilicia is now an Assyrian province.',
      },
      {
        from: -708,
        to: -672,
        rings: [R_ASSYRIA_6],
        outer: [R_PHOENICIA, OUT_SOUTH_LEVANT, R_CYPRUS],
        note: 'Babylonia is ruled by Assyrian kings and princes, and the last hill kingdoms of the north are provinces.',
      },
      {
        from: -671,
        to: -656,
        rings: [R_ASSYRIA_7],
        outer: [R_PHOENICIA, OUT_SOUTH_LEVANT, R_CYPRUS, R_EGYPT],
        note: "Esarhaddon takes Memphis in 671 BCE, and for about fifteen years Egypt's rulers answer to Assyria.",
      },
      {
        from: -655,
        to: -627,
        rings: [R_ASSYRIA_7],
        outer: [R_PHOENICIA, OUT_SOUTH_LEVANT, R_CYPRUS],
        note: 'Egypt slips away under Psamtik I, and Ashurbanipal sacks Susa around 646 BCE.',
      },
      {
        from: -626,
        to: -613,
        rings: [R_ASSYRIA_9],
        outer: [OUT_NORTH_SYRIA],
        note: 'Nabopolassar takes Babylon in 626 BCE, and Assyria loses the south. West of the Euphrates its rule has lapsed, except perhaps in north Syria.',
      },
      { from: -612, to: -610, rings: [R_HARRAN], note: 'After Nineveh falls in 612 BCE, the last king holds out at Harran until 610.' },
    ],
  },
  {
    id: 'babylonia',
    name: 'Babylonia',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -1000,
    summary:
      "Babylon kept its prestige through these centuries even when it had little power. Native dynasties, Chaldean chiefs from the southern marshes and Assyrian kings all took turns on its throne, and the Chaldean Merodach-baladan held it against Assyria for more than a decade.",
    sources: ['Brinkman, A Political History of Post-Kassite Babylonia', 'Brinkman, Prelude to Empire', 'Babylonian Chronicle (ABC 1)'],
    phases: [
      { from: -1000, to: -730, rings: [R_BABYLONIA], note: 'A weak kingdom, pressed by Aramean and Chaldean tribes.' },
      { from: -721, to: -711, rings: [R_BABYLONIA], note: 'Merodach-baladan, a Chaldean chief, takes the throne with help from Elam.' },
    ],
  },
  {
    id: 'urartu',
    name: 'Urartu',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -681,
    summary:
      "A kingdom of fortress-builders around Lake Van, who called their own land Biainili and wrote in a borrowed cuneiform. For two centuries it was Assyria's most dangerous rival in the north, and Sargon II's sack of its holy city of Musasir in 714 BCE is one of the best-told campaigns we have. How and when Urartu ended is still argued over, and around 590 BCE is the usual estimate.",
    sources: ['Zimansky, Ecology and Empire: The Structure of the Urartian State', 'Salvini, Geschichte und Kultur der Urartäer', "Sargon II, Letter to Ashur (the Eighth Campaign)", '2 Kings 19.37'],
    phases: [
      { from: -860, to: -786, rings: [R_URARTU_1], note: 'Arame and Sarduri I build a kingdom around Lake Van.' },
      { from: -785, to: -735, rings: [R_URARTU_2], note: 'Argishti I and Sarduri II push north into the Ararat plain and west toward the Euphrates.' },
      { from: -734, to: -590, rings: [R_URARTU_3], note: 'Beaten by Tiglath-Pileser III and Sargon II, the kingdom falls back on its heartland.' },
    ],
  },
  {
    id: 'nairi',
    name: 'the Nairi lands',
    family: 'near-eastern',
    kind: 'confederation',
    rank: 3,
    summary:
      "Nairi was the Assyrians' name for the highlands around Lake Van and the upper Tigris, where dozens of small chiefdoms shared the valleys. Tiglath-Pileser I boasts of beating twenty-three kings of the Nairi lands around 1100 BCE, and his successors went on raiding them until, in the ninth century, Urartu grew up in the same country.",
    sources: ['Grayson, Assyrian Rulers of the Early First Millennium BC (RIMA 2)', 'Salvini, Geschichte und Kultur der Urartäer', 'Zimansky, Ecology and Empire: The Structure of the Urartian State'],
    phases: [{ from: -1000, to: -861, rings: [R_NAIRI] }],
  },
  {
    id: 'mannaea',
    name: 'Mannaea',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 3,
    summary:
      'The Mannaeans farmed the valleys south of Lake Urmia and spent their history squeezed between Assyria, Urartu and the Medes, usually paying one of them. The last we hear of them is in 616 BCE, fighting on the Assyrian side, and soon afterward the Medes absorbed them.',
    sources: ['Sargon II, Letter to Ashur (the Eighth Campaign)', 'Fall of Nineveh Chronicle (ABC 3)'],
    phases: [{ from: -830, to: -613, rings: [R_MANNAEA] }],
  },
  {
    id: 'medes',
    name: 'the Medes',
    aka: 'Media',
    family: 'iranian',
    kind: 'confederation',
    rank: 2,
    knownFrom: -720,
    summary:
      "Assyrian scribes first meet the Medes in 835 BCE, as a crowd of small chiefdoms in the central Zagros. By the 610s Cyaxares had made them a power, and together with Babylon they brought Assyria down. Herodotus describes a great Median empire reaching the Halys, but archaeologists have found surprisingly little of it, so the globe draws the Medes softly.",
    sources: ['Herodotus 1.95–130', '2 Kings 17.6', 'Fall of Nineveh Chronicle (ABC 3)', 'Lanfranchi, Roaf and Rollinger (eds.), Continuity of Empire (?): Assyria, Media, Persia'],
    phases: [
      { from: -835, to: -672, rings: [R_MEDES_0], note: 'Median chiefdoms east of the Assyrian frontier, some of them paying tribute.' },
      { from: -671, to: -613, rings: [R_MEDES_1], note: 'The Medes rise against Assyria in the 670s and take over its Zagros provinces.' },
      { from: -612, to: -590, rings: [R_MEDES_2], note: 'With Babylon they destroy Assyria and keep its eastern heartland.' },
      {
        from: -589,
        to: -551,
        rings: [R_MEDES_2],
        outer: [OUT_MEDIAN_WEST, R_ANSHAN],
        note: 'Urartu falls, probably to the Medes, and after a war with Lydia ends in 585 BCE Median influence is said to reach the Halys.',
      },
    ],
  },
  {
    id: 'elam',
    name: 'Elam',
    aka: 'Cissia',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -700,
    summary:
      "One of the oldest states on Earth, ruled from Susa and the valleys behind it. For two centuries after 1000 BCE it hardly appears in our texts, then it comes back as Babylon's ally against Assyria, until Ashurbanipal sacked Susa around 646 BCE. Smaller Elamite kingdoms lived on around Susa until the Persians absorbed them.",
    sources: ['Potts, The Archaeology of Elam', 'Waters, A Survey of Neo-Elamite History', 'Ashurbanipal, Prism A'],
    phases: [
      { from: -1000, to: -647, rings: [R_ELAM] },
      { from: -646, to: -540, rings: [R_ELAM_LATE], note: "After Ashurbanipal's sack, Elamite kings hold on in the lowlands around Susa." },
    ],
  },
  {
    id: 'anshan',
    name: 'Anshan',
    family: 'iranian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -550,
    summary:
      'The small Persian kingdom in Fars that Cyrus the Great inherited. On the Cyrus Cylinder he calls his father, grandfather and great-grandfather kings of Anshan, an old Elamite name for the region, and it was probably a Median dependency until Cyrus turned the tables in 550 BCE.',
    sources: ['Cyrus Cylinder', 'Waters, Ancient Persia: A Concise History of the Achaemenid Empire', 'Potts, The Archaeology of Elam'],
    phases: [{ from: -646, to: -551, rings: [R_ANSHAN], note: "Persian kings rule the highlands of Fars after Elam's collapse." }],
  },
  {
    id: 'neo-babylonian',
    name: 'the Neo-Babylonian Empire',
    family: 'near-eastern',
    kind: 'empire',
    rank: 1,
    knownFrom: -626,
    summary:
      'Nabopolassar drove the Assyrians out of Babylon in 626 BCE, and his son Nebuchadnezzar II inherited most of their empire. This is the Babylon of the Ishtar Gate and of the exile of Judah. Its last king, Nabonidus, spent ten years at the Arabian oasis of Tayma, and Cyrus took the city without a fight in October 539 BCE.',
    sources: ['Babylonian Chronicles (ABC 2–7)', 'Beaulieu, The Reign of Nabonidus', 'Beaulieu, A History of Babylon, 2200 BC–AD 75', '2 Kings 24–25'],
    phases: [
      { from: -626, to: -613, rings: [R_BABYLONIA], name: 'the kingdom of Babylon', note: 'Nabopolassar takes Babylon and fights the Assyrians for the south.' },
      { from: -612, to: -610, rings: [R_BABYLON_2], note: 'After Nineveh falls, Babylon takes the old Assyrian lands west of the Tigris.' },
      { from: -609, to: -605, rings: [R_BABYLON_2, R_HARRAN], note: 'Harran, taken in 610 BCE, holds out against the last Assyrian king and his Egyptian allies.' },
      {
        from: -604,
        to: -587,
        rings: [R_BABYLON_3J],
        outer: [R_PHOENICIA, OUT_SOUTH_LEVANT, R_JUDAH_JOSIAH],
        note: 'After beating Egypt at Carchemish in 605 BCE, Nebuchadnezzar takes Syria and the Levant.',
      },
      {
        from: -586,
        to: -553,
        rings: [R_BABYLON_3],
        outer: [R_PHOENICIA, OUT_SOUTH_LEVANT],
        note: 'Jerusalem falls in 587 BCE, and Judah is a Babylonian province.',
      },
      {
        from: -552,
        to: -540,
        rings: [R_BABYLON_3],
        outer: [R_PHOENICIA, OUT_SOUTH_LEVANT, OUT_TAYMA],
        note: 'Nabonidus moves to Tayma in Arabia for ten years, leaving his son Belshazzar in Babylon.',
      },
    ],
  },
  {
    id: 'aram-damascus',
    name: 'Aram-Damascus',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -950,
    summary:
      "An Aramean kingdom ruled from Damascus, the strongest power in southern Syria in the ninth century. Its king Hadadezer helped hold off Shalmaneser III at Qarqar in 853 BCE, and a generation later Hazael took much of Israel's land. Tiglath-Pileser III captured Damascus in 732 BCE and made it an Assyrian province.",
    sources: ['Kurkh Monolith of Shalmaneser III', 'Tel Dan Stele', 'Hafþórsson, A Passing Power', 'Lipiński, The Aramaeans'],
    phases: [{ from: -950, to: -733, rings: [R_ARAM] }],
  },
  {
    id: 'syro-hittite',
    name: 'the Aramean and Neo-Hittite kingdoms',
    family: 'near-eastern',
    kind: 'city-states',
    rank: 3,
    knownFrom: -1000,
    summary:
      'When the Hittite empire fell, northern Syria broke into small kingdoms. Some, like Carchemish and Hamath, kept Hittite traditions and wrote in hieroglyphic Luwian, while others were ruled by Aramean dynasties, and Assyria swallowed them one by one between 856 and 708 BCE.',
    sources: ['Bryce, The World of the Neo-Hittite Kingdoms', 'Hawkins, Corpus of Hieroglyphic Luwian Inscriptions', 'Lipiński, The Aramaeans'],
    phases: [
      {
        from: -1000,
        to: -912,
        rings: [ring(rev(PHO_IN.slice(2)), ARAM_N, SYR_STEPPE.slice(0, 1), SYR_STEPPE.slice(1), EUPH_S1.slice(2), EUPH_S2.slice(1, 5), [[42.2, 35.4], [42.6, 35.8], [42.6, 36.9]], rev(ASSYR_N.slice(0, 5)), SH_N.slice(1), SYR_COAST.slice(1))],
        // west of Assyria's label, between Carchemish and Hamath, so the two don't collide
        label: [38.3, 35.9],
        note: 'Aramean tribes hold the Jazira as far as the edge of the Assyrian heartland.',
      },
      {
        from: -911,
        to: -857,
        rings: [ring(rev(PHO_IN.slice(2)), ARAM_N, SYR_STEPPE, [[39.6, 35.68]], ASSYR_W1.slice(1), [[38.62, 37.65]], SH_N.slice(1), SYR_COAST.slice(1))],
        note: 'Assyria wins back the Khabur, and the Arameans keep the Balikh and the Euphrates bend.',
      },
      {
        from: -856,
        to: -741,
        rings: [ring(rev(PHO_IN.slice(2)), ARAM_N, SYR_STEPPE, [[38.12, 36.05]], rev(EUPH_N).slice(1), SH_N.slice(1), SYR_COAST.slice(1))],
        note: 'Shalmaneser III takes Bit-Adini, and the Euphrates becomes the frontier.',
      },
      { from: -740, to: -721, rings: [R_HAMATH, R_NORTH_STATES], note: 'Arpad and the Amuq become Assyrian provinces, cutting Hamath off from the northern states.' },
      { from: -720, to: -709, rings: [R_HILL_STATES], note: "Hamath falls in 720 BCE and Carchemish in 717, leaving Sam'al, Gurgum and Kummuh." },
    ],
  },
  {
    id: 'phoenician-cities',
    name: 'the Phoenician cities',
    aka: 'Phoenice',
    family: 'carthage',
    kind: 'city-states',
    rank: 2,
    knownFrom: -1000,
    summary:
      'Tyre, Sidon, Byblos and Arwad were separate city-states that shared a language, gods and an extraordinary reach by sea, from Cyprus to Carthage and Gades. Assyria, Babylon and Persia all took their tribute and used their fleets while leaving their kings in place. Alexander took them over in 332 BCE, after a siege of Tyre that lasted seven months.',
    sources: ['Arrian, Anabasis 2.15–24', 'Josephus, Against Apion 1.116–126', 'Elayi, The History of Phoenicia', 'Markoe, Phoenicians'],
    phases: [
      { from: -1000, to: -821, rings: [R_PHOENICIA] },
      {
        from: -820,
        to: -333,
        rings: [R_PHOENICIA, R_KITION],
        note: 'Tyre settles Kition on Cyprus, late in the ninth century by the archaeology, and it stays a Phoenician kingdom.',
      },
    ],
  },
  {
    id: 'philistines',
    name: 'the Philistines',
    family: 'near-eastern',
    kind: 'city-states',
    rank: 3,
    knownFrom: -1000,
    summary:
      "Descended in part from migrants out of the Aegean world who settled this coast around 1200 BCE, the Philistines lived in a league of cities: Gaza, Ashkelon, Ashdod, Ekron and, until the ninth century, Gath. Their name lives on in the word Palestine. Nebuchadnezzar destroyed Ashkelon in 604 BCE, and the Philistines fade from history after that.",
    sources: ['Yasur-Landau, The Philistines and Aegean Migration at the End of the Late Bronze Age', 'Babylonian Chronicle (ABC 5)', 'Herodotus 3.5'],
    phases: [{ from: -1000, to: -604, rings: [R_PHILISTIA] }],
  },
  {
    id: 'united-monarchy',
    name: 'the United Monarchy of Israel',
    family: 'near-eastern',
    kind: 'confederation',
    rank: 2,
    knownFrom: -1000,
    summary:
      "The Bible remembers a single kingdom under Saul, David and Solomon, ruled from Jerusalem, which split in two around 930 BCE. Archaeologists still argue over how large and how organized it really was, so the globe draws it softly and keeps to the lands of the two later kingdoms, leaving out the conquests the Bible credits to David.",
    sources: ['1 Samuel to 1 Kings 11', 'Finkelstein and Mazar, The Quest for the Historical Israel', 'Mazar, Archaeology of the Land of the Bible'],
    phases: [{ from: -1000, to: -931, rings: [R_UNITED] }],
  },
  {
    id: 'israel',
    name: 'the Kingdom of Israel',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -930,
    summary:
      'The larger and richer of the two Hebrew kingdoms, with its capital at Samaria from the reign of Omri on. Assyrian inscriptions call it the House of Omri, and its kings turn up on the Mesha Stele and the Tel Dan inscription. Tiglath-Pileser III took Galilee and Gilead in 732 BCE, and Samaria fell after a long siege in 722.',
    sources: ['1 Kings 12 to 2 Kings 17', 'Mesha Stele', 'Finkelstein, The Forgotten Kingdom'],
    phases: [
      { from: -930, to: -733, rings: [R_ISRAEL] },
      { from: -732, to: -721, rings: [R_ISRAEL_REM], note: 'Reduced to the hill country around Samaria.' },
    ],
  },
  {
    id: 'judah',
    name: 'the Kingdom of Judah',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -930,
    summary:
      "A small highland kingdom ruled from Jerusalem by the house of David for more than three centuries. It survived Sennacherib's invasion of 701 BCE, which both the Bible and Sennacherib's own annals describe. Nebuchadnezzar destroyed Jerusalem and its temple in 587 BCE (some scholars prefer 586) and took much of its people to Babylon.",
    sources: ['2 Kings 18–25', 'Grayson and Novotny, The Royal Inscriptions of Sennacherib (RINAP 3)', 'Lachish letters'],
    phases: [
      { from: -930, to: -626, rings: [R_JUDAH] },
      { from: -625, to: -587, rings: [R_JUDAH_JOSIAH], note: "With Assyria gone, Josiah's Judah reaches north to Bethel and holds Jericho." },
    ],
  },
  {
    id: 'ammon',
    name: 'Ammon',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -1000,
    summary:
      'A small kingdom on the edge of the desert, centered on Rabbath-Ammon, the modern Amman. Its kings paid tribute in turn to Israel, Assyria and Babylon, and Josephus says Nebuchadnezzar made war on it around 582 BCE, after which it seems to have become a Babylonian province.',
    sources: ['Josephus, Jewish Antiquities 10.181', 'MacDonald and Younker (eds.), Ancient Ammon'],
    phases: [{ from: -1000, to: -582, rings: [R_AMMON] }],
  },
  {
    id: 'moab',
    name: 'Moab',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -900,
    summary:
      'The high plateau east of the Dead Sea, best known through its king Mesha, whose stele boasts of throwing off Israelite rule in the ninth century BCE and names Omri, king of Israel. Babylon absorbed Moab around 582 BCE.',
    sources: ['Mesha Stele (the Moabite Stone)', '2 Kings 3', 'Bienkowski (ed.), Early Edom and Moab'],
    phases: [{ from: -900, to: -582, rings: [R_MOAB] }],
  },
  {
    id: 'edom',
    name: 'Edom',
    family: 'near-eastern',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -800,
    summary:
      'The Edomites lived in the rugged country south of the Dead Sea, with their capital at Bozrah. The copper mines of the Arabah had their busiest years in the tenth and ninth centuries, and later the caravan trade from Arabia made Edom prosperous. Nabonidus campaigned against Edom around 552 BCE, and afterward many Edomites settled in southern Judah, the region later called Idumaea.',
    sources: ['Bienkowski (ed.), Early Edom and Moab', 'Nabonidus Chronicle (ABC 7)'],
    phases: [{ from: -800, to: -552, rings: [R_EDOM] }],
  },
  {
    id: 'egypt',
    name: 'Egypt',
    aka: 'Aigyptos',
    family: 'nile',
    kind: 'kingdom',
    rank: 1,
    knownFrom: -1000,
    summary:
      'Pharaonic Egypt in its last independent centuries. It was often divided among Libyan dynasties, then ruled for a time by Kushite and Assyrian overlords, until the Saite kings of the 26th dynasty reunited it and welcomed Greek soldiers and traders, which is how so much about Egypt reached Greek ears. Persia conquered it in 525 BCE, and it was free again only from 404 to 343, when Nectanebo II, the last native pharaoh to rule the whole country, lost it.',
    sources: ['Herodotus 2.147–182', 'Kitchen, The Third Intermediate Period in Egypt', 'Diodorus 15.42–43 and 16.40–51', 'Ruzicka, Trouble in the West'],
    phases: [
      { from: -1000, to: -745, rings: [R_EGYPT], note: 'Tanis, Thebes and the Libyan chiefs of the Delta share power.' },
      { from: -744, to: -713, rings: [R_EGYPT_NORTH], note: 'Kushite kings hold Thebes, while Libyan dynasts at Sais, Tanis and other towns rule the north.' },
      { from: -664, to: -656, rings: [R_EGYPT_NORTH], note: 'Psamtik I of Sais rules the north as an Assyrian vassal, while Thebes still answers to Kush.' },
      { from: -655, to: -626, rings: [R_EGYPT], note: 'Psamtik I, once an Assyrian vassal, has reunited the country.' },
      {
        from: -625,
        to: -610,
        rings: [R_EGYPT],
        outer: [R_PHILISTIA, OUT_PSAMTIK],
        note: 'As Assyria pulls back, Psamtik I takes its place on the Philistine coast and in the old provinces of Samaria and Megiddo.',
      },
      { from: -609, to: -605, rings: [R_EGYPT], outer: [OUT_NECHO], note: 'Necho II kills Josiah at Megiddo and holds the Levant up to Carchemish.' },
      { from: -604, to: -526, rings: [R_EGYPT], note: 'Defeat at Carchemish in 605 BCE ends Egyptian rule in the Levant.' },
      { from: -404, to: -344, rings: [R_EGYPT], note: 'Amyrtaeus throws off Persian rule, and his dynasty and two more hold Egypt for sixty years.' },
    ],
  },
  {
    id: 'achaemenid',
    name: 'the Achaemenid Empire',
    aka: 'the Persians',
    family: 'iranian',
    kind: 'empire',
    rank: 1,
    knownFrom: -550,
    summary:
      'Cyrus the Great turned a small kingdom in Fars into the largest empire the world had yet seen, and Darius I organized it into provinces linked by royal roads. It reached from the Aegean and the Nile to the Indus and the Jaxartes, and it held together for two centuries largely by leaving local kings, priests and laws in place. Alexander took it apart between 334 and 330 BCE.',
    sources: ['Darius I, Bisitun inscription', 'Herodotus 3.89–97', 'Briant, From Cyrus to Alexander', 'Kuhrt, The Persian Empire: A Corpus of Sources from the Achaemenid Period', 'Arrian, Anabasis 1–3'],
    // the computed centre of the empire falls in Sistan, where the eastern satrapies make the shape
    // widest. the name sits over Persis and Media, the Persians' own country
    phases: [
      { from: -550, to: -547, rings: [R_ACH_1], outer: [OUT_MEDIAN_WEST], note: 'Cyrus defeats his Median overlord Astyages and takes Ecbatana.' },
      { from: -546, to: -540, label: [53.0, 32.0], rings: [R_ACH_2], outer: [R_CHORASMIA_OUT], note: 'Lydia falls, and Cyrus campaigns east as far as the Jaxartes.' },
      { from: -539, to: -526, label: [53.0, 32.0], rings: [R_ACH_3], outer: [R_CHORASMIA_OUT], note: 'Babylon opens its gates to Cyrus, and Syria and the Levant come with it.' },
      { from: -525, to: -513, label: [53.0, 32.0], rings: [R_ACH_4, R_CYPRUS_K], outer: [R_CHORASMIA_OUT, R_CYRENE_OUT], note: 'Cambyses conquers Egypt, and Cyprus and Cyrene submit.' },
      { from: -512, to: -480, label: [53.0, 32.0], rings: [R_ACH_5, R_CYPRUS_K], outer: [R_CHORASMIA_OUT, R_CYRENE_OUT, R_THRACE_OUT], note: 'Darius takes the Indus valley and crosses into Europe.' },
      {
        from: -479,
        to: -405,
        label: [53.0, 32.0],
        rings: [R_ACH_6, R_CYPRUS_K],
        outer: [R_CHORASMIA_OUT],
        note: "After Xerxes's defeat in Greece the European lands are lost, and the Greek cities of the Asian coast and the islands join Athens.",
      },
      {
        from: -404,
        to: -392,
        label: [53.0, 32.0],
        rings: [R_ACH_7, R_CYPRUS_K],
        note: "Egypt breaks free. The King claims the Greek cities of Asia back, but Sparta sends Thibron, Dercylidas and Agesilaus to fight for them, and they are firmly his only after the King's Peace of 386. The islands and the free cities of the Black Sea stay out of his hands.",
      },
      { from: -391, to: -381, label: [53.0, 32.0], rings: [R_ACH_7], outer: [R_CYPRUS_K], note: 'Evagoras of Salamis takes most of Cyprus and holds it against the King, with help from Athens and Egypt.' },
      {
        from: -380,
        to: -344,
        label: [53.0, 32.0],
        rings: [R_ACH_7, R_CYPRUS_K],
        note: "The peace of 380 BCE brings Cyprus back under Persian rule. From about 370 Sinope may answer to Persian dynasts: Datames attacked it, and its coins of those years carry his name.",
      },
      { from: -343, to: -335, label: [53.0, 32.0], rings: [R_ACH_8, R_CYPRUS_K], note: 'Artaxerxes III wins Egypt back.' },
      { from: -334, to: -333, label: [53.0, 32.0], rings: [R_ACH_9, R_CYPRUS_K], note: 'Alexander crosses into Asia and takes its western coast.' },
      { from: -332, to: -332, label: [53.0, 32.0], rings: [R_ACH_10], note: 'After Issus, Asia Minor, Syria, Phoenicia and Egypt go over to Alexander.' },
      { from: -331, to: -331, label: [53.0, 32.0], rings: [R_ACH_11], note: 'Defeat at Gaugamela costs Darius III Babylon and Susa.' },
      { from: -330, to: -330, rings: [R_ACH_12], note: 'Persepolis and Ecbatana fall, and Darius III is killed by his own officers.' },
    ],
  },
  {
    id: 'atropatene',
    name: 'Media Atropatene',
    aka: 'Atropatene',
    family: 'iranian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -321,
    summary:
      "Atropates, Darius III's governor of Media, kept its northern part for himself after Alexander died, and his descendants ruled it for centuries. The name survives, worn down by time, as Azerbaijan. It bowed in turn to the Seleucids, the Armenians and the Parthians, and the Sasanians absorbed it in the 220s CE.",
    sources: ['Strabo 11.13.1–2', 'Polybius 5.55', 'Chaumont, "Atropatene", Encyclopaedia Iranica'],
    phases: [{ from: -321, to: 225, rings: [R_ATROPATENE] }],
  },
  {
    id: 'seleucid',
    name: 'the Seleucid Empire',
    aka: 'the kings of Syria',
    family: 'hellenistic',
    kind: 'empire',
    rank: 1,
    knownFrom: -312,
    summary:
      "Seleucus I, one of Alexander's generals, won the largest share of the empire, from Asia Minor to Bactria, and his heirs ruled it from Antioch and Seleucia on the Tigris. Over two centuries it came apart piece by piece: Bactria and Parthia broke away in the 240s, Rome stripped it of Asia Minor in 188 BCE, the Parthians took Iran and Babylonia in the 140s, and the last kings fought each other over Syria until Pompey annexed it.",
    sources: ['Polybius 5', 'Polybius 8.23', 'Appian, Syrian Wars', 'Strabo 11.14.15', 'Sherwin-White and Kuhrt, From Samarkhand to Sardis', 'Kosmin, The Land of the Elephant Kings'],
    // the computed centre of the early kingdom falls in the Lut desert, where the eastern satrapies make
    // the shape widest, and a reader took the Seleucids for a power of eastern Iran. the name sits in
    // Babylonia while Antigonus holds Syria, then on the Euphrates at Dura, between Antioch and
    // Seleucia on the Tigris
    phases: [
      { from: -312, to: -302, label: [44.7, 32.8], rings: [R_SEL_1], note: 'Seleucus takes back Babylon and wins the eastern provinces.' },
      { from: -301, to: -295, label: [40.6, 34.8], rings: [R_SEL_2N, R_IKAROS], note: "Victory at Ipsus brings northern Syria, where Seleucus founds Antioch. Cilicia goes to Cassander's brother Pleistarchus, and then to Demetrius." },
      { from: -294, to: -282, label: [40.6, 34.8], rings: [R_SEL_2, R_IKAROS], note: 'Seleucus takes Cilicia from Demetrius.' },
      { from: -281, to: -280, label: [40.6, 34.8], rings: [R_SEL_3, R_IKAROS], note: 'Victory over Lysimachus at Corupedium adds most of Asia Minor.' },
      { from: -279, to: -259, label: [40.6, 34.8], rings: [R_SEL_3M, R_IKAROS], note: 'Miletus goes over to Ptolemy II.' },
      {
        from: -258,
        to: -248,
        label: [40.6, 34.8],
        rings: [R_SEL_3, R_IKAROS],
        note: 'Antiochus II takes Miletus from its tyrant Timarchus, and the grateful Milesians hail him as a god.',
      },
      { from: -247, to: -246, label: [40.6, 34.8], rings: [R_SEL_3_PARNI, R_IKAROS], note: 'The Parni, a people of the Dahae, take Astauene, on the satrapy\'s northern edge.' },
      { from: -245, to: -224, label: [40.6, 34.8], rings: [R_SEL_4, R_IKAROS], note: 'Ptolemy III invades, Bactria and Parthia break away, and Asia Minor goes its own way.' },
      { from: -223, to: -221, label: [40.6, 34.8], rings: [R_SEL_5, R_IKAROS], outer: [R_ATROPATENE], note: 'Achaeus wins back Asia Minor for the young Antiochus III.' },
      { from: -220, to: -213, label: [40.6, 34.8], rings: [R_SEL_4, R_IKAROS], outer: [R_ATROPATENE], note: 'Achaeus makes himself king of Asia Minor, and it takes Antiochus until 213 to catch him.' },
      {
        from: -212,
        to: -206,
        label: [40.6, 34.8],
        rings: [R_SEL_5A, R_IKAROS],
        outer: [R_ATROPATENE, R_SEL_SOPHENE_OUT],
        note: 'Achaeus is dead. Antiochus III besieges Xerxes of Sophene in Arsamosata and makes him a vassal, then sets out on his long march to the east.',
      },
      {
        from: -205,
        to: -203,
        label: [40.6, 34.8],
        rings: [R_SEL_5A, R_IKAROS],
        outer: [R_ATROPATENE, R_SEL_SOPHENE_OUT, R_SEL_UPPER_OUT],
        note: 'Antiochus comes home through Arachosia and Drangiana, which acknowledge him again, though Arachosia may have gone to Demetrius of Bactria in the 190s.',
      },
      { from: -202, to: -201, label: [40.6, 34.8], rings: [R_SEL_5, R_IKAROS], outer: [R_ATROPATENE, R_SEL_SOPHENE_OUT, R_SEL_UPPER_OUT], note: 'Antiochus takes Teos and the Ionian coast back from Attalus.' },
      {
        from: -200,
        to: -197,
        label: [40.6, 34.8],
        rings: [R_SEL_6, R_PTOL_ANATOLIA_192, R_IKAROS],
        outer: [R_ATROPATENE, R_PERSIS, R_SEL_UPPER_OUT, R_SEL_ARMENIA_OUT, R_SEL_SOPHENE_OUT],
        note: 'Victory over Egypt at Panium gives Antiochus III Coele-Syria, and in 197 he takes the Ptolemaic towns of the Anatolian coast. His generals Artaxias and Zariadris govern Armenia and Sophene for him.',
      },
      {
        from: -196,
        to: -190,
        label: [40.6, 34.8],
        rings: [R_SEL_6, R_PTOL_ANATOLIA_192, R_SEL_THRACE, R_IKAROS],
        outer: [R_ATROPATENE, R_PERSIS, R_SEL_UPPER_OUT, R_SEL_ARMENIA_OUT, R_SEL_SOPHENE_OUT],
        note: "Antiochus crosses into Europe, rebuilds Lysimachia and takes the Thracian coast, and Rome's demand that he leave Europe leads to war.",
      },
      { from: -189, to: -181, label: [40.6, 34.8], rings: [R_SEL_7A, R_IKAROS], outer: [R_ATROPATENE, R_PERSIS, R_SEL_UPPER_OUT], note: 'Beaten by Rome at Magnesia, the kingdom gives up everything beyond the Taurus.' },
      { from: -180, to: -164, label: [40.6, 34.8], rings: [R_SEL_7A, R_IKAROS], outer: [R_ATROPATENE, R_PERSIS], note: 'Arachosia is in the hands of the Greek kings from Bactria.' },
      { from: -163, to: -149, label: [40.6, 34.8], rings: [R_SEL_7, R_IKAROS], outer: [R_ATROPATENE, R_PERSIS, R_COMMAGENE], note: 'Ptolemaeus, the governor of Commagene, breaks away and rules it as his own kingdom.' },
      { from: -148, to: -148, label: [40.6, 34.8], rings: [R_SEL_8, R_IKAROS], note: 'The Parthians take Media.' },
      { from: -147, to: -145, label: [40.6, 34.8], rings: [R_SEL_8E, R_IKAROS], note: 'Kamnaskires of Elymais takes Susa.' },
      { from: -144, to: -142, label: [40.6, 34.8], rings: [R_SEL_8, R_IKAROS], note: 'Susa is Seleucid again.' },
      // with Babylonia gone the Seleucids are kings of Syria and no longer an empire, the way Parthia
      // is a kingdom before Mithridates I
      { from: -141, to: -130, rings: [R_SEL_9], outer: [R_HAS_1], name: 'the Seleucid kingdom', note: 'Babylonia falls to the Parthians, and Judea wins its independence.' },
      { from: -129, to: -85, rings: [R_SEL_10], name: 'the Seleucid kingdom', note: 'Antiochus VII dies fighting in Media, and the kingdom shrinks to Syria and Cilicia, without Tyre and Sidon, which go free.' },
      { from: -69, to: -63, rings: [R_SEL_11], name: 'the Seleucid kingdom', note: 'After fourteen years of Armenian rule, Lucullus restores Antiochus XIII until Pompey deposes him.' },
    ],
  },
  {
    id: 'ptolemaic',
    name: 'the Ptolemaic Kingdom',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 1,
    knownFrom: -322,
    summary:
      "Ptolemy, another of Alexander's generals, made Egypt a Greek-speaking monarchy ruled from Alexandria, with its Library, its Lighthouse and an economy run on papyrus paperwork. For a century it also held Coele-Syria and stretches of the Aegean coast, and it kept Cyprus far longer. Its last ruler, Cleopatra VII, died in 30 BCE, and Egypt became Roman.",
    sources: ['Diodorus 19.59–62 and 19.79', 'Arrian, Events after Alexander', 'Polybius 5.79–86', 'Livy 33.20', 'Hölbl, A History of the Ptolemaic Empire', 'Manning, The Last Pharaohs', 'Plutarch, Antony'],
    phases: [
      { from: -322, to: -322, rings: [R_PTOL_1], note: "After Alexander's death Ptolemy governs Egypt, adds Cyrene, and rules both as his own." },
      {
        from: -321,
        to: -313,
        rings: [R_PTOL_1],
        outer: [R_CYPRUS],
        note: 'Four of the kings of Cyprus ally with Ptolemy against Perdiccas, and from 315 his troops are on the island, though Kition and a few others hold out for Antigonus.',
      },
      {
        // Kition goes with the rest of Cyprus from 332 (Alexander's, then its kings'); Ptolemy ends its kingdom here
        from: -312,
        to: -307,
        rings: [R_PTOL_1, R_CYPRUS],
        note: 'Ptolemy brings Cyprus under his own rule and puts Pumiathon, the last king of Kition, to death. At Cyrene his governor Ophellas rules all but independently, until Agathocles has him killed in 308.',
      },
      { from: -306, to: -302, rings: [R_PTOL_1], note: 'Demetrius wins Cyprus in the sea battle off Salamis, and Ptolemy takes the title of king.' },
      { from: -301, to: -295, rings: [R_PTOL_2], note: 'Coele-Syria is occupied after Ipsus, though Demetrius keeps Tyre and Sidon.' },
      {
        from: -294,
        to: -280,
        rings: [R_PTOL_2S, R_CYPRUS, R_PTOL_ANATOLIA],
        note: 'Cyprus is won back from Demetrius, and within twenty years the south coast of Asia Minor and the Nile above Aswan are added.',
      },
      {
        from: -279,
        to: -278,
        rings: [R_PTOL_2S, R_CYPRUS, R_PTOL_ANATOLIA, R_SAMOS, R_MILETUS],
        note: "With Lysimachus gone, Samos and Miletus come over to Ptolemy II, who gives the Milesians land of their own.",
      },
      {
        from: -277,
        to: -276,
        rings: [R_PTOL_2S, R_CYPRUS, R_PTOL_ANATOLIA, R_SAMOS, R_MILETUS, R_THERA],
        note: "By the 270s Thera has a Ptolemaic garrison and is a base for the fleet in the southern Aegean, though we don't know the year it arrived.",
      },
      {
        from: -275,
        to: -259,
        rings: [R_PTOL_2M, R_CYPRUS, R_PTOL_ANATOLIA, R_SAMOS, R_MILETUS, R_THERA],
        note: "Magas, Ptolemy II's half-brother, makes himself king of Cyrene, and Samos is the fleet's base in the Aegean.",
      },
      {
        from: -258,
        to: -246,
        rings: [R_PTOL_2M, R_CYPRUS, R_PTOL_ANATOLIA, R_SAMOS, R_THERA],
        note: 'Miletus is lost, first to the tyrant Timarchus and then to Antiochus II.',
      },
      {
        from: -245,
        to: -206,
        rings: [R_PTOL_2S, R_CYPRUS, R_PTOL_ANATOLIA, R_EPHESUS, R_SAMOS, R_THERA],
        note: "Berenice's marriage to Ptolemy III brings Cyrene back, and the Third Syrian War wins Ephesus.",
      },
      {
        from: -205,
        to: -201,
        rings: [R_PTOL_4, R_CYPRUS, R_PTOL_ANATOLIA, R_EPHESUS, R_SAMOS, R_THERA],
        note: 'Upper Egypt rises under native pharaohs, and in 201 Philip V of Macedon seizes Samos.',
      },
      {
        from: -200,
        to: -197,
        rings: [R_PTOL_5, R_CYPRUS, R_SAMOS, R_THERA],
        note: "Antiochus III wins Coele-Syria at Panium and takes the Anatolian coast. Samos seems to have come back once Philip left, and Livy still counts it among Ptolemy's allies in 197.",
      },
      { from: -196, to: -187, rings: [R_PTOL_5, R_CYPRUS, R_THERA], note: 'Samos goes its own way, and Thera stays a Ptolemaic base.' },
      {
        from: -186,
        to: -145,
        rings: [R_PTOL_1S, R_CYPRUS, R_THERA],
        note: 'The Theban revolt is crushed, and the frontier goes back up the Nile to Hiera Sykaminos.',
      },
      { from: -144, to: -97, rings: [R_PTOL_1S, R_CYPRUS], note: 'Ptolemy VIII withdraws the garrisons from the Aegean, Thera among them.' },
      { from: -96, to: -59, rings: [R_PTOL_7, R_CYPRUS], note: 'Ptolemy Apion leaves Cyrenaica to Rome, and from 80 BCE a brother of the king of Egypt rules Cyprus.' },
      { from: -58, to: -49, rings: [R_PTOL_7], note: 'Rome annexes Cyprus.' },
      { from: -48, to: -30, rings: [R_PTOL_7, R_CYPRUS], note: 'Caesar, and then Antony, return Cyprus to the Ptolemies.' },
    ],
  },
  {
    id: 'cyrene-kingdom',
    name: 'the kingdom of Cyrene',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -275,
    summary:
      "Magas, Ptolemy II's half-brother and his governor at Cyrene, broke away around 275 BCE and ruled the Greek cities of Cyrenaica as their king for some twenty-five years, once even marching on Egypt. After his death his widow brought in Demetrius the Fair, who was murdered, and for a few years the cities governed themselves, until Magas's daughter Berenice married Ptolemy III in 246 and Cyrene went back to Egypt.",
    sources: ['Pausanias 1.7', 'Justin 26.3', 'Polybius 10.22', 'Hölbl, A History of the Ptolemaic Empire'],
    phases: [
      { from: -275, to: -250, rings: [R_CYRENE_KINGDOM], note: 'Magas breaks with Ptolemy II and rules Cyrene as king.' },
      {
        from: -249,
        to: -246,
        rings: [R_CYRENE_KINGDOM],
        name: 'the free cities of Cyrenaica',
        note: 'Magas is dead and Demetrius the Fair murdered, and the cities govern themselves. Magas died around 250, though some put it earlier.',
      },
    ],
  },
  {
    id: 'achaeus',
    name: 'the kingdom of Achaeus',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -220,
    summary:
      "Achaeus, a cousin of Antiochus III, won back Asia Minor for him from Attalus of Pergamon, and then in 220 BCE took the royal diadem himself at Laodicea and ruled the country west of the Taurus from Sardis. Antiochus crossed the Taurus against him in 216 and besieged him in Sardis, and in 213 a Cretan named Bolis betrayed him into Antiochus's hands. Polybius tells the story at length, and it doesn't flatter anyone.",
    sources: ['Polybius 4.48, 5.57, 7.15–18, 8.15–21', 'Grainger, The Seleukid Empire of Antiochus III'],
    phases: [
      { from: -220, to: -219, rings: [R_ACHAEUS], note: 'Achaeus takes the title of king at Laodicea.' },
      { from: -218, to: -213, rings: [R_ACHAEUS_A], note: 'While Achaeus is away in Pisidia, Attalus of Pergamon wins back Aeolis and the coast down to Smyrna, Teos and Colophon.' },
    ],
  },
  {
    id: 'theban-revolt',
    name: 'the rebel pharaohs of Thebes',
    family: 'nile',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -205,
    summary:
      'For almost twenty years Upper Egypt broke away from the Ptolemies under two native kings, Haronnophris and Chaonnophris, who were recognized at Thebes. Ptolemaic armies won the region back only in 186 BCE.',
    sources: ['Pestman, "Haronnophris and Chaonnophris: Two Indigenous Pharaohs in Ptolemaic Egypt"', 'Veïsse, Les "révoltes égyptiennes"'],
    phases: [{ from: -205, to: -187, rings: [R_THEBAID] }],
  },
  {
    id: 'hasmonean',
    name: 'the Hasmonean kingdom',
    aka: 'Judaea',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -140,
    summary:
      "Under Simon, the last of the Maccabee brothers, and his heirs, the revolt against Antiochus IV became an independent Jewish state that grew to cover almost all of the old land of Israel. Its rulers were Jewish high priests and also very much a Hellenistic dynasty, with Greek names, mercenaries and court styles, which is why the globe gives them the Seleucids' color. Pompey cut the kingdom down in 63 BCE, and Herod, with Roman backing, ended it in 37.",
    sources: ['1 Maccabees', 'Josephus, Jewish Antiquities 13–14', 'Regev, The Hasmoneans: Ideology, Archaeology, Identity'],
    phases: [
      { from: -140, to: -113, rings: [R_HAS_1], name: 'Hasmonean Judaea', note: 'Simon drives the last Seleucid garrison out of Jerusalem and rules as high priest and ethnarch.' },
      { from: -112, to: -104, rings: [R_HAS_2], name: 'Hasmonean Judaea', note: 'John Hyrcanus conquers Idumea and Samaria.' },
      { from: -103, to: -64, rings: [R_HAS_3], note: 'Aristobulus I has taken the title of king, and Alexander Jannaeus takes Galilee, the coast and much of Transjordan.' },
      {
        from: -63,
        to: -41,
        rings: [R_HAS_4_JUDEA, R_HAS_4_GALILEE],
        name: 'Hasmonean Judaea',
        note: 'Pompey takes Jerusalem, strips away the conquered lands and leaves Hyrcanus II high priest without the crown.',
      },
      { from: -40, to: -37, rings: [R_HAS_4_JUDEA, R_HAS_4_GALILEE], note: 'Antigonus, with Parthian help, takes Jerusalem and rules as king until Herod takes it back.' },
    ],
  },
  {
    // a people before they were a kingdom, so drawn soft, and a polity of its own: kind is set per polity
    id: 'nabataeans',
    name: 'the Nabataeans',
    family: 'arabian',
    kind: 'peoples',
    rank: 3,
    knownFrom: -312,
    summary:
      "Long before they had kings, the Nabataeans were masters of the desert round Petra and the caravan roads from Arabia. Hieronymus of Cardia, who saw them himself in 312 BCE when Antigonus sent two raids against them, describes Arabs who lived in tents, planted nothing and built no houses, and kept their goods on a great rock. Papyri from Egypt name them again in the 250s.",
    sources: ['Diodorus 19.94–100', 'Zenon papyri', 'Bowersock, Roman Arabia'],
    phases: [{ from: -312, to: -169, rings: [R_NABATAEANS] }],
  },
  {
    id: 'nabataea',
    name: 'the Nabataean kingdom',
    family: 'arabian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -312,
    summary:
      'Nabataean Arabs grew rich guiding incense caravans from southern Arabia to the Mediterranean, and from about 168 BCE they had kings. Their capital Petra is famous for the tombs carved into its sandstone cliffs, and their cisterns and dams let towns flourish in the Negev. Trajan annexed the kingdom, apparently without a fight, in 106 CE as the province of Arabia.',
    sources: ['Diodorus 19.94–100', 'Strabo 16.4.21–26', 'Bowersock, Roman Arabia', 'Taylor, Petra and the Lost Kingdom of the Nabataeans'],
    phases: [
      { from: -168, to: -85, rings: [R_NAB_1] },
      { from: -84, to: -73, rings: [R_NAB_2], note: 'Aretas III takes Damascus.' },
      { from: -72, to: 106, rings: [R_NAB_3], note: 'Tigranes takes Damascus, and in the following decades the kingdom reaches south into the Hejaz.' },
    ],
  },
  {
    id: 'commagene',
    name: 'Commagene',
    family: 'hellenistic',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -163,
    summary:
      'A small kingdom on the upper Euphrates whose kings claimed descent from both Darius and Alexander. Antiochus I built himself a tomb on the summit of Nemrut Dağ, guarded by colossal statues of gods who were Greek and Persian at once. Rome annexed it in 17 CE, gave it back in 38, and took it for good in 72.',
    sources: ['Strabo 16.2.3', 'Josephus, Jewish War 7.219–243', 'Facella, La dinastia degli Orontidi nella Commagene ellenistico-romana'],
    phases: [
      { from: -163, to: 17, rings: [R_COMMAGENE] },
      { from: 38, to: 72, rings: [R_COMMAGENE], note: 'Caligula restores the kingdom to Antiochus IV.' },
    ],
  },
  {
    id: 'osroene',
    name: 'Osroene',
    aka: 'Osrhoene',
    family: 'arabian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -132,
    summary:
      'The kingdom of Edessa, ruled by the Abgar family, an Arab dynasty that Tacitus calls kings of the Arabs. Edessa became the cradle of Syriac Christianity, and a later legend had King Abgar exchange letters with Jesus. Septimius Severus took most of its land in 195 CE, and Caracalla deposed its last king about twenty years later.',
    sources: ['Tacitus, Annals 12.12', 'Cassius Dio, Roman History', 'Segal, Edessa "The Blessed City"', 'Ross, Roman Edessa'],
    phases: [
      { from: -132, to: 194, rings: [R_OSROENE] },
      { from: 195, to: 214, rings: [R_EDESSA], note: 'Severus annexes all but Edessa itself.' },
    ],
  },
  {
    id: 'adiabene',
    name: 'Adiabene',
    family: 'iranian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -69,
    summary:
      "A client kingdom of the Parthians around Arbela, in the old heart of Assyria. Its queen Helena and her son Izates converted to Judaism in the first century CE, and Helena was buried in Jerusalem. Ardashir I absorbed it into the new Sasanian empire in the 220s.",
    sources: ['Josephus, Jewish Antiquities 20.17–96', 'Plutarch, Lucullus 26', 'Marciak, Sophene, Gordyene, and Adiabene'],
    phases: [{ from: -88, to: 225, rings: [R_ADIABENE] }],
  },
  {
    id: 'characene',
    name: 'Characene',
    aka: 'Mesene',
    family: 'iranian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -141,
    summary:
      'A trading kingdom at the head of the Persian Gulf, founded around 141 BCE by Hyspaosines, a Seleucid governor who went his own way. Its port of Charax Spasinou handled much of the sea trade with India, and in 116 CE Trajan stood on its shore watching a ship leave for India. Ardashir I conquered it in the early 220s.',
    sources: ['Pliny, Natural History 6.138–140', 'Cassius Dio 68.28–29', 'Schuol, Die Charakene'],
    phases: [{ from: -141, to: 221, rings: [R_CHARACENE, R_IKAROS] }],
  },
  {
    id: 'elymais',
    name: 'Elymais',
    family: 'iranian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -187,
    summary:
      "The Elymaeans held the mountains above Susa, and their Greek name preserves the old name of Elam. Antiochus III died in 187 BCE trying to plunder one of their temples, and their own kings kept a stubborn self-rule under Parthian overlordship until Ardashir I conquered them.",
    sources: ['Strabo 16.1.18', '1 Maccabees 6.1–4', 'Hansman, "Elymais", Encyclopaedia Iranica'],
    phases: [
      {
        from: -147,
        to: -145,
        rings: [R_ELYMAIS, R_SUSA_PLAIN],
        note: 'Kamnaskires I strikes coins at Susa. When the Seleucids got it back is debated, and the coins only show these few years.',
      },
      { from: -144, to: 221, rings: [R_ELYMAIS], note: 'Susa goes back to the Seleucids, and from about 141 to the Parthians.' },
    ],
  },
  {
    id: 'persis',
    name: 'Persis',
    family: 'iranian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -550,
    summary:
      'The Persian homeland in Fars, ruled after Alexander by local dynasts whose coins show them at fire altars, first under Seleucid and then under Parthian overlords. When their coinage begins is debated, and around 200 BCE is a common estimate. Its last king, Ardashir, beat the Parthian king in 224 CE and founded the Sasanian Empire.',
    sources: ['Strabo 15.3.24', 'Wiesehöfer, Die "dunklen Jahrhunderte" der Persis', 'Tabari, History (trans. Bosworth, vol. 5)'],
    phases: [
      { from: -200, to: 221, rings: [R_PERSIS] },
      { from: 222, to: 223, rings: [R_ARDASHIR, R_IKAROS], note: 'Ardashir adds Kerman, Isfahan, Khuzestan and Characene.' },
    ],
  },
  {
    id: 'hatra',
    name: 'Hatra',
    family: 'arabian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: 117,
    summary:
      'A walled caravan city in the steppe west of the Tigris whose rulers came to call themselves kings of the Arabs. It beat off sieges by Trajan in 117 CE and by Septimius Severus in 198 or 199, but it fell to Ardashir I and his son Shapur around 240 and was never lived in again.',
    sources: ['Cassius Dio 68.31', 'Herodian 3.9', 'Dirven (ed.), Hatra: Politics, Culture and Religion between Parthia and Rome'],
    phases: [{ from: 100, to: 240, rings: [R_HATRA] }],
  },
  {
    id: 'parthia',
    name: 'the Parthian Empire',
    aka: 'Parthia',
    family: 'iranian',
    kind: 'empire',
    rank: 1,
    knownFrom: -247,
    summary:
      'The Arsacids began as chiefs of the Parni, a nomad people from the steppe east of the Caspian, who took the Seleucid province of Parthia around 238 BCE. Mithridates I and Mithridates II built an empire from the Euphrates to the borders of India, which beat Crassus at Carrhae in 53 BCE and faced Rome as an equal for nearly three centuries. It was a loose empire of great noble houses and client kings, and one of those kings, Ardashir of Persis, overthrew the last Arsacid in 224 CE.',
    sources: ['Justin, Epitome 41–42', 'Isidore of Charax, Parthian Stations', 'Plutarch, Crassus', 'Curtis and Stewart (eds.), The Age of the Parthians', 'Overtoom, Reign of Arrows'],
    phases: [
      { from: -247, to: -239, rings: [R_ASTAUENE], name: 'the Parthian kingdom', note: 'Arsaces I is proclaimed king of the Parni in Astauene.' },
      { from: -238, to: -149, rings: [R_PARTHIA_2], name: 'the Parthian kingdom', note: 'The Parni take the Seleucid provinces of Parthia and Hyrcania.' },
      {
        from: -148,
        to: -142,
        rings: [R_PAR_3, PAR_MARGIANA, PAR_ARIA],
        outer: [PAR_SISTAN],
        note: "Mithridates I has taken Margiana and Aria from the Bactrian Greeks, and now he conquers Media. Drangiana may have been his as well, but we can't be sure.",
      },
      {
        from: -141,
        to: -124,
        rings: [R_PAR_4, PAR_MARGIANA, PAR_ARIA],
        outer: [R_ELYMAIS, R_PERSIS, PAR_SISTAN],
        note: 'Babylonia and Susa fall to Mithridates I.',
      },
      {
        from: -123,
        to: -89,
        rings: [R_PAR_5],
        outer: [R_OSROENE, R_CHARACENE, R_ELYMAIS, R_PERSIS, R_ATROPATENE, R_SAKA_OUT],
        note: 'Mithridates II wins back the east and pushes the frontier to the Euphrates.',
      },
      { from: -88, to: -66, rings: [R_PAR_6], outer: [R_CHARACENE, R_ELYMAIS, R_PERSIS, R_SAKA_OUT], note: 'Tigranes of Armenia takes Adiabene and northern Mesopotamia.' },
      {
        from: -65,
        to: 19,
        rings: [R_PAR_7],
        outer: [R_ARABA, R_OSROENE, R_ADIABENE, R_CHARACENE, R_ELYMAIS, R_PERSIS, R_ATROPATENE, R_SAKA_OUT],
        note: 'The Euphrates frontier with Rome holds, with client kings all around the edges.',
      },
      {
        from: 20,
        to: 164,
        rings: [R_PAR_7],
        outer: [R_ARABA, R_OSROENE, R_ADIABENE, R_CHARACENE, R_ELYMAIS, R_PERSIS, R_ATROPATENE, R_SAKA_W],
        note: 'Gondophares makes Sistan and Arachosia the heart of an Indo-Parthian kingdom that owes the Arsacids nothing, and his heirs keep Sistan.',
      },
      { from: 165, to: 194, rings: [R_PAR_8], outer: [R_ARABA, R_ADIABENE, R_CHARACENE, R_ELYMAIS, R_PERSIS, R_ATROPATENE], note: 'Rome takes Dura-Europos and the land west of the Khabur.' },
      { from: 195, to: 221, rings: [R_PAR_9], outer: [R_ARABA, R_ADIABENE, R_CHARACENE, R_ELYMAIS, R_PERSIS, R_ATROPATENE], note: 'Septimius Severus annexes northern Mesopotamia.' },
      { from: 222, to: 224, rings: [R_PAR_10], outer: [R_ARABA, R_ADIABENE, R_ATROPATENE], note: 'Ardashir of Persis takes Kerman, Isfahan and Khuzestan.' },
    ],
  },
  {
    id: 'sasanian',
    name: 'the Sasanian Empire',
    aka: 'the Persians',
    family: 'iranian',
    kind: 'empire',
    rank: 1,
    knownFrom: 224,
    summary:
      'Ardashir I, king of Persis, overthrew the Parthians in 224 CE and founded a dynasty that ruled Iran for more than four centuries. Its kings saw themselves as heirs of ancient Persia, fought Rome for most of that time, and captured a Roman emperor, Valerian, in 260. The Arab conquests of the 630s and 640s brought it down.',
    sources: ['Shapur I, inscription on the Kaaba of Zoroaster (ŠKZ)', 'Ammianus Marcellinus 25.7', 'Procopius, Wars 1–2', 'Daryaee, Sasanian Persia', 'Rezakhani, ReOrienting the Sasanians'],
    // the computed centre falls in the Lut desert, where the eastern provinces make the shape widest.
    // the name sits over Persis by Istakhr, the dynasty's home, as the Achaemenids' does
    phases: [
      { from: 224, to: 225, label: [53.0, 30.2], rings: [R_ARDASHIR, R_IKAROS], note: 'Ardashir defeats and kills Artabanus IV.' },
      { from: 226, to: 240, label: [53.0, 30.2], rings: [R_SAS_2, R_IKAROS], note: 'Ardashir is crowned at Ctesiphon and takes over the Parthian lands.' },
      {
        from: 241,
        to: 362,
        label: [53.0, 30.2],
        rings: [R_SAS_3],
        outer: [R_KUSHAN_OUT, R_SAS_TURAN_OUT, R_HAJAR_OUT, R_MAZUN_OUT],
        note: 'Ardashir takes Bahrain, and Shapur I takes Hatra, beats Roman emperors three times and sets Persian princes over the Kushans.',
      },
      {
        from: 363,
        to: 386,
        label: [53.0, 30.2],
        rings: [R_SAS_4],
        outer: [R_SAS_TURAN_OUT, R_HAJAR_OUT, R_MAZUN_OUT],
        note: 'After Julian dies in Persia, Jovian hands over Nisibis and the lands beyond the Tigris.',
      },
      {
        from: 387,
        to: 460,
        label: [53.0, 30.2],
        rings: [R_SAS_4],
        outer: [R_PERSARMENIA_OUT, R_SAS_TURAN_OUT, R_HAJAR_OUT, R_MAZUN_OUT],
        note: 'Armenia is divided, and Persia takes the larger eastern share.',
      },
      {
        from: 461,
        to: 486,
        label: [53.0, 30.2],
        rings: [R_SAS_4, R_ALBANIA, R_UTIK],
        outer: [R_PERSARMENIA_OUT, R_HAJAR_OUT, R_MAZUN_OUT],
        note: 'Albania has no king and is ruled by Persian governors, and in the east the lands beyond Sistan slip away to the Huns.',
      },
      {
        from: 487,
        to: 510,
        label: [53.0, 30.2],
        rings: [R_SAS_4],
        // Albania is left to its own king here, as europe-east draws it, though he answered to the Persian king
        outer: [R_PERSARMENIA_OUT, R_HAJAR_OUT, R_MAZUN_OUT],
        note: 'Vachagan III is king of Albania again, under Persian overlordship.',
      },
      {
        from: 511,
        to: 569,
        label: [53.0, 30.2],
        rings: [R_SAS_4, R_ALBANIA, R_UTIK],
        outer: [R_PERSARMENIA_OUT, R_HAJAR_OUT, R_MAZUN_OUT],
        note: 'The Albanian kings are set aside, and Persia walls the pass at Derbent.',
      },
      { from: 570, to: 590, label: [53.0, 30.2], rings: [R_SAS_4, R_ALBANIA, R_UTIK], outer: [R_PERSARMENIA_OUT, R_YEMEN_OUT, R_HAJAR_OUT, R_MAZUN_OUT], note: "Khosrow I's army takes Yemen." },
      {
        from: 591,
        to: 602,
        label: [53.0, 30.2],
        rings: [R_SAS_4, R_ALBANIA, R_UTIK],
        outer: [R_YEMEN_OUT, R_HAJAR_OUT, R_MAZUN_OUT],
        note: 'Khosrow II, restored with Roman help, gives most of Armenia to Rome.',
      },
    ],
  },
  {
    id: 'palmyrene-empire',
    name: 'the Palmyrene Empire',
    aka: 'Palmyra',
    family: 'arabian',
    kind: 'empire',
    rank: 2,
    knownFrom: 270,
    summary:
      'Palmyra was a rich caravan city in the Syrian desert, loyal to Rome, until its queen Zenobia took the eastern provinces for her young son Vaballathus in 270 CE. Her armies held Egypt and reached central Anatolia. Aurelian took it all back in 272, and when Palmyra rebelled the next year he sacked it.',
    sources: ['Zosimus 1.44–61', 'Historia Augusta, Aurelian 22–31', 'Andrade, Zenobia: Shooting Star of Palmyra'],
    phases: [
      { from: 270, to: 271, rings: [R_PALMYRENE] },
      { from: 272, to: 273, rings: [R_PALMYRA], note: 'Aurelian takes back the provinces, and Palmyra itself falls.' },
    ],
  },
  {
    id: 'lakhmids',
    name: 'the Lakhmids',
    family: 'arabian',
    kind: 'confederation',
    rank: 3,
    knownFrom: 328,
    summary:
      "An Arab dynasty based at al-Hira, near the Euphrates, who kept the desert frontier for the Sasanian kings. A tomb inscription of 328 CE at Namara in Syria calls one of them, Imru' al-Qays, king of all the Arabs. Khosrow II deposed and killed the last king, al-Nu'man III, around 602.",
    sources: ['Namara inscription (328 CE)', 'Procopius, Wars 1.17', 'Fisher, Between Empires: Arabs, Romans, and Sasanians in Late Antiquity'],
    phases: [{ from: 300, to: 602, rings: [R_LAKHMID] }],
  },
];

// only places east of 45°E: everything west of that, Babylon and Ctesiphon included, belongs to roman-east
export const places: WorldPlace[] = [
  {
    id: 'susa',
    at: [48.26, 32.19],
    names: [{ name: 'Susa' }],
    rank: 1,
    kind: 'city',
    modern: 'Shush, Iran',
    knownFrom: -520,
    note: "Elam's ancient capital, and later the winter seat of the Persian kings, where Darius I built a great palace.",
  },
  {
    id: 'ecbatana',
    at: [48.52, 34.81],
    names: [{ name: 'Ecbatana' }],
    // Herodotus has Deioces found it around 700 BCE, and nothing earlier has turned up at Hamadan
    spans: [[-700, null]],
    rank: 1,
    kind: 'city',
    modern: 'Hamadan, Iran',
    knownFrom: -520,
    note: 'The Median capital and later a summer seat of Persian and Parthian kings, which Herodotus describes with seven rings of painted walls.',
  },
  {
    id: 'persepolis',
    at: [52.89, 29.94],
    names: [{ name: 'Persepolis' }],
    // a ruin after Alexander burned it; the living town was Istakhr, next door
    spans: [[-518, -330]],
    rank: 1,
    kind: 'city',
    modern: 'Takht-e Jamshid, Iran',
    knownFrom: -330,
    note: "Darius I's ceremonial capital, which no Greek writer mentions before Alexander's army burned it in 330 BCE.",
  },
  {
    id: 'pasargadae',
    at: [53.17, 30.2],
    names: [{ name: 'Pasargadae' }],
    spans: [[-546, null]],
    rank: 2,
    kind: 'city',
    modern: 'Pasargad, Iran',
    knownFrom: -330,
    note: "Cyrus the Great's capital, where his plain stepped tomb still stands, repaired on Alexander's orders.",
  },
  {
    id: 'naqsh-e-rustam',
    at: [52.87, 29.99],
    names: [{ name: 'Naqsh-e Rustam' }],
    spans: [[-486, null]],
    rank: 2,
    kind: 'site',
    modern: 'near Marvdasht, Iran',
    note: 'Cliff tombs of Darius I and three later kings, with Sasanian reliefs below them celebrating victories over Rome.',
  },
  {
    id: 'behistun',
    at: [47.44, 34.39],
    names: [{ name: 'Behistun' }],
    spans: [[-520, null]],
    rank: 2,
    kind: 'site',
    modern: 'Bisotun, Iran',
    note: "Darius I's own account of how he took the throne, carved high on a cliff in three languages, which helped nineteenth-century scholars decipher cuneiform.",
  },
  {
    id: 'istakhr',
    at: [52.91, 29.98],
    names: [{ name: 'Istakhr' }],
    spans: [[-330, null]],
    rank: 1,
    kind: 'city',
    modern: 'near Marvdasht, Iran',
    note: "The town that grew up beside the ruins of Persepolis and became the seat of the kings of Persis, where tradition says Ardashir's grandfather Sasan served the goddess Anahita.",
  },
  {
    id: 'rhagae',
    at: [51.44, 35.59],
    names: [{ name: 'Rhagae' }],
    rank: 2,
    kind: 'city',
    modern: 'Rey, Tehran, Iran',
    knownFrom: -330,
    note: "Media's great eastern city by the Caspian Gates, refounded by Seleucus I as Europus and renamed Arsacia by the Parthians, though the old name stayed in use.",
  },
  {
    id: 'hecatompylos',
    at: [54.11, 35.95],
    names: [{ name: 'Hecatompylos' }],
    spans: [[-330, null]],
    rank: 2,
    kind: 'city',
    modern: 'Shahr-e Qumis, near Damghan, Iran',
    knownFrom: -330,
    note: "Named 'hundred gates' by the Greeks for the roads that met here, it is first heard of in 330 BCE, when Alexander's army stopped on its way east, and it later became an early Parthian royal city.",
  },
  {
    id: 'charax-spasinou',
    at: [47.58, 30.89],
    names: [
      { name: 'Alexandria' },
      { name: 'Antiochia', from: -166, note: 'Rebuilt after floods by Antiochus IV' },
      { name: 'Charax Spasinou', from: -141, note: 'Rebuilt by Hyspaosines and named after him' },
      { name: 'Astarabad-Ardashir', from: 224, note: 'Refounded by Ardashir I; Syriac writers call it Karka d-Maishan' },
    ],
    spans: [[-324, null]],
    rank: 2,
    kind: 'port',
    modern: 'Jebel Khayabir, near Basra, Iraq',
    knownFrom: -324,
    note: 'Founded by Alexander at the head of the Gulf, and later the capital of Characene and a busy port for the trade with India.',
  },
  {
    id: 'uruk',
    at: [45.64, 31.32],
    names: [{ name: 'Uruk' }],
    rank: 2,
    kind: 'city',
    modern: 'Warka, Iraq',
    knownFrom: -300,
    note: "One of the world's first cities, still a center of temple learning under the Seleucids, when its scribes went on copying cuneiform texts on astronomy and ritual.",
  },
  {
    id: 'ur',
    at: [46.1, 30.96],
    names: [{ name: 'Ur' }],
    spans: [[-1000, -480]],
    rank: 3,
    kind: 'city',
    modern: 'Tell el-Muqayyar, Iraq',
    note: 'The old city of the moon god, restored by Nabonidus, who made his daughter its high priestess, and abandoned early in the fifth century BCE.',
  },
  {
    id: 'nippur',
    at: [45.23, 32.13],
    names: [{ name: 'Nippur' }],
    rank: 2,
    kind: 'city',
    modern: 'Nuffar, Iraq',
    note: 'The holy city of Enlil, chief god of Sumer, where in Parthian times a fortress was built on top of his temple mound.',
  },
  {
    id: 'gundeshapur',
    at: [48.52, 32.28],
    names: [{ name: 'Gundeshapur' }],
    spans: [[260, null]],
    rank: 2,
    kind: 'city',
    modern: 'Shahabad, near Dezful, Iran',
    note: 'Founded by Shapur I and settled with prisoners from Antioch, it had a Middle Persian name boasting that it was better than Antioch.',
  },
  {
    id: 'bishapur',
    at: [51.57, 29.77],
    names: [{ name: 'Bishapur' }],
    spans: [[266, null]],
    rank: 2,
    kind: 'city',
    modern: 'near Kazerun, Iran',
    note: "Shapur I's new city, laid out on a grid, with rock reliefs of his triumphs over Rome in the gorge beside it.",
  },
  {
    id: 'ardashir-khwarrah',
    at: [52.53, 28.85],
    names: [{ name: 'Ardashir-Khwarrah' }],
    spans: [[224, null]],
    rank: 2,
    kind: 'city',
    modern: 'Firuzabad, Iran',
    note: "Ardashir I's perfectly round city, whose name means 'Ardashir's glory', built as he rose against the Parthians.",
  },
];

export const checks: WorldCheck[] = [
  { year: -700, at: [43.15, 36.36], expect: 'neo-assyrian', why: "Nineveh, Sennacherib's capital, at the empire's height" },
  { year: -760, at: [43.33, 38.5], expect: 'urartu', why: "Tushpa on Lake Van, Urartu's capital" },
  { year: -700, at: [48.26, 32.19], expect: 'elam', why: 'Susa before the Assyrian sack' },
  { year: -850, at: [36.3, 33.51], expect: 'aram-damascus', why: 'Damascus in the time of Hadadezer' },
  { year: -800, at: [35.19, 32.28], expect: 'israel', why: "Samaria, Israel's capital" },
  { year: -750, at: [35.23, 31.78], expect: 'judah', why: 'Jerusalem before Judah became an Assyrian vassal' },
  { year: -720, at: [36.75, 35.13], expect: 'neo-assyrian', why: 'Hamath, annexed by Sargon II in 720 BCE' },
  { year: -580, at: [44.42, 32.54], expect: 'neo-babylonian', why: 'Babylon under Nebuchadnezzar II' },
  { year: -600, at: [48.52, 34.81], expect: 'medes', why: 'Ecbatana, the Median capital' },
  { year: -600, at: [31.25, 29.85], expect: 'egypt', why: 'Memphis under the Saite kings' },
  { year: -400, at: [52.89, 29.94], expect: 'achaemenid', why: 'Persepolis, at the heart of the empire' },
  { year: -340, at: [31.25, 29.85], expect: 'achaemenid', why: 'Memphis after the Persian reconquest of 343 BCE' },
  { year: -250, at: [35.23, 31.78], expect: 'ptolemaic', why: 'Jerusalem in Ptolemaic Coele-Syria' },
  { year: -200, at: [36.16, 36.2], expect: 'seleucid', why: 'Antioch, the Seleucid capital' },
  { year: -180, at: [35.23, 31.78], expect: 'seleucid', why: 'Jerusalem after the battle of Panium' },
  { year: -230, at: [54.11, 35.95], expect: 'parthia', why: 'Hecatompylos, in the province the Parni had just taken' },
  { year: -100, at: [35.23, 31.78], expect: 'hasmonean', why: 'Jerusalem under Alexander Jannaeus' },
  { year: -50, at: [38.53, 37.53], expect: 'commagene', why: "Samosata, Commagene's capital on the Euphrates" },
  { year: 50, at: [35.44, 30.33], expect: 'nabataea', why: 'Petra, the Nabataean capital' },
  { year: 100, at: [44.58, 33.09], expect: 'parthia', why: 'Ctesiphon, the Parthian winter capital' },
  { year: 230, at: [42.72, 35.59], expect: 'hatra', why: 'Hatra holding out against Ardashir' },
  { year: 271, at: [38.27, 34.55], expect: 'palmyrene-empire', why: "Palmyra at the height of Zenobia's power" },
  { year: 300, at: [44.58, 33.09], expect: 'sasanian', why: 'Ctesiphon, the Sasanian capital' },
  { year: 400, at: [41.22, 37.07], expect: 'sasanian', why: 'Nisibis, handed over to Persia by Jovian in 363' },
  { year: 400, at: [44.45, 31.88], expect: 'lakhmids', why: 'al-Hira, the Lakhmid capital, on the desert side of the Euphrates' },
  { year: -900, at: [43.33, 38.5], expect: 'nairi', why: 'Tushpa, among the Nairi chiefdoms before Urartu' },
  { year: -616, at: [35.22, 31.93], expect: 'judah', why: "Bethel, inside Josiah's Judah" },
  { year: -616, at: [35.19, 32.28], expect: 'egypt', why: "Samaria, under Psamtik I's Egypt once Assyria had gone" },
  { year: -509, at: [72.82, 33.74], expect: 'achaemenid', why: "Taxila, in Darius's Gandhara" },
  { year: -450, at: [72.84, 33.75], expect: 'achaemenid', why: "Taxila, inside the line drawn for Darius's Gandhara (Persian rule across the Indus is likely but argued)." },
  { year: -450, at: [69.74, 25.36], expect: 'achaemenid', why: 'Umerkot, on the Thar edge, inside Hindush as drawn here: the lower Indus to the desert.' },
  { year: -385, at: [26.49, 38.38], expect: 'achaemenid', why: 'Erythrae, a city of Asia, Persian under the peace of 386, though Chios offshore was not' },
  { year: -264, at: [35.44, 30.33], expect: 'nabataeans', why: 'Petra, before the Nabataeans had kings' },
  { year: -264, at: [60.5, 27.2], expect: 'seleucid', why: 'Pura, the capital of western Gedrosia, on the Seleucid side of the Mauryan line' },
  { year: -260, at: [21.86, 32.82], expect: 'cyrene-kingdom', why: 'Cyrene under Magas' },
  { year: -216, at: [27.34, 37.94], expect: 'ptolemaic', why: 'Ephesus, a Ptolemaic base from the Third Syrian War' },
  { year: -216, at: [28.04, 38.48], expect: 'achaeus', why: 'Sardis, where Achaeus ruled as king' },
  { year: -195, at: [65.7, 31.6], expect: 'seleucid', why: "Kandahar in Arachosia, which acknowledged Antiochus III after his march home" },
  { year: -192, at: [26.08, 40.72], expect: 'seleucid', why: 'Aenus on the Thracian coast, held by Antiochus III until 190' },
  { year: -146, at: [48.26, 32.19], expect: 'elymais', why: 'Susa, where Kamnaskires I struck coins' },
  { year: 70, at: [39.87, 29.81], expect: 'nabataea', why: 'Dumat al-Jandal, Nabataean under Malichus II' },
  { year: 260, at: [50.55, 26.2], expect: 'sasanian', why: 'Tylos, taken by Ardashir I' },
  { year: 378, at: [65.7, 31.6], expect: 'sasanian', why: 'Kandahar, in the Sakanshah\'s eastern march' },
  { year: 476, at: [48.29, 42.06], expect: 'sasanian', why: 'Derbent, under a Persian governor while Albania had no king' },
  { year: -600, at: [33.63, 34.92], expect: 'phoenician-cities', why: 'Kition, the Tyrian city on Cyprus' },
  { year: -264, at: [27.28, 37.53], expect: 'ptolemaic', why: 'Miletus, held by Ptolemy II until Timarchus and Antiochus II took it' },
  { year: -59, at: [32.41, 34.76], expect: 'ptolemaic', why: 'Nea Paphos under the last king of Cyprus, a Ptolemy, the year before Rome took it from him' },
  { year: -50, at: [32.41, 34.76], expect: null, why: 'Nea Paphos under a Roman governor' },
  { year: -48, at: [32.41, 34.76], expect: 'ptolemaic', why: 'Nea Paphos, given back to the royal house by Caesar late in the year (Dio 42.35)' },
];
