// south-asia. rules in docs/content/WORLD.md, voice in docs/content/VOICE.md
//
// the subcontinent and Sri Lanka. frontiers are written once as runs of points and
// joined into outlines, so neighbours share an edge instead of overlapping.
// dates before about 350 BCE follow the traditional chronology (Bimbisara from c. 544),
// which hangs on the Buddha's disputed dates. the summaries say so where it matters.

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

// ---------------------------------------------------------------- the Himalayan edge
// Siwalik foothills in the west, then the Nepal Terai, which the plains kingdoms held.
// Lumbini, Kapilavastu and Janakpur all sit on the plains side of this line

const H_KURU: Pt[] = [[76.7, 30.8], [77.2, 30.55], [77.6, 30.42], [78.1, 30.05], [78.6, 29.75], [79.3, 29.35], [80.1, 29.0], [80.6, 28.85]];
const H_KOSALA: Pt[] = [[80.6, 28.85], [81.5, 28.35], [82.4, 27.95], [83.3, 27.72], [83.5, 27.68]];
const H_MALLA: Pt[] = [[83.5, 27.68], [84.2, 27.55]];
const H_VAJJI: Pt[] = [[84.2, 27.55], [85.0, 27.35], [85.8, 27.05], [86.6, 26.9], [87.2, 26.83]];
const H_PURNIA: Pt[] = [[87.2, 26.83], [88.1, 26.75]];
const H_NBENGAL: Pt[] = [[88.1, 26.75], [88.9, 26.8]];

// ---------------------------------------------------------------- the Ganges plain

// Kurukshetra and the doab. the south edge leaves Mathura's Surasena country outside
const KURU_W: Pt[] = [[76.7, 30.8], [76.35, 30.35], [76.15, 29.9], [76.05, 29.35], [76.2, 28.8], [76.45, 28.3], [76.6, 28.05]];
const KURU_S: Pt[] = [[76.6, 28.05], [77.2, 27.9], [77.9, 27.7], [78.6, 27.35], [79.02, 26.78], [79.5, 26.45], [79.75, 26.12], [80.15, 25.95]];
const PANCH_VATSA: Pt[] = [[80.15, 25.95], [80.35, 26.47]];
// Kosala's western edge, near the Gomti
const KOS_W: Pt[] = [[80.35, 26.47], [80.62, 27.0], [80.68, 27.6], [80.55, 28.2], [80.6, 28.85]];

// the Ganges from Kanpur down past Prayaga to Mirzapur
const GANGA_KV: Pt[] = [[80.35, 26.47], [80.85, 26.1], [81.2, 25.85], [81.55, 25.55], [81.88, 25.43], [82.3, 25.25]];
const GANGA_KASHI_W: Pt[] = [[82.3, 25.25], [82.57, 25.15]];
// Kashi, the country around Varanasi, against Kosala proper
const KOS_KASHI: Pt[] = [[82.3, 25.25], [82.6, 25.75], [83.0, 26.1], [83.5, 26.3]];
// Kosala against the Malla republics
const KOS_E: Pt[] = [[83.5, 27.68], [83.5, 27.1], [83.45, 26.6], [83.5, 26.3]];
const GHAGHARA: Pt[] = [[83.5, 26.3], [83.9, 26.12], [84.3, 25.9], [84.65, 25.75]];
const GANGA_SARAN: Pt[] = [[84.65, 25.75], [84.88, 25.65]];
// the Son from its mouth upstream, Magadha's western edge
const SON_KASHI: Pt[] = [[84.88, 25.65], [84.68, 25.25], [84.45, 25.1]];
const SON_MAG: Pt[] = [[84.45, 25.1], [84.18, 24.9], [84.05, 24.65]];
const KASHI_S: Pt[] = [[84.45, 25.1], [84.1, 25.1], [83.5, 25.0], [82.9, 24.95], [82.57, 25.15]];
// Vatsa reached a little way south of the Yamuna around Kausambi
const VATSA_S: Pt[] = [[80.15, 25.95], [80.3, 25.4], [80.9, 25.05], [81.6, 24.95], [82.2, 25.0], [82.57, 25.15]];

const GANGA_MAG: Pt[] = [[84.88, 25.65], [85.2, 25.67]];
const GANGA_MAG_VAJJI: Pt[] = [[85.2, 25.67], [85.6, 25.5], [86.0, 25.42], [86.47, 25.38], [86.85, 25.3]];
const GANGA_ANGA_VAJJI: Pt[] = [[86.85, 25.3], [87.25, 25.33]];
const GANGA_ANGA_E: Pt[] = [[87.25, 25.33], [87.6, 25.22], [87.85, 25.05]];
// the Champa river, the old line between Magadha and Anga
const MAG_ANGA: Pt[] = [[86.85, 25.3], [86.8, 24.9], [86.6, 24.6]];
// the edge of the Chota Nagpur hills
const MAG_S: Pt[] = [[86.6, 24.6], [86.0, 24.45], [85.3, 24.3], [84.5, 24.4], [84.05, 24.65]];
const ANGA_E: Pt[] = [[87.85, 25.05], [87.75, 24.6], [87.35, 24.3]];
const ANGA_S: Pt[] = [[87.35, 24.3], [86.9, 24.35], [86.6, 24.6]];
// the Gandak, from its mouth opposite Patna up to the hills
const GANDAK: Pt[] = [[85.2, 25.67], [85.1, 25.85], [84.98, 26.05], [84.85, 26.3], [84.45, 26.5], [84.1, 27.1], [84.2, 27.55]];
const KOSI: Pt[] = [[87.2, 26.83], [87.2, 26.2], [87.25, 25.8], [87.25, 25.33]];

// Avanti, the Malwa plateau, down to Mahishmati on the Narmada
const AV_W: Pt[] = [[74.6, 24.0], [74.3, 23.3], [74.15, 22.8], [74.4, 22.3], [74.9, 21.95]];
const AV_S: Pt[] = [[74.9, 21.95], [75.58, 22.05], [76.5, 22.25], [77.7, 22.75]];
const AV_E: Pt[] = [[77.7, 22.75], [77.9, 23.0], [78.0, 23.6], [77.5, 24.0]];
const AV_N: Pt[] = [[77.5, 24.0], [76.8, 24.3], [75.9, 24.6], [75.0, 24.6], [74.6, 24.0]];

// the empires' southern and western edges in the north
const NANDA_W: Pt[] = [[76.6, 28.05], [76.2, 27.5], [75.8, 26.9], [75.6, 26.2], [75.2, 25.4], [74.8, 24.7], [74.6, 24.0]];
const NARMADA_E: Pt[] = [[77.7, 22.75], [78.6, 22.95], [79.95, 23.15]];
const KAIMUR: Pt[] = [[79.95, 23.15], [80.7, 23.6], [81.6, 24.1], [82.5, 24.35], [83.0, 24.5], [83.6, 24.5], [84.05, 24.65]];

// ---------------------------------------------------------------- Bengal and Kalinga

const BENGAL_W: Pt[] = [[87.35, 24.3], [87.2, 23.7], [87.0, 23.1], [86.9, 22.5], [86.6, 22.0], [86.4, 21.55], [86.4, 21.15]];
const SEA_BENGAL: Pt[] = [[87.2, 21.1], [88.0, 21.3], [89.3, 21.7]];
const DELTA_E: Pt[] = [[89.3, 21.7], [89.4, 22.8], [89.7, 23.85]];
const PADMA: Pt[] = [[89.7, 23.85], [89.2, 24.1], [88.6, 24.37], [88.3, 24.45]];
const MAHANANDA: Pt[] = [[88.3, 24.45], [88.05, 25.0], [88.1, 25.5], [88.15, 26.2], [88.1, 26.75]];
// north Bengal, Pundravardhana, out to the Karatoya and the Jamuna
const BENG_E: Pt[] = [[88.9, 26.8], [89.3, 26.2], [89.5, 25.5], [89.6, 24.8], [89.7, 24.0], [89.7, 23.85]];
// Kalinga's inland edge, from the sea off the Baitarani round to the sea off the Nagavali
const K_IN: Pt[] = [[87.2, 21.1], [86.4, 21.15], [85.9, 21.0], [85.4, 20.7], [85.0, 20.35], [84.6, 19.95], [84.3, 19.5], [83.95, 18.95], [83.55, 18.45], [83.95, 18.2], [84.3, 18.0]];
const KAL_SEA: Pt[] = [[84.3, 18.0], [85.5, 18.9], [86.8, 19.8], [87.4, 20.6]];

// ---------------------------------------------------------------- the north-west

const PUNJ_N: Pt[] = [[76.7, 30.8], [76.3, 31.3], [75.7, 32.1], [75.0, 32.6], [74.0, 33.2], [73.4, 33.8], [72.9, 34.4], [72.3, 34.85], [71.5, 34.6], [71.1, 34.1]];
// the Peshawar valley and the Indus lands, west edge along the Sulaiman and Kirthar hills
const INDUS_W: Pt[] = [[71.1, 34.1], [71.3, 33.5], [70.6, 33.0], [70.4, 31.8], [70.2, 30.0], [69.6, 28.8], [68.3, 28.3], [67.9, 27.0], [67.6, 26.0], [67.3, 25.0], [66.9, 24.8]];
const SINDH_SEA: Pt[] = [[66.9, 24.8], [66.6, 24.3], [67.5, 23.2], [68.2, 23.6]];
// the desert edge, from the Rann of Kutch up to Haryana
const THAR_E: Pt[] = [[68.2, 23.6], [68.8, 24.2], [69.6, 24.3], [70.0, 24.6], [69.8, 25.6], [69.5, 26.6], [69.5, 27.4], [70.2, 28.0], [70.9, 28.6], [71.7, 29.25], [72.9, 29.6], [74.0, 29.85], [75.0, 29.6], [76.05, 29.35]];
// what Seleucus ceded: Arachosia, the Kabul valley and eastern Gedrosia
const GEDROSIA_W: Pt[] = [[64.5, 25.0], [64.6, 26.2], [65.0, 27.5], [64.8, 29.2], [64.6, 30.2], [64.3, 31.3], [64.6, 32.4], [65.5, 33.4], [66.8, 34.3], [67.6, 34.9]];
// the Hindu Kush crest, then round Kashmir and back to the foothills
const HINDU_KUSH: Pt[] = [[67.6, 34.9], [68.5, 35.3], [69.6, 35.6], [70.6, 35.4], [71.5, 35.3], [72.4, 35.2], [73.3, 35.0], [74.0, 34.75], [74.8, 34.65], [75.6, 34.2], [75.4, 33.7], [75.2, 33.3], [75.5, 32.6], [75.7, 32.1], [76.3, 31.3], [76.7, 30.8]];
// the Maurya south, just beyond Ashoka's southernmost edicts in Karnataka and Andhra
const EAST_SEA: Pt[] = [[84.3, 18.0], [83.0, 16.9], [82.0, 15.9], [81.0, 15.1], [80.6, 15.05]];
const MAUR_S: Pt[] = [[80.6, 15.05], [80.0, 15.05], [79.3, 15.0], [78.4, 14.6], [77.6, 14.35], [76.9, 14.15], [76.0, 14.0], [75.0, 14.1], [74.2, 14.2]];
const WEST_SEA: Pt[] = [[74.2, 14.2], [73.2, 16.0], [72.5, 18.5], [72.3, 20.2], [71.0, 20.3], [69.5, 21.2], [68.7, 22.2], [67.5, 23.2], [66.0, 24.3], [64.5, 25.0]];

// ---------------------------------------------------------------- the Deccan and the west

// the Satpura crest, from the sea off Daman
const NDECCAN: Pt[] = [[72.4, 20.55], [72.9, 20.5], [73.5, 20.75], [74.2, 21.05], [74.7, 21.45], [75.5, 21.6], [76.3, 21.65], [76.9, 21.5]];
const SATA_E1: Pt[] = [[76.9, 21.5], [76.8, 20.6], [77.4, 19.5], [77.5, 18.5], [77.0, 17.4], [76.2, 16.9], [75.3, 16.6], [74.6, 16.5], [74.0, 16.55], [73.0, 16.6]];
// the Kshaharata satraps' Deccan holdings: the north Konkan, Nashik, Junnar and Karle
const KSH_SATA: Pt[] = [[74.7, 21.45], [74.4, 21.0], [74.6, 20.2], [74.6, 19.3], [74.0, 18.5], [73.3, 18.35], [72.7, 18.3]];
const SATA3_NE: Pt[] = [[76.9, 21.5], [77.8, 21.75], [78.9, 21.85], [79.8, 21.75], [80.6, 21.4]];
const SATA3_E: Pt[] = [[80.6, 21.4], [80.7, 20.5], [81.0, 19.4], [81.4, 18.2], [81.9, 17.6], [82.5, 17.35], [83.0, 17.0]];
const SATA3_SEA_E: Pt[] = [[83.0, 17.0], [82.5, 16.4], [81.5, 15.6], [80.6, 15.3]];
const SATA3_S: Pt[] = [[80.6, 15.3], [80.0, 15.3], [79.3, 15.2], [78.3, 14.9], [77.5, 14.7], [76.5, 14.4], [75.6, 14.2], [74.9, 14.0], [74.2, 14.0]];
const SATA3_SEA_W: Pt[] = [[74.2, 14.0], [73.2, 16.0], [72.5, 18.3], [72.3, 19.5]];

// the satraps' north edge, south of the Great Rann and the Aravallis
const WS_N: Pt[] = [[67.9, 23.0], [68.2, 23.6], [68.7, 23.95], [69.5, 24.0], [70.5, 24.05], [71.2, 24.2], [72.0, 24.4], [72.7, 24.6], [73.7, 24.6], [74.6, 24.7], [75.4, 24.75], [76.9, 24.8]];
// west Malwa against east Malwa, between Ujjayini and Vidisha
const MALWA_SPLIT: Pt[] = [[76.9, 24.8], [76.8, 24.2], [76.75, 23.5], [76.9, 22.8], [77.0, 22.4]];
const WS_SE: Pt[] = [[77.0, 22.4], [76.3, 21.65]];
const WS_SEA: Pt[] = [[72.4, 20.55], [71.0, 20.3], [69.5, 21.2], [68.7, 22.2], [67.9, 23.0]];
// the neck of the Saurashtra peninsula, gulf head to gulf head
const SAUR_NECK: Pt[] = [[72.35, 22.1], [72.2, 22.35], [71.7, 22.6], [71.1, 22.85], [70.6, 22.9], [70.2, 22.85]];
const KUTCH_GULF: Pt[] = [[70.2, 22.85], [69.6, 22.65], [68.8, 22.6], [67.9, 23.0]];

// ---------------------------------------------------------------- the Gupta edges

// roughly the Yamuna, leaving the republics of Haryana and Rajasthan as tributaries
const YAMUNA_W: Pt[] = [[76.9, 24.8], [77.3, 25.4], [77.7, 26.0], [77.9, 26.6], [77.6, 27.0], [77.45, 27.5], [77.35, 28.0], [77.25, 28.6], [77.15, 29.4], [77.35, 30.0], [77.6, 30.42]];
// down to the Subarnarekha, leaving Odisha out
const GUPTA_SE: Pt[] = [[87.35, 24.3], [87.2, 23.7], [87.0, 23.1], [86.9, 22.5], [87.3, 21.9], [87.6, 21.5]];
const GUPTA_CORE_W: Pt[] = [[84.05, 24.65], [83.5, 24.9], [82.9, 24.95], [82.57, 25.15], [82.2, 25.0], [81.6, 25.1], [81.3, 25.4], [81.3, 25.9], [81.4, 26.5], [81.6, 27.1], [81.5, 28.35]];
const GUPTA1_N: Pt[] = [[81.6, 27.1], [82.6, 27.05], [83.3, 26.6], [83.9, 26.12], [84.3, 25.9], [84.65, 25.75]];

// ---------------------------------------------------------------- the far south

// the Penner, then down the hills to the Ponnaiyar
const PALLAVA_N: Pt[] = [[80.6, 14.6], [79.9, 14.55], [79.3, 14.4], [78.8, 14.0], [78.6, 13.4], [78.55, 12.75], [78.85, 12.2]];
// the Ponnaiyar (South Pennar), the old line between Tondaimandalam and the Chola country
const PONN: Pt[] = [[78.85, 12.2], [79.2, 11.97], [79.5, 11.85], [79.78, 11.75], [80.2, 11.7]];
// the Chola west edge, toward the Kongu country
const CHOLA_W: Pt[] = [[79.2, 11.97], [78.75, 11.75], [78.35, 11.3], [78.3, 10.9], [78.3, 10.55]];
// the southern Vellar, the old line between Chola and Pandya
const CHOLA_S: Pt[] = [[79.25, 10.05], [78.8, 10.3], [78.3, 10.55]];
const CHOLA_SEA: Pt[] = [[80.2, 11.7], [80.4, 11.0], [80.3, 10.4], [80.0, 10.15], [79.6, 10.1], [79.25, 10.05]];
const KAVERI: Pt[] = [[79.85, 11.14], [79.5, 11.0], [79.15, 10.88], [78.69, 10.84], [78.3, 10.9]];
// the Palani hills, then across Kerala south of Muziris: Nelcynda was Pandyan
const PANDYA_N: Pt[] = [[78.3, 10.55], [77.8, 10.4], [77.3, 10.25], [77.15, 9.75], [76.25, 9.75]];
// keeps east of Rameswaram island and west of Mannar
const PANDYA_SEA: Pt[] = [[76.25, 9.75], [75.9, 9.75], [76.2, 8.5], [77.0, 7.6], [78.5, 8.0], [79.3, 8.6], [79.5, 9.15], [79.5, 9.6], [79.4, 9.95], [79.25, 10.05]];
// the Western Ghats crest down to the cape, the Tamil side of the Pandya country
const PANDYA_GHATS: Pt[] = [[77.15, 9.75], [77.2, 9.0], [77.3, 8.5], [77.45, 8.2], [77.5, 7.9]];
const CHERA_N: Pt[] = [[78.35, 11.3], [78.1, 11.55], [77.6, 11.65], [76.9, 11.75], [76.3, 11.65], [75.8, 12.0], [75.2, 12.15], [74.8, 12.1]];
const CHERA_SEA: Pt[] = [[74.8, 12.1], [75.3, 10.8], [75.9, 9.75], [76.25, 9.75]];

// ---------------------------------------------------------------- outlines

const R_KURU = ring(H_KURU, rev(KOS_W), rev(PANCH_VATSA), rev(KURU_S), rev(KURU_W));
const R_KOSALA = ring(KOS_W, H_KOSALA, KOS_E, rev(KOS_KASHI), rev(GANGA_KV));
const R_KOSALA_KASHI = ring(KOS_W, H_KOSALA, KOS_E, GHAGHARA, GANGA_SARAN, SON_KASHI, KASHI_S, rev(GANGA_KASHI_W), rev(GANGA_KV));
const R_VATSA = ring(rev(PANCH_VATSA), VATSA_S, rev(GANGA_KASHI_W), rev(GANGA_KV));
const R_AVANTI = ring(AV_W, AV_S, AV_E, AV_N);
const R_VAJJI = ring(GANDAK, H_VAJJI, KOSI, rev(GANGA_ANGA_VAJJI), rev(GANGA_MAG_VAJJI));
const R_MAGADHA = ring(GANGA_MAG, GANGA_MAG_VAJJI, MAG_ANGA, MAG_S, rev(SON_MAG), rev(SON_KASHI));
const R_MAGADHA_ANGA = ring(GANGA_MAG, GANGA_MAG_VAJJI, GANGA_ANGA_VAJJI, GANGA_ANGA_E, ANGA_E, ANGA_S, MAG_S, rev(SON_MAG), rev(SON_KASHI));
// Magadha with Anga and Kashi, before the Vajji war is won
const R_MAGADHA_KASHI = ring(KOS_KASHI, GHAGHARA, GANGA_SARAN, GANGA_MAG, GANGA_MAG_VAJJI, GANGA_ANGA_VAJJI, GANGA_ANGA_E, ANGA_E, ANGA_S, MAG_S, rev(SON_MAG), KASHI_S, rev(GANGA_KASHI_W));
// Magadha with Anga, Kashi and the Vajji lands. the Malla country west of the Gandak stays out
const R_MAGADHA_3 = ring(KOS_KASHI, GHAGHARA, GANGA_SARAN, GANGA_MAG, GANDAK, H_VAJJI, KOSI, GANGA_ANGA_E, ANGA_E, ANGA_S, MAG_S, rev(SON_MAG), KASHI_S, rev(GANGA_KASHI_W));
// the whole middle Ganges, Kosala to Anga
const R_MAGADHA_4 = ring(KOS_W, H_KOSALA, H_MALLA, H_VAJJI, KOSI, GANGA_ANGA_E, ANGA_E, ANGA_S, MAG_S, rev(SON_MAG), KASHI_S, rev(VATSA_S), PANCH_VATSA);

const NANDA_SOUTH: Pt[][] = [NANDA_W, AV_W, AV_S, NARMADA_E, KAIMUR, rev(MAG_S), rev(ANGA_S), BENGAL_W];
const NANDA_NORTH: Pt[][] = [rev(H_PURNIA), rev(H_VAJJI), rev(H_MALLA), rev(H_KOSALA), rev(H_KURU)];
// the Ganges plain from Kurukshetra to the delta, with Malwa. no north Bengal
const R_NANDA = ring(...NANDA_SOUTH, [[87.2, 21.1]], SEA_BENGAL, DELTA_E, PADMA, MAHANANDA, ...NANDA_NORTH, KURU_W);
const R_NANDA_KALINGA = ring(...NANDA_SOUTH, K_IN.slice(2), KAL_SEA, [[87.2, 21.1]], SEA_BENGAL, DELTA_E, PADMA, MAHANANDA, ...NANDA_NORTH, KURU_W);
const R_KALINGA = ring(K_IN, KAL_SEA);
// with the Punjab, Gandhara and Sindh, once Alexander's officers had gone
const R_MAURYA_2 = ring(PUNJ_N, INDUS_W, SINDH_SEA, THAR_E, KURU_W.slice(3), ...NANDA_SOUTH, [[87.2, 21.1]], SEA_BENGAL, DELTA_E, PADMA, MAHANANDA, ...NANDA_NORTH);
const MAURYA_NORTH: Pt[][] = [GEDROSIA_W, HINDU_KUSH, H_KURU, H_KOSALA, H_MALLA, H_VAJJI, H_PURNIA, H_NBENGAL, BENG_E, rev(DELTA_E), rev(SEA_BENGAL)];
const R_MAURYA_3 = ring(...MAURYA_NORTH, K_IN, EAST_SEA, MAUR_S, WEST_SEA);
const R_MAURYA_4 = ring(...MAURYA_NORTH, rev(KAL_SEA), EAST_SEA, MAUR_S, WEST_SEA);
// after Ashoka: the plains from Kurukshetra to north Bengal, and Malwa
const R_MAURYA_5 = ring(KURU_W, ...NANDA_SOUTH, [[87.2, 21.1]], SEA_BENGAL, DELTA_E, rev(BENG_E), rev(H_NBENGAL), ...NANDA_NORTH);

const SHUNGA_W: Pt[] = [[77.7, 22.75], [77.3, 23.3], [77.3, 23.9], [77.5, 24.4], [78.0, 25.0], [78.6, 25.4], [79.4, 25.75], [80.15, 25.95], [80.35, 26.47]];
const R_SHUNGA = ring(KOS_W, H_KOSALA, H_MALLA, H_VAJJI, KOSI, GANGA_ANGA_E, ANGA_E, ANGA_S, MAG_S, rev(KAIMUR), rev(NARMADA_E), SHUNGA_W);

const R_SATA_1 = ring(NDECCAN, SATA_E1, [[72.5, 17.6], [72.3, 19.5]]);
const R_SATA_2 = ring(NDECCAN.slice(4), SATA_E1, [[72.5, 17.6]], rev(KSH_SATA));
const R_SATA_3 = ring(NDECCAN, SATA3_NE, SATA3_E, SATA3_SEA_E, SATA3_S, SATA3_SEA_W);
const R_WS_1 = ring(WS_N, MALWA_SPLIT, WS_SE, rev(NDECCAN.slice(4, 7)), KSH_SATA, [[72.3, 19.5]], WS_SEA);
// Gujarat, Kutch and west Malwa down to the Satpuras
const R_WS_CORE = ring(WS_N, MALWA_SPLIT, WS_SE, rev(NDECCAN.slice(0, 7)), WS_SEA);
// Rudradaman's claims to the lower Indus and the north Konkan
const OUT_SINDH = ring([[66.9, 24.8], [67.3, 25.0], [67.6, 26.0], [68.2, 26.5], [69.0, 26.3], [69.3, 25.5], [69.6, 24.3], [68.8, 24.2]], rev(SINDH_SEA));
const OUT_APARANTA = ring([[72.4, 20.55], [72.9, 20.5], [73.6, 19.8], [73.6, 18.8], [73.4, 17.5], [72.8, 17.5]]);

const GUPTA_NORTH: Pt[][] = [H_KURU.slice(2), H_KOSALA, H_MALLA, H_VAJJI, H_PURNIA, H_NBENGAL, BENG_E, rev(DELTA_E), [[88.0, 21.3]], rev(GUPTA_SE), ANGA_S, MAG_S, rev(KAIMUR), rev(NARMADA_E)];
const R_GUPTA_1 = ring(GUPTA1_N, GANGA_SARAN, GANGA_MAG, GANGA_MAG_VAJJI, MAG_ANGA, MAG_S, GUPTA_CORE_W.slice(0, -1));
const R_GUPTA_2 = ring(...GUPTA_NORTH, [[77.0, 22.4]], rev(MALWA_SPLIT), YAMUNA_W);
const R_GUPTA_3 = ring(...GUPTA_NORTH, WS_SE, rev(NDECCAN.slice(0, 7)), WS_SEA, WS_N, YAMUNA_W);
const R_GUPTA_4 = ring(...GUPTA_NORTH, WS_SE, rev(NDECCAN.slice(0, 7)), SAUR_NECK, KUTCH_GULF, WS_N, YAMUNA_W);
const R_GUPTA_5 = ring(H_KOSALA.slice(1), H_MALLA, H_VAJJI, H_PURNIA, H_NBENGAL, BENG_E, rev(DELTA_E), [[88.0, 21.3]], rev(GUPTA_SE), ANGA_S, MAG_S, GUPTA_CORE_W);
// Samudragupta's tributaries: the republics of Haryana, Rajasthan and the Punjab
const OUT_REPUBLICS = ring(rev(YAMUNA_W), [[75.4, 24.75], [74.6, 24.7], [74.0, 25.5], [73.6, 26.5], [73.4, 27.5], [73.8, 28.6], [74.0, 29.9], [74.6, 30.92], [75.0, 31.15], [74.5, 31.6], [74.0, 32.4], [74.5, 32.9], [75.3, 32.6], [75.7, 32.1], [76.3, 31.3], [76.7, 30.8], [77.2, 30.55]]);
// and the frontier kings of Samatata, Kamarupa and Nepala
const OUT_SAMATATA = ring([[89.7, 24.0], [90.6, 24.3], [91.4, 24.1], [91.9, 23.2], [91.8, 22.4], [91.3, 21.9], [90.3, 21.8]], [[89.4, 22.8], [89.7, 23.85]]);
const OUT_NEPALA = ring([[84.9, 27.45], [85.0, 27.9], [85.7, 27.95], [86.0, 27.5], [85.5, 27.25]]);
const OUT_SAURASHTRA = ring(SAUR_NECK, [[69.6, 22.65], [69.0, 22.55], [68.7, 22.4], [68.7, 22.2], [69.5, 21.2], [71.0, 20.3], [72.0, 21.0]]);

const R_VAKATAKA = ring([[75.3, 20.8], [75.9, 21.2], [76.5, 21.55], [77.0, 21.95], [77.6, 22.25], [78.5, 22.4], [79.5, 22.45], [80.5, 22.25], [80.9, 21.7], [80.7, 20.7], [80.3, 19.8], [79.9, 19.1], [79.0, 19.3], [78.0, 19.4], [77.3, 19.6], [76.5, 19.8], [75.7, 20.1], [75.3, 20.4]]);
const R_KADAMBA = ring([[73.4, 15.9], [74.2, 15.95], [74.6, 16.1], [75.4, 15.9], [76.0, 15.2], [76.0, 14.4], [75.6, 13.8], [75.0, 13.5], [74.85, 13.4], [74.3, 13.4], [73.6, 15.0]]);
const R_IKSHVAKU = ring([[78.9, 16.9], [79.6, 17.1], [80.4, 17.0], [80.9, 16.7], [81.3, 16.45], [81.8, 16.0], [81.0, 15.4], [80.2, 15.8], [79.4, 15.9], [78.9, 16.3]]);
const R_PALLAVA_1 = ring(PALLAVA_N, PONN, [[80.6, 12.8]]);
const R_PALLAVA_2 = ring(PALLAVA_N, CHOLA_W.slice(1, 4), rev(KAVERI), [[80.3, 11.1], [80.6, 12.8]]);
const R_CHOLA = ring(PONN.slice(1), CHOLA_SEA, CHOLA_S, rev(CHOLA_W));
const R_PANDYA = ring(PANDYA_N, PANDYA_SEA, CHOLA_S);
const R_PANDYA_TAMIL = ring(PANDYA_N.slice(0, 4), PANDYA_GHATS, [[78.5, 8.0], [79.3, 8.6], [79.5, 9.15], [79.5, 9.6], [79.4, 9.95]], CHOLA_S);
const R_CHERA = ring(rev(PANDYA_N), rev(CHOLA_W).slice(0, 3), CHERA_N, CHERA_SEA);
const R_KALABHRA = ring(PONN.slice(1), CHOLA_SEA.slice(0, 5), [[79.4, 9.95], [79.5, 9.6], [79.5, 9.15], [79.3, 8.6], [78.5, 8.0]], rev(PANDYA_GHATS), rev(PANDYA_N.slice(0, 4)), rev(CHOLA_W));
// what was left to them once Simhavishnu reached the Kaveri
const R_KALABHRA_SOUTH = ring(KAVERI, CHOLA_W.slice(3), PANDYA_N.slice(0, 4), PANDYA_GHATS, [[78.5, 8.0], [79.3, 8.6], [79.5, 9.15], [79.5, 9.6], [79.4, 9.95], [79.6, 10.1], [80.0, 10.15], [80.3, 10.4], [80.3, 11.1]]);

// Sri Lanka, kept off Rameswaram and the Indian shore across the Palk Strait
const R_LANKA_NORTH = ring([[79.6, 9.95], [80.4, 10.05], [81.0, 9.4], [81.6, 8.6], [81.9, 8.0], [81.3, 7.95], [80.9, 7.75], [80.4, 7.55], [79.85, 7.6], [79.5, 7.6], [79.55, 8.5], [79.65, 9.05], [79.65, 9.4]]);
const R_LANKA = ring([[79.6, 9.95], [80.4, 10.05], [81.0, 9.4], [81.6, 8.6], [82.1, 7.6], [82.1, 6.6], [81.5, 5.9], [80.5, 5.7], [79.7, 6.2], [79.55, 7.2], [79.55, 8.5], [79.65, 9.05], [79.65, 9.4]]);

const R_KAMARUPA = ring([[89.9, 26.0], [89.85, 26.6], [90.6, 26.85], [91.5, 26.85], [92.5, 26.95], [93.6, 27.1], [94.4, 27.0], [94.2, 26.5], [93.4, 26.0], [92.6, 25.9], [92.0, 25.95], [91.2, 25.9], [90.3, 25.85]]);
// between the Sutlej and the Yamuna
const R_YAUDHEYA = ring(YAMUNA_W.slice(7), [[77.2, 30.55], [76.7, 30.8], [76.53, 30.97], [75.85, 30.95], [74.95, 31.15], [74.6, 30.92], [74.0, 30.4], [74.3, 29.6], [75.0, 29.0], [75.7, 28.3], [76.4, 28.0], [77.0, 28.2]]);

// ---------------------------------------------------------------- polities

export const polities: WorldPolity[] = [
  {
    id: 'kuru-panchala',
    name: 'the Kuru and Panchala kingdoms',
    family: 'indian',
    kind: 'peoples',
    rank: 2,
    summary:
      'In the later Vedic texts the Kurus and their eastern neighbours the Panchalas sit at the centre of things. Their kings sponsored the great sacrifices, and Michael Witzel has argued that the Kuru kingdom was the first real state in South Asia. Nobody recorded their borders, so take this outline as the rough country of the Painted Grey Ware villages, which the Nanda kings absorbed in the 4th century BCE.',
    sources: [
      'Witzel, Early Sanskritization: Origins and Development of the Kuru State (1995)',
      'Shatapatha Brahmana',
      'Lal, Excavation at Hastinapura (Ancient India 10-11, 1955)',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [{ from: -1000, to: -346, rings: [R_KURU] }],
  },
  {
    id: 'magadha',
    name: 'Magadha',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    summary:
      "Magadha began as one of the sixteen great kingdoms of the Buddhist lists, ruled from the hill-ringed city of Rajagriha in south Bihar, and in about two centuries its kings absorbed nearly all the rest. Bimbisara took Anga, Ajatashatru broke the Vajji league and fortified the river crossing that became Pataliputra, and the Shishunaga kings ended the power of Avanti. All these dates hang on the Buddha's, which scholars still dispute by close to a century, so treat them as approximate.",
    sources: [
      'Digha Nikaya 16 (Mahaparinibbana Sutta)',
      'Pargiter, The Purana Text of the Dynasties of the Kali Age (1913)',
      'Raychaudhuri, Political History of Ancient India (1923)',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [
      { from: -600, to: -545, rings: [R_MAGADHA], note: 'Magadha proper, the hills and plains of south Bihar around Rajagriha.' },
      { from: -544, to: -485, rings: [R_MAGADHA_ANGA], note: 'Bimbisara takes Anga and its river port of Champa.' },
      { from: -484, to: -476, rings: [R_MAGADHA_KASHI], note: 'Ajatashatru takes Kashi from Kosala.' },
      {
        from: -475,
        to: -414,
        rings: [R_MAGADHA_3],
        note: "A few years after the Buddha's death, Ajatashatru takes the Vajji lands north of the Ganges.",
      },
      {
        from: -413,
        to: -346,
        rings: [R_MAGADHA_4, R_AVANTI],
        note: 'Under the Shishunaga kings Magadha holds Kosala, Vatsa and Avanti as well.',
      },
    ],
  },
  {
    id: 'kosala',
    name: 'Kosala',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    summary:
      "Kosala was Magadha's great rival in the Buddha's lifetime, ruled from Shravasti, and its king Pasenadi is one of the most vivid people in the Pali texts. It had already absorbed Kashi, the country around Varanasi, but lost it to Ajatashatru of Magadha, and after that Kosala slowly fades from our sources into Magadha's hands.",
    sources: [
      'Samyutta Nikaya 3 (Kosala Samyutta)',
      'Anguttara Nikaya',
      'Raychaudhuri, Political History of Ancient India (1923)',
    ],
    phases: [
      { from: -600, to: -485, rings: [R_KOSALA_KASHI], note: 'Kosala with Kashi and the holy city of Varanasi.' },
      { from: -484, to: -414, rings: [R_KOSALA], note: 'Kashi is lost to Magadha.' },
    ],
  },
  {
    id: 'vatsa',
    name: 'Vatsa',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Vatsa was the kingdom of Kausambi, on the Yamuna just above its meeting with the Ganges, and one of the four great powers of the Buddha\'s day. Its king Udayana became the hero of a whole cycle of love stories and plays, though of the real man we know very little. After him the kingdom drops out of sight, absorbed perhaps by Avanti and in the end by Magadha.',
    sources: ['Anguttara Nikaya', 'Bhasa, Svapnavasavadatta', 'Raychaudhuri, Political History of Ancient India (1923)'],
    phases: [{ from: -600, to: -414, rings: [R_VATSA] }],
  },
  {
    id: 'avanti',
    name: 'Avanti',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Avanti was the kingdom of the Malwa plateau, ruled from Ujjayini, and in the Buddha\'s time its king Pradyota was known as Chanda, the Fierce. Ujjayini sat where the roads from the Ganges plain met the roads to the western sea and the Deccan, which kept it rich for centuries. The Puranas say the Shishunaga kings of Magadha broke the power of Pradyota\'s line, around 400 BCE on the usual reckoning.',
    sources: [
      'Anguttara Nikaya',
      'Pargiter, The Purana Text of the Dynasties of the Kali Age (1913)',
      'Raychaudhuri, Political History of Ancient India (1923)',
    ],
    phases: [{ from: -600, to: -414, rings: [R_AVANTI] }],
  },
  {
    id: 'vajji',
    name: 'the Vajji league',
    family: 'indian',
    kind: 'confederation',
    rank: 3,
    summary:
      "The Vajji league north of the Ganges was a confederacy of clans, the Licchavis of Vaishali and the Videhas among them, who ran their affairs in an assembly. The Buddha admired it, and in the Pali account of his last days he says, with Ajatashatru's minister listening, that the Vajjis will prosper as long as they keep meeting in concord. Ajatashatru conquered them anyway, after a long war, soon after the Buddha's death.",
    sources: [
      'Digha Nikaya 16 (Mahaparinibbana Sutta)',
      'Raychaudhuri, Political History of Ancient India (1923)',
      'Thapar, Early India (2002)',
    ],
    phases: [{ from: -600, to: -476, rings: [R_VAJJI] }],
  },
  {
    id: 'nanda',
    name: 'the Nanda Empire',
    aka: 'the Gangaridae and the Prasii',
    family: 'indian',
    kind: 'empire',
    rank: 1,
    knownFrom: -326,
    summary:
      "The Nandas were the first kings to rule the whole Ganges plain, and the Puranas remember the founder, Mahapadma, as a low-born king who uprooted the old warrior houses. Alexander's soldiers heard of them on the Beas in 326 BCE, a king the Greeks call Agrammes or Xandrames with a vast army and thousands of elephants, and the report helped turn them back. Indian and Greek writers alike remember the last Nanda as enormously rich and much disliked, which made Chandragupta's work easier.",
    sources: [
      'Diodorus 17.93',
      'Curtius 9.2',
      'Plutarch, Alexander 62',
      'Pargiter, The Purana Text of the Dynasties of the Kali Age (1913)',
      'Hathigumpha inscription of Kharavela',
    ],
    phases: [{ from: -345, to: -323, rings: [R_NANDA_KALINGA] }],
  },
  {
    id: 'kalinga',
    name: 'Kalinga',
    aka: 'the Calingae',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -300,
    summary:
      "Kalinga was the kingdom of the Odisha coast, and Pliny, probably following Megasthenes's report from around 300 BCE, already knows the Calingae and their royal city. It seems to have slipped free when the Nandas fell and stayed independent until Ashoka conquered it in about 261 BCE. Ashoka's own edict says 150,000 people were carried off and 100,000 killed, with many more dying after, and that his remorse turned him to the dharma.",
    sources: ['Ashoka, Rock Edict XIII', 'Pliny, Natural History 6', 'Hathigumpha inscription of Kharavela'],
    phases: [{ from: -322, to: -262, rings: [R_KALINGA] }],
  },
  {
    id: 'maurya',
    name: 'the Maurya Empire',
    aka: 'the Prasii',
    family: 'indian',
    kind: 'empire',
    rank: 1,
    knownFrom: -305,
    summary:
      "Chandragupta Maurya took Pataliputra from the last Nanda king around 322 BCE, took over the north-west once Alexander's officers had gone, and in a treaty with Seleucus around 303 BCE gained the lands up to the Hindu Kush for 500 elephants. His grandson Ashoka ruled nearly the whole subcontinent and left us his own words, carved on rocks and pillars from Kandahar to Karnataka. Megasthenes, Seleucus's envoy, visited Pataliputra and wrote the account of India that Greek and Roman readers leaned on for centuries.",
    sources: [
      'Arrian, Indica',
      'Strabo 15.1',
      'Strabo 15.2.9',
      'Appian, Syrian Wars 55',
      'Justin 15.4',
      'Ashoka, Rock Edict XIII',
      'Thapar, Asoka and the Decline of the Mauryas (1961)',
    ],
    phases: [
      { from: -322, to: -317, rings: [R_NANDA], note: 'Chandragupta takes Pataliputra and the old Nanda kingdom, though not Kalinga.' },
      {
        from: -316,
        to: -304,
        rings: [R_MAURYA_2],
        note: "The Punjab, Gandhara and Sindh come over once Alexander's last officers leave India.",
      },
      {
        from: -303,
        to: -262,
        rings: [R_MAURYA_3],
        note: 'The treaty with Seleucus adds Arachosia and the Kabul valley, and Chandragupta or his son Bindusara carries the empire deep into the Deccan.',
      },
      { from: -261, to: -232, rings: [R_MAURYA_4], note: 'Ashoka conquers Kalinga in about 261 BCE.' },
      {
        from: -231,
        to: -186,
        rings: [R_MAURYA_5],
        note: "After Ashoka's death the outer provinces drift away. Nobody recorded when, so this is a guess at the core that remained.",
      },
    ],
  },
  {
    id: 'shunga',
    name: 'the Shunga kingdom',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    summary:
      'In about 185 BCE the general Pushyamitra Shunga killed the last Maurya king during a review of the army and took the throne. His family held the middle Ganges and eastern Malwa for about a century, from Pataliputra and Vidisha, and fought off Greek raids from the north-west. The gateway of the stupa at Bharhut went up, its inscription says, in the reign of the Shungas.',
    sources: [
      'Bana, Harshacharita',
      'Kalidasa, Malavikagnimitram',
      'Patanjali, Mahabhashya',
      'Pargiter, The Purana Text of the Dynasties of the Kali Age (1913)',
    ],
    phases: [{ from: -185, to: -74, rings: [R_SHUNGA] }],
  },
  {
    id: 'kanva',
    name: 'the Kanva kingdom',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      'The Kanvas were Brahmin ministers who killed the last Shunga king, Devabhuti, around 73 BCE, and the Puranas give their four kings 45 years. We know almost nothing else about them, not even for certain where they ruled from, so the outline here is just Magadha, the heart of the old kingdom they inherited.',
    sources: [
      'Pargiter, The Purana Text of the Dynasties of the Kali Age (1913)',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [{ from: -73, to: -28, rings: [R_MAGADHA] }],
  },
  {
    id: 'mahameghavahana',
    name: 'Kalinga under the Mahameghavahanas',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      'After the Mauryas, Kalinga had its own kings again, and the greatest of them, Kharavela of the Mahameghavahana line, had a long account of his reign carved in a cave above Bhubaneswar, the Hathigumpha inscription. He was a Jain, and he boasts of raids as far as Magadha and the Tamil country and of bringing into his capital a canal first dug by a Nanda king. Most scholars place him in the 1st century BCE, but his dates are far from settled.',
    sources: ['Hathigumpha inscription of Kharavela', 'Singh, A History of Ancient and Early Medieval India (2008)'],
    phases: [{ from: -100, to: -1, rings: [R_KALINGA] }],
  },
  {
    id: 'satavahana',
    name: 'the Satavahana kingdom',
    family: 'indian',
    kind: 'kingdom',
    rank: 1,
    knownFrom: 50,
    summary:
      'The Satavahanas ruled the Deccan for about three centuries from Pratishthana on the upper Godavari, growing rich on the trade that ran down the passes to the western ports. Gautamiputra Satakarni won back the west from the Saka satraps in the 120s CE, though Rudradaman of the satraps later beat a Satavahana king twice. The Periplus and Ptolemy both knew of them, and their lead coins, some showing ships, turn up from Maharashtra to the Coromandel coast.',
    sources: [
      'Nashik cave inscription of Gautami Balashri',
      'Naneghat inscription of Naganika',
      'Periplus Maris Erythraei 51-52',
      'Ptolemy, Geography 7.1',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [
      {
        from: -100,
        to: 49,
        rings: [R_SATA_1],
        note: 'The early kings hold the western Deccan and the passes down to the Konkan ports.',
      },
      {
        from: 50,
        to: 124,
        rings: [R_SATA_2],
        note: 'Kshaharata satraps take the north Konkan and the country around Nashik and Pune.',
      },
      {
        from: 125,
        to: 224,
        rings: [R_SATA_3],
        note: 'Gautamiputra Satakarni wins back the west, and his successors rule from sea to sea.',
      },
    ],
  },
  {
    id: 'western-satraps',
    name: 'the Western Satraps',
    aka: 'Ariake',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 50,
    summary:
      "The Western Satraps were Sakas, kin of the Indo-Scythians, who held Gujarat and Malwa for more than three centuries, first under the Kshaharata line and then under Chashtana's family at Ujjayini. I've given them the Indian colour, because within a generation they bore Indian names, and Rudradaman's inscription at Junagadh of 150 CE is the earliest long inscription in Sanskrit we have. Chandragupta II of the Guptas ended the line around 400 CE.",
    sources: [
      'Junagadh inscription of Rudradaman',
      'Nashik cave inscriptions of Ushavadata',
      'Periplus Maris Erythraei 41',
      'Ptolemy, Geography 7.1',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [
      {
        from: 50,
        to: 124,
        rings: [R_WS_1],
        note: 'The Kshaharata line holds Gujarat, western Malwa, the north Konkan and the Nashik country.',
      },
      {
        from: 125,
        to: 169,
        rings: [R_WS_CORE],
        outer: [OUT_SINDH, OUT_APARANTA],
        note: "Chashtana's family rules from Ujjayini, and Rudradaman claims the lower Indus and the north Konkan too.",
      },
      { from: 170, to: 399, rings: [R_WS_CORE], note: 'Gujarat, Kutch and western Malwa, for more than two centuries.' },
    ],
  },
  {
    id: 'chola',
    name: 'the Chola kingdom',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 150,
    summary:
      'The Cholas held the Kaveri delta, the richest rice country in the south, with an inland capital at Uraiyur and a great port at Puhar. Ashoka names them among his independent southern neighbours, and the Tamil poems of the Sangam collections remember kings like Karikala, said to have embanked the Kaveri. After about 300 CE the old line sinks out of view for several centuries.',
    sources: [
      'Ashoka, Rock Edict II',
      'Ptolemy, Geography 7.1',
      'Pattinappalai',
      'Karashima, A Concise History of South India (2014)',
    ],
    phases: [{ from: -300, to: 299, rings: [R_CHOLA] }],
  },
  {
    id: 'chera',
    name: 'the Chera kingdom',
    aka: 'Cerobothra',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 50,
    summary:
      "The Cheras, Ashoka's Keralaputras, held the Kerala coast and, inland, the Kongu country around Karur, which Ptolemy calls the royal seat of Kerobothros. Their port of Muziris was where ships from Roman Egypt came on the monsoon to buy pepper, paying largely in gold and silver coin. Rock inscriptions at Pugalur, near Karur, name three generations of their kings.",
    sources: [
      'Ashoka, Rock Edict II',
      'Periplus Maris Erythraei 54',
      'Pliny, Natural History 6.104-105',
      'Ptolemy, Geography 7.1',
      'Mahadevan, Early Tamil Epigraphy (2003)',
    ],
    phases: [{ from: -300, to: 299, rings: [R_CHERA] }],
  },
  {
    id: 'pandya',
    name: 'the Pandya kingdom',
    aka: 'Pandaea, the kingdom of Pandion',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -300,
    summary:
      'The Pandyas ruled the far south from Madurai, and their pearl fisheries made them known early. Megasthenes heard of a kingdom called Pandaea ruled by women, Strabo reports an embassy from a king Pandion to Augustus, and the Periplus puts their power on both coasts, from Korkai to Nelcynda. The line fades in the Kalabhra years and returns under Kadungon around 590.',
    sources: [
      'Arrian, Indica 8',
      'Strabo 15.1.4',
      'Periplus Maris Erythraei 54-59',
      'Pliny, Natural History 6.105',
      'Ashoka, Rock Edict II',
      'Velvikudi copper plates',
    ],
    phases: [
      { from: -300, to: 299, rings: [R_PANDYA] },
      { from: 590, to: 600, rings: [R_PANDYA_TAMIL], note: 'Kadungon drives out the Kalabhras and the Pandyan kingdom rises again.' },
    ],
  },
  {
    id: 'kalabhra',
    name: 'the Kalabhras',
    family: 'indian',
    kind: 'peoples',
    rank: 3,
    summary:
      'Between about 300 and the late 6th century the old Chola and Pandya lines vanish, and the Tamil country was ruled by a people called the Kalabhras. Almost everything we know comes from their enemies, above all an 8th-century Pandyan grant that calls their king an evil usurper, so historians long spoke of a dark age. The same centuries saw Buddhist and Jain learning flourish, and some of the great Tamil works, the Tirukkural perhaps among them, may come from this time.',
    sources: [
      'Velvikudi copper plates',
      'Buddhadatta, Vinayavinicchaya',
      'Karashima, A Concise History of South India (2014)',
    ],
    phases: [
      { from: 300, to: 574, rings: [R_KALABHRA] },
      {
        from: 575,
        to: 589,
        rings: [R_KALABHRA_SOUTH],
        note: 'The Pallavas take the country north of the Kaveri, and the Kalabhras hold on in the far south.',
      },
    ],
  },
  {
    id: 'anuradhapura',
    name: 'the Anuradhapura kingdom',
    aka: 'Taprobane',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -325,
    summary:
      "Anuradhapura was Sri Lanka's royal city for some fourteen centuries. The island's chronicles trace its kings from Pandukabhaya, traditionally in 437 BCE, to Devanampiya Tissa, who they say received Buddhism from Ashoka's son Mahinda, though their earliest dates probably run several decades too early. The Greeks knew the island as Taprobane from Onesicritus, Alexander's helmsman, and Pliny describes an embassy its king sent to Claudius.",
    sources: [
      'Mahavamsa',
      'Dipavamsa',
      'Pliny, Natural History 6.81-91',
      'Ptolemy, Geography 7.4',
      'Coningham, Anuradhapura (1999)',
    ],
    phases: [
      {
        from: -437,
        to: -162,
        rings: [R_LANKA_NORTH],
        note: 'Kings at Anuradhapura hold the northern plains, while the south has rulers of its own.',
      },
      {
        from: -161,
        to: 600,
        rings: [R_LANKA],
        note: 'Dutthagamani of Ruhuna defeats Elara, a Tamil king from the Chola country, and rules the whole island.',
      },
    ],
  },
  {
    id: 'andhra-ikshvaku',
    name: 'the Ikshvakus of Vijayapuri',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      'The Ikshvakus took over the lower Krishna valley as Satavahana power broke up around 225, and ruled from Vijayapuri, a planned city in the valley at Nagarjunakonda. The kings performed the Vedic horse sacrifice, while the queens and princesses paid for most of the Buddhist monasteries. The whole city now lies under the Nagarjuna Sagar reservoir, with some of its monuments moved to an island and the hills above.',
    sources: ['Nagarjunakonda inscriptions', 'Singh, A History of Ancient and Early Medieval India (2008)'],
    phases: [{ from: 225, to: 320, rings: [R_IKSHVAKU] }],
  },
  {
    id: 'vakataka',
    name: 'the Vakataka kingdom',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    summary:
      "The Vakatakas ruled the northern Deccan from Vidarbha after the Satavahanas, in two branches, and were the Guptas' closest allies. Chandragupta II's daughter Prabhavatigupta married into the family and governed as regent for her young sons, and most of the painted caves at Ajanta were made under the last great Vakataka king, Harishena, in the later 5th century. After about 500 the dynasty disappears from the record.",
    sources: [
      'Poona copper plates of Prabhavatigupta',
      'Ajanta Cave 16 inscription of Varahadeva',
      'Bakker, The Vakatakas: An Essay in Hindu Iconology (1997)',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [{ from: 250, to: 500, rings: [R_VAKATAKA] }],
  },
  {
    id: 'kadamba',
    name: 'the Kadamba kingdom',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "The Kadambas were the first dynasty native to Karnataka, founded around 345 by Mayurasharma, a Brahmin who, his family's inscription at Talagunda says, took up the sword after a quarrel with a Pallava horseman at Kanchi. They ruled from Banavasi, married their daughters into the Gupta and Vakataka houses, and fell to the Chalukyas of Badami in the 6th century.",
    sources: ['Talagunda pillar inscription', 'Singh, A History of Ancient and Early Medieval India (2008)'],
    phases: [{ from: 345, to: 540, rings: [R_KADAMBA] }],
  },
  {
    id: 'pallava',
    name: 'the Pallava kingdom',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    summary:
      'The Pallavas ruled from Kanchi from the later 3rd century, when their first land grants were written in Prakrit. Samudragupta\'s inscription names Vishnugopa of Kanchi among the southern kings he captured and set free around 350. Under Simhavishnu, late in the 6th century, they pushed south to the Kaveri, and their great age of temple building was about to begin.',
    sources: [
      'Mayidavolu copper plates of Shivaskandavarman',
      'Allahabad pillar inscription of Samudragupta',
      'Karashima, A Concise History of South India (2014)',
    ],
    phases: [
      { from: 275, to: 574, rings: [R_PALLAVA_1], note: 'Kanchi and the country north to the Penner.' },
      { from: 575, to: 600, rings: [R_PALLAVA_2], note: 'Simhavishnu takes the Chola country down to the Kaveri.' },
    ],
  },
  {
    id: 'gupta',
    name: 'the Gupta Empire',
    family: 'indian',
    kind: 'empire',
    rank: 1,
    summary:
      'From Magadha the Guptas built the largest Indian state since the Mauryas. Samudragupta\'s long inscription on the Allahabad pillar lists the kings he uprooted, made tributary, or captured and let go, and his son Chandragupta II took Gujarat and Malwa from the Western Satraps; the Chinese pilgrim Faxian, there around 400 to 410, found the country peaceful and lightly governed. Hun invasions and ambitious governors broke it up in the early 6th century, and the imperial line ended around 550.',
    sources: [
      'Allahabad pillar inscription of Samudragupta',
      'Junagadh inscription of Skandagupta',
      'Faxian, Foguoji',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [
      {
        from: 320,
        to: 334,
        rings: [R_GUPTA_1],
        note: 'Chandragupta I holds Magadha and the Ganges valley up to Prayaga and Saketa.',
      },
      {
        from: 335,
        to: 399,
        rings: [R_GUPTA_2],
        outer: [OUT_REPUBLICS, OUT_SAMATATA, R_KAMARUPA, OUT_NEPALA],
        note: "Samudragupta's wars bring in the whole Ganges plain and central India, ringed by tributary republics and frontier kings.",
      },
      {
        from: 400,
        to: 479,
        rings: [R_GUPTA_3],
        note: 'Chandragupta II takes Gujarat and Malwa from the Western Satraps.',
      },
      {
        from: 480,
        to: 510,
        rings: [R_GUPTA_4],
        outer: [OUT_SAURASHTRA],
        note: 'The Maitraka governors of Saurashtra are already half independent.',
      },
      { from: 511, to: 550, rings: [R_GUPTA_5], note: 'With Malwa lost to the Huns, the Guptas hold only the east.' },
    ],
  },
  {
    id: 'kamarupa',
    name: 'Kamarupa',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "Kamarupa, the kingdom of the Brahmaputra valley in Assam, first appears in Samudragupta's inscription around 350 as a frontier state paying him tribute. Its Varman kings counted their line from Pushyavarman, who lived about then, and it lasted into the 7th century, when Bhaskaravarman was Harsha's ally and host to the pilgrim Xuanzang.",
    sources: [
      'Allahabad pillar inscription of Samudragupta',
      'Nidhanpur copper plates of Bhaskaravarman',
      'Xuanzang, Da Tang Xiyu Ji',
    ],
    phases: [{ from: 350, to: 600, rings: [R_KAMARUPA] }],
  },
  {
    id: 'yaudheya',
    name: 'the Yaudheya republic',
    family: 'indian',
    kind: 'confederation',
    rank: 3,
    summary:
      "The Yaudheyas were a warrior republic of the plains between the Sutlej and the Yamuna, and their coins read simply 'victory to the Yaudheya gana', the people in assembly. Rudradaman boasts of crushing them in 150 CE, and two centuries later they appear among the peoples who paid tribute to Samudragupta. For much of the time between, the Kushans held their country.",
    sources: [
      'Junagadh inscription of Rudradaman',
      'Allahabad pillar inscription of Samudragupta',
      'Allan, Catalogue of the Coins of Ancient India (1936)',
    ],
    phases: [
      { from: -150, to: 100, rings: [R_YAUDHEYA] },
      { from: 300, to: 375, rings: [R_YAUDHEYA], note: 'As Kushan power fades, the Yaudheya republic rises again.' },
    ],
  },
];

// ---------------------------------------------------------------- places

export const places: WorldPlace[] = [
  {
    id: 'pataliputra',
    at: [85.18, 25.6],
    names: [{ name: 'Pataliputra' }],
    spans: [[-485, null]],
    rank: 1,
    kind: 'city',
    modern: 'Patna, Bihar',
    note: "Magadha's capital from the 5th century BCE, Palibothra to Megasthenes, who describes its timber wall with 570 towers and 64 gates.",
    knownFrom: -300,
  },
  {
    id: 'rajagriha',
    at: [85.42, 25.03],
    names: [{ name: 'Rajagriha' }],
    spans: [[-600, null]],
    rank: 2,
    kind: 'city',
    modern: 'Rajgir, Bihar',
    note: "Magadha's first capital, ringed by hills and some 40 km of stone wall. Bimbisara gave the Buddha a bamboo grove here.",
  },
  {
    id: 'vaishali',
    at: [85.13, 25.99],
    names: [{ name: 'Vaishali' }],
    spans: [[-600, null]],
    rank: 2,
    kind: 'city',
    modern: 'Basarh, Bihar',
    note: 'The Licchavi capital, where the Buddha often stayed and where, a century after his death, the second Buddhist council met.',
  },
  {
    id: 'kausambi',
    at: [81.39, 25.34],
    names: [{ name: 'Kausambi' }],
    spans: [[-800, null]],
    rank: 2,
    kind: 'city',
    modern: 'Kosam, Uttar Pradesh',
    note: "Vatsa's capital on the Yamuna, inside huge earth ramparts. The Ashokan pillar now at Allahabad, later inscribed for Samudragupta, probably stood here first.",
  },
  {
    id: 'varanasi',
    at: [83.03, 25.33],
    names: [{ name: 'Varanasi' }],
    spans: [[-800, null]],
    rank: 2,
    kind: 'city',
    modern: 'Varanasi, Uttar Pradesh',
    note: 'The holy city of Kashi on the Ganges. The Buddha preached his first sermon in the deer park at Sarnath, just outside it.',
  },
  {
    id: 'ujjayini',
    at: [75.78, 23.18],
    names: [{ name: 'Ujjayini' }],
    spans: [[-750, null]],
    rank: 1,
    kind: 'city',
    modern: 'Ujjain, Madhya Pradesh',
    note: "Avanti's capital, where the roads of western India met. The Periplus and Ptolemy call it Ozene, and Ptolemy makes it the seat of Tiastanes, the satrap Chashtana.",
    knownFrom: 50,
  },
  {
    id: 'vidisha',
    at: [77.79, 23.54],
    names: [{ name: 'Vidisha' }],
    spans: [[-600, null]],
    rank: 2,
    kind: 'city',
    modern: 'Besnagar, near Vidisha, Madhya Pradesh',
    note: 'A rich trading city on the Betwa, where around 110 BCE Heliodorus, envoy of the Greek king Antialcidas, set up a pillar to the god Vasudeva.',
  },
  {
    id: 'sanchi',
    at: [77.74, 23.48],
    names: [{ name: 'Sanchi' }],
    spans: [[-260, null]],
    rank: 3,
    kind: 'sanctuary',
    modern: 'Sanchi, Madhya Pradesh',
    note: 'A hilltop monastery whose great stupa Ashoka founded. Its carved gateways went up around the turn of the era, and its inscriptions call the place Kakanada.',
  },
  {
    id: 'mathura',
    at: [77.67, 27.49],
    names: [{ name: 'Mathura' }],
    spans: [[-600, null]],
    rank: 1,
    kind: 'city',
    modern: 'Mathura, Uttar Pradesh',
    note: 'The Methora of Megasthenes on the Yamuna, later a Kushan capital where sculptors carved some of the earliest images of the Buddha.',
    knownFrom: -300,
  },
  {
    id: 'saketa',
    at: [82.2, 26.8],
    names: [
      { name: 'Saketa' },
      { name: 'Ayodhya', from: 436, note: "A Gupta inscription of 436 CE calls the city Ayodhya, the name of Rama's capital in the Ramayana." },
    ],
    spans: [[-600, null]],
    rank: 2,
    kind: 'city',
    modern: 'Ayodhya, Uttar Pradesh',
    note: "Kosala's second city, on the Sarayu. Patanjali, in the 2nd century BCE, mentions a Greek siege of it.",
  },
  {
    id: 'kanyakubja',
    at: [79.92, 27.06],
    names: [{ name: 'Kanyakubja' }],
    spans: [[-600, null]],
    rank: 3,
    kind: 'city',
    modern: 'Kannauj, Uttar Pradesh',
    note: 'An old Panchala city on the Ganges. Its great days as the capital of northern India came later, under the Maukharis and Harsha.',
  },
  {
    id: 'pratishthana',
    at: [75.38, 19.48],
    names: [{ name: 'Pratishthana' }],
    spans: [[-400, null]],
    rank: 1,
    kind: 'city',
    modern: 'Paithan, Maharashtra',
    note: 'The Satavahana capital on the Godavari, Paithana in the Periplus. Ptolemy calls it Baithana, seat of Siriptolemaios, that is, Sri Pulumavi.',
    knownFrom: 50,
  },
  {
    id: 'barygaza',
    at: [72.98, 21.7],
    names: [{ name: 'Barygaza' }],
    spans: [[-500, null]],
    rank: 1,
    kind: 'port',
    modern: 'Bharuch, Gujarat',
    note: 'Bharukachchha to its own people, the great port of the Narmada estuary. The Periplus says ships needed local pilots to get upriver through the fierce tides.',
    knownFrom: -20,
  },
  {
    id: 'barbarikon',
    at: [67.52, 24.75],
    names: [{ name: 'Barbarikon' }],
    spans: [[-100, null]],
    rank: 2,
    kind: 'port',
    modern: 'probably Banbhore, near Karachi, Pakistan (site uncertain)',
    note: 'The port at the mouth of the Indus in the Periplus, where cargoes were unloaded and carried upriver to the capital, Minnagara, then held by quarrelling Parthian princes.',
    knownFrom: 50,
  },
  {
    id: 'muziris',
    at: [76.21, 10.15],
    names: [{ name: 'Muziris' }],
    spans: [[-300, 500]],
    rank: 1,
    kind: 'port',
    modern: 'probably Pattanam, near Kodungallur, Kerala',
    note: "The Cheras' pepper port, Muciri to the Tamil poets, who describe Yavana ships arriving with gold and sailing home with pepper.",
    knownFrom: 50,
  },
  {
    id: 'nelcynda',
    at: [76.52, 9.37],
    names: [{ name: 'Nelcynda' }],
    spans: [[1, 250]],
    rank: 3,
    kind: 'port',
    modern: 'central Kerala (site unknown)',
    note: 'A pepper port that the Periplus and Pliny say belonged to the Pandyan king. Nobody has found it; the dot is a guess near Niranam.',
    knownFrom: 50,
  },
  {
    id: 'poduke',
    at: [79.82, 11.9],
    names: [{ name: 'Poduke' }],
    spans: [[-200, null]],
    rank: 2,
    kind: 'port',
    modern: 'Arikamedu, near Puducherry',
    note: 'Almost certainly the riverside town at Arikamedu, where excavators found Roman amphorae and red Arretine tableware beside local beads and pottery.',
    knownFrom: 50,
  },
  {
    id: 'puhar',
    at: [79.85, 11.14],
    names: [{ name: 'Puhar' }],
    spans: [[-300, null]],
    rank: 2,
    kind: 'port',
    modern: 'Kaveripattinam (Poompuhar), Tamil Nadu',
    note: "The Chola port at the mouth of the Kaveri, which Tamil poems fill with warehouses and foreign merchants. It is probably the Periplus's Kamara and Ptolemy's Khaberis.",
    knownFrom: 50,
  },
  {
    id: 'madurai',
    at: [78.12, 9.92],
    names: [{ name: 'Madurai' }],
    spans: [[-300, null]],
    rank: 1,
    kind: 'city',
    modern: 'Madurai, Tamil Nadu',
    note: 'The Pandyan capital, Modura to Pliny, and in Tamil tradition the home of the poets\' academies that gave the Sangam literature its name.',
    knownFrom: 77,
  },
  {
    id: 'uraiyur',
    at: [78.68, 10.82],
    names: [{ name: 'Uraiyur' }],
    spans: [[-300, null]],
    rank: 2,
    kind: 'city',
    modern: 'Uraiyur, Tiruchirappalli, Tamil Nadu',
    note: 'The inland Chola capital above the Kaveri delta, which Ptolemy calls Orthoura.',
    knownFrom: 150,
  },
  {
    id: 'kanchi',
    at: [79.7, 12.84],
    names: [{ name: 'Kanchi' }],
    spans: [[-300, null]],
    rank: 1,
    kind: 'city',
    modern: 'Kanchipuram, Tamil Nadu',
    note: 'The Pallava capital from the later 3rd century. Samudragupta\'s inscription names its king, Vishnugopa, among the southern rulers he captured and released.',
  },
  {
    id: 'dhanyakataka',
    at: [80.36, 16.58],
    names: [{ name: 'Dhanyakataka' }],
    spans: [[-300, null]],
    rank: 2,
    kind: 'city',
    modern: 'Amaravati and Dharanikota, Andhra Pradesh',
    note: 'The city beside the great stupa at Amaravati, whose limestone reliefs are some of the finest Buddhist carving anywhere.',
  },
  {
    id: 'anuradhapura',
    at: [80.4, 8.35],
    names: [{ name: 'Anuradhapura' }],
    spans: [[-800, null]],
    rank: 1,
    kind: 'city',
    modern: 'Anuradhapura, Sri Lanka',
    note: "Sri Lanka's royal city for some fourteen centuries, with stupas that rank among the largest brick buildings ever made. Ptolemy calls it Anurogrammon.",
    knownFrom: 150,
  },
  {
    id: 'shravasti',
    at: [82.04, 27.51],
    names: [{ name: 'Shravasti' }],
    spans: [[-600, null]],
    rank: 2,
    kind: 'city',
    modern: 'Sahet-Mahet, Uttar Pradesh',
    note: "Kosala's capital, where, the story goes, the merchant Anathapindika bought the Jeta grove for the Buddha by covering its ground with gold coins.",
  },
  {
    id: 'champa',
    at: [86.97, 25.25],
    names: [{ name: 'Champa' }],
    spans: [[-600, null]],
    rank: 3,
    kind: 'city',
    modern: 'Champanagar, Bhagalpur, Bihar',
    note: "Anga's capital on the Ganges, from which, the Jatakas say, merchants sailed down to the sea and on to Suvarnabhumi.",
  },
  {
    id: 'tamralipti',
    at: [87.92, 22.3],
    names: [{ name: 'Tamralipti' }],
    spans: [[-300, null]],
    rank: 2,
    kind: 'port',
    modern: 'Tamluk, West Bengal',
    note: "Bengal's great port, Ptolemy's Tamalites. The Chinese pilgrim Faxian sailed from here to Sri Lanka around 410.",
    knownFrom: 150,
  },
  {
    id: 'tosali',
    at: [85.87, 20.23],
    names: [{ name: 'Tosali' }],
    spans: [[-400, 350]],
    rank: 2,
    kind: 'city',
    modern: 'Sisupalgarh, Bhubaneswar, Odisha',
    note: "Ashoka's edict at nearby Dhauli is addressed to his officers at Tosali, most likely the great walled city at Sisupalgarh.",
  },
  {
    id: 'girinagara',
    at: [70.47, 21.52],
    names: [{ name: 'Girinagara' }],
    spans: [[-320, null]],
    rank: 2,
    kind: 'city',
    modern: 'Junagadh, Gujarat',
    note: "A town under Mount Girnar, where one boulder carries Ashoka's edicts, Rudradaman's Sanskrit inscription of 150 CE and Skandagupta's of 456, the last two about repairs to the Sudarshana lake that Chandragupta Maurya's governor had built.",
  },
  {
    id: 'shurparaka',
    at: [72.82, 19.42],
    names: [{ name: 'Shurparaka' }],
    spans: [[-300, null]],
    rank: 3,
    kind: 'port',
    modern: 'Sopara, near Mumbai',
    note: 'An old Konkan port, the Souppara of the Periplus, where pieces of Ashoka\'s edicts have been found.',
    knownFrom: 50,
  },
  {
    id: 'nasika',
    at: [73.79, 20.0],
    names: [{ name: 'Nasika' }],
    spans: [[-300, null]],
    rank: 3,
    kind: 'city',
    modern: 'Nashik, Maharashtra',
    note: 'The Buddhist caves above the town, Pandu Lena, hold the inscriptions that tell of the struggle between the Satavahanas and the Kshaharata satraps.',
    knownFrom: 150,
  },
  {
    id: 'tagara',
    at: [76.13, 18.32],
    names: [{ name: 'Tagara' }],
    spans: [[-200, null]],
    rank: 3,
    kind: 'city',
    modern: 'Ter, Maharashtra',
    note: 'An inland market of the Deccan that the Periplus names with Paithana, both sending their goods down to Barygaza.',
    knownFrom: 50,
  },
  {
    id: 'ajanta',
    at: [75.7, 20.55],
    names: [{ name: 'Ajanta' }],
    spans: [[-200, 100], [460, 500]],
    rank: 3,
    kind: 'sanctuary',
    modern: 'Ajanta, Maharashtra',
    note: 'Buddhist cave halls cut into a river gorge, the first around the 2nd century BCE. Most of the famous paintings come from a burst of work under the Vakataka king Harishena in the later 5th century.',
  },
  {
    id: 'banavasi',
    at: [75.02, 14.53],
    names: [{ name: 'Banavasi' }],
    spans: [[-300, null]],
    rank: 2,
    kind: 'city',
    modern: 'Banavasi, Karnataka',
    note: "The Kadamba capital, Ptolemy's Banaouasei. The Sri Lankan chronicles say one of Ashoka's missionaries was sent here.",
    knownFrom: 150,
  },
  {
    id: 'vijayapuri',
    at: [79.24, 16.52],
    names: [{ name: 'Vijayapuri' }],
    spans: [[200, 350]],
    rank: 2,
    kind: 'city',
    modern: 'Nagarjunakonda, Andhra Pradesh',
    note: 'The Ikshvaku capital in the Krishna valley, full of monasteries paid for by the royal women. Its ruins now lie under the Nagarjuna Sagar reservoir.',
  },
  {
    id: 'korkai',
    at: [78.07, 8.63],
    names: [{ name: 'Korkai' }],
    spans: [[-300, null]],
    rank: 3,
    kind: 'port',
    modern: 'Korkai, Tamil Nadu',
    note: 'The Pandyan pearl port at the mouth of the Tamraparni, the Kolchoi of the Periplus, which says the divers were condemned criminals.',
    knownFrom: 50,
  },
  {
    id: 'karur',
    at: [78.08, 10.96],
    names: [{ name: 'Karur' }],
    spans: [[-300, null]],
    rank: 2,
    kind: 'city',
    modern: 'Karur, Tamil Nadu',
    note: "The inland Chera capital, Ptolemy's Karoura. The bed of the Amaravati river here has given up many Roman coins.",
    knownFrom: 150,
  },
  {
    id: 'mahatittha',
    at: [79.92, 8.97],
    names: [{ name: 'Mahatittha' }],
    spans: [[-200, null]],
    rank: 3,
    kind: 'port',
    modern: 'Mantai, near Mannar, Sri Lanka',
    note: "Anuradhapura's main harbour, facing India across the narrow strait, where excavators have found pottery from the Roman and Persian worlds.",
  },
  {
    id: 'mahagama',
    at: [81.29, 6.28],
    names: [{ name: 'Mahagama' }],
    spans: [[-300, null]],
    rank: 3,
    kind: 'city',
    modern: 'Tissamaharama, Sri Lanka',
    note: 'Capital of Ruhuna in the south, from which Dutthagamani set out to win the whole island.',
  },
  {
    id: 'sihagiri',
    at: [80.76, 7.96],
    names: [{ name: 'Sihagiri' }],
    spans: [[477, null]],
    rank: 3,
    kind: 'fort',
    modern: 'Sigiriya, Sri Lanka',
    note: 'The rock fortress King Kashyapa built after killing his father, famous for its painted women. After his death in 495 it was given to monks.',
  },
  {
    id: 'lumbini',
    at: [83.28, 27.47],
    names: [{ name: 'Lumbini' }],
    spans: [[-550, null]],
    rank: 3,
    kind: 'sanctuary',
    modern: 'Lumbini, Nepal',
    note: 'Where the Buddha was born. Ashoka came here, set up a pillar saying so, and let the village pay only an eighth share of its harvest.',
  },
  {
    id: 'bodh-gaya',
    at: [84.99, 24.7],
    names: [{ name: 'Bodh Gaya' }],
    spans: [[-260, null]],
    rank: 2,
    kind: 'sanctuary',
    modern: 'Bodh Gaya, Bihar',
    note: 'Where the Buddha gained enlightenment, at Uruvela by the Neranjara river. Ashoka is said to have built the first shrine by the bodhi tree.',
  },
  {
    id: 'nalanda',
    at: [85.44, 25.14],
    names: [{ name: 'Nalanda' }],
    spans: [[427, null]],
    rank: 2,
    kind: 'sanctuary',
    modern: 'Nalanda, Bihar',
    note: 'The great Buddhist monastery and university, founded under the Gupta kings in the 5th century.',
  },
  {
    id: 'airikina',
    at: [78.2, 24.09],
    names: [{ name: 'Airikina' }],
    spans: [[-300, null]],
    rank: 3,
    kind: 'city',
    modern: 'Eran, Madhya Pradesh',
    note: 'A town on the Bina river whose monuments record Samudragupta, the Hun king Toramana and, in 510, the earliest dated memorial to a sati.',
  },
  {
    id: 'bharhut',
    at: [80.87, 24.45],
    names: [{ name: 'Bharhut' }],
    spans: [[-250, null]],
    rank: 3,
    kind: 'sanctuary',
    modern: 'Bharhut, Madhya Pradesh',
    note: 'A stupa whose carved railings hold some of the oldest story-telling sculpture in India. An inscription on its gateway dates it to the reign of the Shungas.',
  },
  {
    id: 'hastinapura',
    at: [78.01, 29.17],
    names: [{ name: 'Hastinapura' }],
    spans: [[-1000, -800], [-600, 300]],
    rank: 3,
    kind: 'city',
    modern: 'Hastinapur, Uttar Pradesh',
    note: 'The Kuru capital of the epic. Excavators found that a Ganges flood ended its Painted Grey Ware town, which fits the Puranic story of a king moving to Kausambi after the river carried Hastinapura away.',
  },
];

// ---------------------------------------------------------------- checks

const AT = {
  hastinapura: [78.01, 29.17] as Pt,
  kandahar: [65.64, 31.62] as Pt,
  champa: [86.97, 25.25] as Pt,
  shravasti: [82.04, 27.51] as Pt,
  kausambi: [81.39, 25.34] as Pt,
  ujjayini: [75.78, 23.18] as Pt,
  vaishali: [85.13, 25.99] as Pt,
  pataliputra: [85.18, 25.6] as Pt,
  girinagara: [70.47, 21.52] as Pt,
  dhauli: [85.84, 20.19] as Pt,
  brahmagiri: [76.82, 14.82] as Pt,
  madurai: [78.12, 9.92] as Pt,
  mahagama: [81.29, 6.28] as Pt,
  vidisha: [77.79, 23.54] as Pt,
  pratishthana: [75.38, 19.48] as Pt,
  nasika: [73.79, 20.0] as Pt,
  muziris: [76.21, 10.15] as Pt,
  kanchi: [79.7, 12.84] as Pt,
};

export const checks: WorldCheck[] = [
  { year: -900, at: AT.hastinapura, expect: 'kuru-panchala', why: 'Hastinapura is in the Kuru heartland of the later Vedic texts.' },
  { year: -560, at: AT.champa, expect: null, why: 'Anga, with its capital at Champa, is still independent.' },
  { year: -520, at: AT.champa, expect: 'magadha', why: 'Bimbisara has annexed Anga.' },
  { year: -550, at: AT.shravasti, expect: 'kosala', why: "Shravasti is Kosala's capital." },
  { year: -550, at: AT.kausambi, expect: 'vatsa', why: "Kausambi is Vatsa's capital." },
  { year: -550, at: AT.ujjayini, expect: 'avanti', why: "Ujjayini is Avanti's capital." },
  { year: -485, at: AT.vaishali, expect: 'vajji', why: "In the Buddha's last year, on the usual reckoning, the Vajjis are still free." },
  { year: -470, at: AT.vaishali, expect: 'magadha', why: 'Ajatashatru has conquered the Vajjis.' },
  { year: -380, at: AT.ujjayini, expect: 'magadha', why: 'On the usual reckoning the Shishunaga kings have taken Avanti by now.' },
  { year: -330, at: AT.pataliputra, expect: 'nanda', why: 'Pataliputra is the Nanda capital when Alexander reaches the Beas.' },
  { year: -300, at: AT.girinagara, expect: 'maurya', why: "Chandragupta's governor Pushyagupta builds the Sudarshana lake here." },
  { year: -290, at: AT.dhauli, expect: 'kalinga', why: 'Kalinga is independent until Ashoka.' },
  { year: -255, at: AT.kandahar, expect: 'maurya', why: "Ashoka's edict in Greek and Aramaic stands at Kandahar, in the land Seleucus ceded." },
  { year: -250, at: AT.dhauli, expect: 'maurya', why: "Ashoka's edict at Dhauli addresses his officers at Tosali." },
  { year: -250, at: AT.brahmagiri, expect: 'maurya', why: "Ashoka's southernmost edicts stand here." },
  { year: -250, at: AT.madurai, expect: 'pandya', why: 'Ashoka names the Pandyas among his independent southern neighbours.' },
  { year: -160, at: AT.mahagama, expect: 'anuradhapura', why: 'Dutthagamani of Ruhuna now rules the whole island from Anuradhapura.' },
  { year: -150, at: AT.vidisha, expect: 'shunga', why: 'Vidisha is the Shunga second city, where Agnimitra was viceroy.' },
  { year: -50, at: AT.pratishthana, expect: 'satavahana', why: 'Pratishthana is the Satavahana capital.' },
  { year: 120, at: AT.nasika, expect: 'western-satraps', why: "Ushavadata's inscriptions at Nashik, around 120 on the usual reading, show Nahapana's satraps in charge." },
  { year: 130, at: AT.nasika, expect: 'satavahana', why: 'Gautamiputra Satakarni has taken Nashik back from the satraps.' },
  { year: 150, at: AT.muziris, expect: 'chera', why: 'Muziris is the Chera pepper port of the Roman trade.' },
  { year: 350, at: AT.pataliputra, expect: 'gupta', why: "Pataliputra is in the Gupta heartland under Samudragupta." },
  { year: 420, at: AT.ujjayini, expect: 'gupta', why: 'Chandragupta II has taken Malwa from the Western Satraps.' },
  { year: 450, at: AT.kanchi, expect: 'pallava', why: 'Kanchi is the Pallava capital.' },
];
