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

const VAK_N: Pt[] = [[75.3, 20.8], [75.9, 21.2], [76.5, 21.55], [77.0, 21.95], [77.6, 22.25], [78.5, 22.4], [79.5, 22.45], [80.5, 22.25], [80.9, 21.7], [80.7, 20.7], [80.3, 19.8]];
const R_VAKATAKA = ring(VAK_N, [[79.9, 19.1], [79.0, 19.3], [78.0, 19.4], [77.3, 19.6], [76.5, 19.8], [75.7, 20.1], [75.3, 20.4]]);
// the Godavari from Paithan down past Nanded to the Pranhita confluence
const GODAVARI_VAK: Pt[] = [[79.9, 18.8], [79.45, 18.85], [78.6, 18.85], [77.95, 18.88], [77.3, 19.0], [76.75, 18.97], [76.0, 19.25], [75.3, 19.4]];
const R_VAKATAKA_2 = ring(VAK_N, GODAVARI_VAK, [[75.3, 20.4]]);
// Harishena's time: up the Godavari past Paithan, short of Nashik
const R_VAKATAKA_3 = ring(VAK_N, GODAVARI_VAK.slice(0, -1), [[75.4, 19.2], [74.8, 19.2], [74.7, 19.7], [74.9, 20.3]]);
// Banavasi and the Malnad, north to the Malaprabha country round Halsi and Belgaum
const KAD_N: Pt[] = [[73.4, 15.9], [74.2, 15.95], [74.6, 16.1], [75.4, 15.9], [76.0, 15.2]];
const KAD_S: Pt[] = [[76.0, 15.2], [76.0, 14.4], [75.6, 13.8], [75.0, 13.5], [74.85, 13.4], [74.3, 13.4], [73.6, 15.0]];
const R_KADAMBA = ring(KAD_N, KAD_S);
// the early Chalukyas round Vatapi: the lower Malaprabha and the middle Krishna
const CHAL_N: Pt[] = [[74.6, 16.1], [74.9, 16.7], [75.4, 17.1], [76.2, 17.3], [76.9, 17.0], [77.3, 16.5], [77.2, 15.9], [76.7, 15.4], [76.0, 15.2]];
const R_CHALUKYA_1 = ring(CHAL_N, rev(KAD_N.slice(2)));
const R_CHALUKYA_2 = ring(KAD_N.slice(0, 3), CHAL_N, KAD_S);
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

// ---------------------------------------------------------------- additions after the year-by-year review

// Kashi on its own, before Kosala swallowed it
const R_KASHI = ring(KOS_KASHI, GHAGHARA, GANGA_SARAN, SON_KASHI, KASHI_S, rev(GANGA_KASHI_W));
// Surasena, the Yamuna country round Mathura, under the Kuru edge
const R_SURASENA = ring(KURU_S.slice(1, 4), [[78.75, 27.0], [78.5, 26.7], [78.0, 26.6], [77.5, 26.75], [77.1, 27.0], [76.95, 27.4], [77.0, 27.75]]);

// the north-west. Swat, Dir and the Peshawar valley, the Punjab to the Kuru edge, the Indus to the sea
const NW_SWAT: Pt[] = [[71.1, 34.1], [71.2, 34.9], [71.6, 35.5], [71.9, 35.9], [72.5, 35.6], [73.0, 35.2], [73.4, 34.6]];
const NW_PUNJAB_N: Pt[] = [[73.4, 34.6], [73.4, 33.8], [74.0, 33.2], [75.0, 32.6], [75.7, 32.1], [76.3, 31.3], [76.7, 30.8]];
const NW_KURU: Pt[] = KURU_W.slice(0, 4);
// the desert edge back west to the Indus at the Sulaiman foot
const NW_THAR: Pt[] = [[76.05, 29.35], [75.0, 29.6], [74.0, 29.85], [72.9, 29.6], [71.7, 29.25]];
// the Achaemenid edge as near-east draws it: Cyrus's line, then Darius's once he took the Indus
const ACH_E1: Pt[] = [[72.9, 34.9], [72.69, 34.09], [72.25, 33.9], [71.6, 33.0], [70.3, 32.0], [69.6, 30.6], [68.4, 29.0], [67.4, 27.6], [67.1, 26.0], [66.65, 25.4], [66.4, 24.8]];
const ACH_E4: Pt[] = [[72.9, 34.9], [72.69, 34.09], [72.25, 33.9], [71.6, 33.0], [71.25, 32.4], [70.95, 31.8], [70.85, 30.5], [70.4, 29.0], [69.7, 28.42], [68.85, 27.72], [68.15, 27.3], [67.9, 26.45], [68.3, 25.45], [68.0, 24.8], [67.5, 24.15], [67.4, 23.9]];
const R_NW_VEDIC = ring(NW_SWAT, NW_PUNJAB_N, NW_KURU, NW_THAR, [[70.6, 29.4], [70.2, 30.0], [70.4, 31.8], [70.6, 33.0], [71.3, 33.5]]);
const NW_EAST: Pt[][] = [NW_PUNJAB_N, NW_KURU, NW_THAR.slice(0, -1), THAR_E.slice(0, -4).reverse()];
const R_NW_INDUS = ring(NW_SWAT, ...NW_EAST, rev(SINDH_SEA), rev(INDUS_W));
const R_NW_CYRUS = ring([[73.4, 34.6]], ...NW_EAST, [[67.5, 23.2], [66.6, 24.3]], rev(ACH_E1));
const R_NW_DARIUS = ring([[73.4, 34.6]], ...NW_EAST, [[67.5, 23.2]], rev(ACH_E4));
// Darius's own line as near-east draws it (its INDUS_DARIUS), down to where it crosses the Thar edge. it takes
// the Taxila valley across the river. south of the crossing both modules share THAR_E to the sea, so Hindush
// reaches the desert edge with no strip between
const ACH_E5: Pt[] = [[72.9, 34.9], [72.95, 34.1], [73.15, 33.85], [73.15, 33.68], [72.7, 33.62], [72.3, 33.6], [71.93, 33.45], [71.6, 33.0], [71.25, 32.4], [70.95, 31.8], [70.85, 30.5], [70.4, 29.0], [70.15, 28.3]];
const R_NW_DARIUS_GANDHARA = ring([[73.4, 34.6]], NW_PUNJAB_N, NW_KURU, NW_THAR.slice(0, -1), rev(THAR_E.slice(7, -4)), [[70.04, 27.86]], rev(ACH_E5));

// the Deccan and the south before the Mauryas, south of the Satpuras and west of Kalinga
const DECCAN_E_SEA: Pt[] = [[83.0, 17.0], [82.5, 16.4], [81.5, 15.6], [80.6, 15.3], [80.5, 14.0], [80.4, 12.8]];
const WEST_COAST_S: Pt[] = [[75.9, 9.75], [75.3, 10.8], [74.8, 12.1], [74.2, 14.0]];
const R_DECCAN = ring(NDECCAN, SATA3_NE, SATA3_E, DECCAN_E_SEA, CHOLA_SEA, rev(PANDYA_SEA).slice(1, -1), WEST_COAST_S, SATA3_SEA_W.slice(1));
// what the Mauryas left: the far south below Ashoka's edicts
const R_DECCAN_SOUTH = ring(MAUR_S, WEST_COAST_S.slice().reverse(), PANDYA_SEA.slice(2, -1), [[79.25, 10.05]], rev(CHOLA_SEA), [[80.4, 12.8], [80.5, 14.0]]);

// the Saka satraps of Mathura, east of the Yaudheya country
const R_MATHURA_SATRAPS = ring([[77.3, 28.3], [78.2, 28.3], [79.0, 27.9], [79.0, 27.2], [78.6, 26.8], [77.9, 26.7], [77.4, 26.9], [77.35, 27.5], [77.35, 28.0]]);

// the Abhiras: the Nashik country and the north Konkan, Paithan left out
const R_ABHIRA = ring(NDECCAN.slice(0, 5), [[74.4, 21.0], [74.6, 20.2], [74.5, 19.3], [74.0, 18.85], [73.2, 18.8], [72.6, 18.8], [72.3, 19.5]]);

// the Malavas round Nagar and Tonk in eastern Rajasthan, north of the satraps' line
const R_MALAVA = ring([[74.6, 26.0], [74.9, 26.9], [75.8, 27.1], [76.5, 26.9], [76.9, 26.4], [76.9, 25.6], [76.5, 25.1], [75.6, 24.95], [74.9, 25.3]]);

// the Naga kings: Padmavati, the Gwalior country and Vidisha, then Mathura too
const NAGA_S: Pt[] = [[76.75, 23.5], [77.3, 23.1], [78.2, 23.2], [78.9, 23.8], [79.2, 24.6], [79.3, 25.4]];
const NAGA_W: Pt[] = [[77.5, 26.0], [77.3, 25.4], [76.9, 24.8], [76.8, 24.2]];
const R_NAGA_1 = ring(NAGA_S, [[79.0, 26.2], [78.6, 26.6], [77.9, 26.6]], NAGA_W);
const R_NAGA_2 = ring(NAGA_S, [[79.0, 26.2], [79.1, 26.9], [79.0, 27.6], [78.4, 28.2], [77.3, 28.3], [77.35, 28.0], [77.35, 27.5], [77.4, 26.9]], NAGA_W);

// Vengi, the delta country between the Krishna and the Godavari
const SAL_N: Pt[] = [[80.4, 17.0], [80.8, 17.3], [81.4, 17.45], [81.75, 17.15], [82.2, 17.25], [82.7, 17.1], [82.6, 16.6], [82.1, 16.1]];
// the Krishna from Vijayawada to the sea
const KRISHNA_LOW: Pt[] = [[80.62, 16.5], [80.85, 16.2], [81.1, 15.85], [81.3, 15.6]];
// beside the Ikshvakus, who still hold the lower Krishna
const R_SALANKAYANA_1 = ring(SAL_N, [[81.8, 16.0], [81.3, 16.45], [80.9, 16.7]]);
const R_SALANKAYANA_2 = ring(SAL_N, [[81.3, 15.6], [80.3, 15.5], [80.0, 15.9], [80.0, 16.6]]);
// the Vishnukundins' Telangana heartland, then the lower Krishna, then Vengi too
const VK_W: Pt[] = [[79.9, 15.5], [79.2, 15.7], [78.6, 16.1], [78.3, 16.6], [78.1, 17.1], [78.3, 17.6], [79.2, 17.75], [79.9, 17.5], [80.4, 17.0]];
const R_VISHNUKUNDINA_1 = ring(VK_W, [[80.0, 16.6], [80.0, 15.9], [80.3, 15.5]]);
const R_VISHNUKUNDINA_2 = ring(VK_W, KRISHNA_LOW, [[80.3, 15.5]]);
const OUT_VENGI = ring(SAL_N, [[81.3, 15.6]], rev(KRISHNA_LOW));
const R_VISHNUKUNDINA_3 = ring(VK_W, SAL_N, [[81.3, 15.6], [80.3, 15.5]]);

// the Kathmandu valley and the hills round it, above the plains kingdoms' Terai
const R_NEPALA = ring([[84.6, 27.6], [84.8, 27.95], [85.3, 28.1], [85.8, 28.05], [86.2, 27.85], [86.3, 27.5], [86.0, 27.25], [85.5, 27.3], [85.0, 27.42]]);

// the Maitrakas: Saurashtra, then the mainland up to Kheda, leaving Barygaza out
const R_MAITRAKA_1 = ring(SAUR_NECK, [[69.6, 22.65], [69.0, 22.55], [68.7, 22.4], [68.7, 22.2], [69.5, 21.2], [71.0, 20.3], [72.0, 20.6], [72.35, 21.4]]);
const R_MAITRAKA_2 = ring([[72.0, 20.6], [72.3, 21.0], [72.45, 21.8], [72.6, 22.3], [72.85, 22.75], [72.8, 23.5], [72.0, 23.9], [71.2, 23.6], [70.6, 23.2], [70.2, 22.85]], KUTCH_GULF.slice(1, 3), [[68.7, 22.4], [68.7, 22.2], [69.5, 21.2], [71.0, 20.3]]);
// the early Kalachuris: west Malwa, the Narmada, Khandesh, Nashik and the north Konkan
const R_KALACHURI = ring([[74.6, 24.0], [75.9, 24.4], [76.8, 24.2], [77.5, 23.6], [77.9, 23.0], [77.6, 22.3], [77.0, 21.6], [76.3, 20.9], [75.4, 20.2], [74.6, 19.3], [74.0, 18.9], [73.2, 18.8], [72.6, 18.8], [72.3, 19.5], [72.4, 20.55], [72.6, 21.0], [73.3, 21.3], [73.8, 22.0], [74.15, 22.8], [74.3, 23.3]]);
// the Maukharis: the doab and Awadh, from below Mathura to short of Varanasi's east
const R_MAUKHARI = ring([[78.1, 28.5], [79.3, 28.6], [80.6, 28.4], [81.5, 28.1], [82.4, 27.75], [83.3, 27.5], [83.5, 26.3], [83.5, 25.0], [82.6, 24.9], [81.6, 25.0], [80.3, 25.4], [79.4, 25.75], [78.6, 26.2], [78.0, 27.0], [77.8, 27.8]]);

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
      'Shatapatha Brahmana 1.4.1',
      'Raychaudhuri, Political History of Ancient India (1923)',
    ],
    phases: [
      {
        from: -700,
        to: -601,
        rings: [R_KOSALA],
        note: 'Kosala in the later Vedic texts, a kingdom of its own beside Kashi and Videha.',
      },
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
      'Shatapatha Brahmana 1.4.1',
      'Brihadaranyaka Upanishad 3-4',
      'Raychaudhuri, Political History of Ancient India (1923)',
      'Thapar, Early India (2002)',
    ],
    phases: [
      {
        from: -700,
        to: -601,
        rings: [R_VAJJI],
        name: 'Videha',
        note: 'Before the league, Videha is a kingdom: the Upanishads remember its king Janaka holding debates at his court.',
      },
      { from: -600, to: -476, rings: [R_VAJJI], note: 'The clans of the north Ganges plain govern themselves as a league.' },
    ],
  },
  {
    id: 'kashi',
    name: 'Kashi',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "Kashi, the country around Varanasi, had kings of its own in the later Vedic texts: in the Brihadaranyaka Upanishad a king Ajatashatru of Kashi teaches a proud Brahmin a lesson about the self. By the Buddha's day Kosala had swallowed it. We don't know when, and the dates of these eastern texts are argued over, so the line at 600 BCE is a convention.",
    sources: [
      'Brihadaranyaka Upanishad 2.1',
      'Raychaudhuri, Political History of Ancient India (1923)',
      'Witzel, Early Sanskritization: Origins and Development of the Kuru State (1995)',
    ],
    phases: [{ from: -700, to: -601, rings: [R_KASHI] }],
  },
  {
    id: 'surasena',
    name: 'Surasena',
    aka: 'the Sourasenoi',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -300,
    summary:
      "Surasena was the kingdom of the Yamuna round Mathura, one of the sixteen great kingdoms in the Buddhist lists. A sutta set at Mathura names its king Avantiputta, a generation after the Buddha, and Megasthenes later heard of the Sourasenoi, who honoured a god the Greeks took for Herakles, with their cities Methora and Kleisobora. Its borders are guesswork, and the Nanda kings absorbed it in the 4th century BCE.",
    sources: [
      'Anguttara Nikaya',
      'Majjhima Nikaya 84 (Madhura Sutta)',
      'Arrian, Indica 8',
      'Raychaudhuri, Political History of Ancient India (1923)',
    ],
    phases: [{ from: -600, to: -346, rings: [R_SURASENA] }],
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
    aka: 'the Prasii',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -305,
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
    aka: 'the Prasii',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -305,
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
    aka: 'the Calingae',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -300,
    summary:
      'After the Mauryas, Kalinga had its own kings again, and the greatest of them, Kharavela of the Mahameghavahana line, had a long account of his reign carved in a cave above Bhubaneswar, the Hathigumpha inscription. He was a Jain, and he boasts of raids as far as Magadha and the Tamil country and of bringing into his capital a canal first dug by a Nanda king. Most scholars place him in the 1st century BCE, but his dates are far from settled.',
    sources: ['Hathigumpha inscription of Kharavela', 'Pliny, Natural History 6.64-65', 'Singh, A History of Ancient and Early Medieval India (2008)'],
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
      'Basim plates of Vindhyashakti II',
      'Mirashi, Inscriptions of the Vakatakas (CII V, 1963)',
      'Bakker, The Vakatakas: An Essay in Hindu Iconology (1997)',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [
      { from: 250, to: 399, rings: [R_VAKATAKA] },
      {
        from: 400,
        to: 459,
        rings: [R_VAKATAKA_2],
        note: "The Vatsagulma branch holds southern Vidarbha down to the Godavari. Vindhyashakti II's Basim plates grant land in the Nanded country.",
      },
      {
        from: 460,
        to: 500,
        rings: [R_VAKATAKA_3],
        note: "Under Harishena the kingdom reaches up the Godavari past Paithan. His minister's inscription at Ajanta claims far more, but that is a boast rather than a map.",
      },
    ],
  },
  {
    id: 'kadamba',
    name: 'the Kadamba kingdom',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "The Kadambas were the first dynasty native to Karnataka, founded around 345 by Mayurasharma, a Brahmin who, his family's inscription at Talagunda says, took up the sword after a quarrel with a Pallava horseman at Kanchi. They ruled from Banavasi, married their daughters into the Gupta and Vakataka houses, and fell to Kirtivarman I of the Chalukyas of Badami early in his reign, which began in 566 or 567. We don't know the year, so the end here is approximate.",
    sources: [
      'Talagunda pillar inscription',
      'Aihole inscription of Pulakeshin II',
      'Moraes, The Kadamba Kula (1931)',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [{ from: 345, to: 570, rings: [R_KADAMBA] }],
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
      { from: 230, to: 375, rings: [R_YAUDHEYA], note: 'As Kushan power fades after Vasudeva I, the Yaudheya republic rises again.' },
    ],
  },
  {
    id: 'vedic-punjab',
    name: 'the peoples of the Punjab and Gandhara',
    family: 'indian',
    kind: 'peoples',
    rank: 3,
    summary:
      "West of the Kurus, the later Vedic texts know peoples called the Madras, the Kekayas and the Gandharis, in the Punjab and the country round Peshawar. In the valleys of Swat and Dir, archaeologists have dug thousands of graves of the Gandhara grave culture, and the mound at Charsadda, old Pushkalavati, was already settled late in the 2nd millennium BCE. Nobody drew these peoples' borders, so take this as the country they lived in rather than a state.",
    sources: [
      'Witzel, Early Sanskritization: Origins and Development of the Kuru State (1995)',
      'Stacul, Prehistoric and Protohistoric Swat, Pakistan (1987)',
      'Coningham and Ali, Charsadda: The British-Pakistani Excavations at the Bala Hisar (2007)',
    ],
    phases: [{ from: -1000, to: -601, rings: [R_NW_VEDIC] }],
  },
  {
    id: 'punjab-kingdoms',
    name: 'the kingdoms and republics of the Punjab and Sindh',
    family: 'indian',
    kind: 'peoples',
    rank: 3,
    knownFrom: -326,
    summary:
      "When Alexander crossed the Indus in 326 BCE he found the land full of states that had clearly been there a long while: the king of Taxila, Porus between the Jhelum and the Chenab, the king of Abhisara in the hills, and republics such as the Kathaioi, the Malloi and the Oxydracae, whom Indian writers call the Kathas, the Malavas and the Kshudrakas. Further down the Indus, Musicanus and the princes of Patala ruled Sindh. Gandhara sits among the sixteen great kingdoms of the Buddhist lists, and the Achaemenids held it and the west bank of the Indus for two centuries, which is why this zone shrinks back from them.",
    sources: [
      'Arrian, Anabasis 5-6',
      'Curtius 8.12-9.8',
      'Anguttara Nikaya',
      'Herodotus 3.91, 3.94, 4.44',
      'Darius I, Bisitun inscription',
      'Panini, Ashtadhyayi 5.3',
      'Raychaudhuri, Political History of Ancient India (1923)',
    ],
    phases: [
      {
        from: -600,
        to: -547,
        rings: [R_NW_INDUS],
        note: 'Gandhara is one of the great kingdoms, beside the peoples of the Punjab and the Indus.',
      },
      { from: -546, to: -513, rings: [R_NW_CYRUS], note: 'Cyrus takes Gandhara and the country west of the Indus.' },
      {
        from: -512,
        to: -405,
        rings: [R_NW_DARIUS_GANDHARA],
        note: 'Darius takes Hindush, the lower Indus out to the desert, and Persian rule perhaps reaches across the river to Taxila.',
      },
      {
        from: -404,
        to: -327,
        rings: [R_NW_DARIUS],
        note: "We don't know when Taxila slipped free of Persia, only that it has its own king by Alexander's day. Here it goes at the end of the fifth century, with Sindh east of the river.",
      },
      {
        from: -322,
        to: -317,
        rings: [R_NW_INDUS],
        note: "Alexander's officers lose their hold, and the Punjab and Sindh are their own again until Chandragupta takes them.",
      },
    ],
  },
  {
    id: 'deccan-peoples',
    name: 'the farmers and herders of the Deccan and the south',
    family: 'indian',
    kind: 'peoples',
    rank: 3,
    summary:
      "The peninsula was farmed long before any kingdom there left a name. Around 1000 BCE the cattle-herders of the southern Deccan, whose burnt dung heaps survive as great ash mounds, were taking up iron, which turns up that early at Hallur and Komaranahalli in Karnataka, along with black-and-red pottery. After about 800 BCE they buried their dead in stone-lined megalith graves that spread across Andhra and Tamil Nadu, at Brahmagiri and at Adichanallur on the Tamraparni. These are the ancestors of the Tamil kingdoms; the Buddhist lists know only one southern kingdom, Assaka on the Godavari.",
    sources: [
      'Allchin, Neolithic Cattle-Keepers of South India (1963)',
      'Wheeler, Brahmagiri and Chandravalli 1947 (Ancient India 4, 1948)',
      'Moorti, Megalithic Culture of South India (1994)',
      'Sutta Nipata 977',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [
      { from: -1000, to: -801, rings: [R_DECCAN], note: 'Ash-mound herders and the first iron in Karnataka.' },
      { from: -800, to: -304, rings: [R_DECCAN], note: 'Megalith cemeteries spread across the south.' },
      {
        from: -303,
        to: -301,
        rings: [R_DECCAN_SOUTH],
        note: 'The Mauryas hold the Deccan, and only the far south is left to its own peoples.',
      },
    ],
  },
  {
    id: 'mathura-satraps',
    name: 'the Northern Satraps of Mathura',
    family: 'steppe',
    kind: 'kingdom',
    rank: 3,
    summary:
      "Around the turn of the era Mathura was ruled by Saka satraps, Rajuvula and then his son Sodasa. We know them from the Mathura lion capital, carved with Kharoshthi inscriptions about Rajuvula's chief queen, from a well inscription at Mora, and from Sodasa's inscription of the year 72, which falls around 15 CE or around 25 CE depending on which era it counts from. How far they answered to the Azes kings at Taxila, some 800 km away, nobody can say.",
    sources: [
      'Mathura lion capital inscriptions',
      'Mora well inscription',
      'Konow, Kharoshthi Inscriptions (CII II.1, 1929)',
      'Falk and Bennett, Macedonian Intercalary Months and the Era of Azes (2009)',
    ],
    phases: [{ from: -10, to: 25, rings: [R_MATHURA_SATRAPS] }],
  },
  {
    id: 'abhira',
    name: 'the Abhira kingdom',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "As the Satavahana kingdom broke up, an Abhira king, Ishvarasena son of Shivadatta, ruled the Nashik country, and an inscription in the Buddhist caves there is dated in the ninth year of his reign. Following V. V. Mirashi, most historians count the era that begins in 248 or 249, later called the Kalachuri-Chedi era, from his accession, though that isn't certain. The Puranas give the Abhiras ten kings, and we don't know where their eastern border ran, so Pratishthana is left outside.",
    sources: [
      'Nasik cave inscription of Ishvarasena',
      'Mirashi, Inscriptions of the Kalachuri-Chedi Era (CII IV, 1955)',
      'Pargiter, The Purana Text of the Dynasties of the Kali Age (1913)',
    ],
    phases: [{ from: 249, to: 415, rings: [R_ABHIRA] }],
  },
  {
    id: 'malava',
    name: 'the Malava republic',
    family: 'indian',
    kind: 'confederation',
    rank: 3,
    summary:
      "The Malavas were a republic, a gana, and their little copper coins say simply 'victory to the Malavas'. By the 3rd century CE they lived in eastern Rajasthan, where the coins turn up by the thousand at Nagar near Tonk and where the first inscriptions dated in their era, the Krita era that became the Vikrama era, were cut in the 220s. Many historians think they are the Malloi whom Alexander fought on the Ravi six centuries earlier, and Samudragupta's inscription lists them among the republics that paid him tribute.",
    sources: [
      'Nandsa yupa inscription',
      'Allahabad pillar inscription of Samudragupta',
      'Allan, Catalogue of the Coins of Ancient India (1936)',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [{ from: 225, to: 400, rings: [R_MALAVA] }],
  },
  {
    id: 'naga',
    name: 'the Naga kings',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "As Kushan rule faded on the Yamuna, kings whose names end in -naga held Padmavati, Vidisha and in the end Mathura, and the Puranas list Naga kings at Padmavati and at Mathura. The Vakataka grants remember the Bharashiva king Bhavanaga, grandfather of Rudrasena I on his mother's side, and the ten horse sacrifices of his line, and Samudragupta's Allahabad inscription names Nagasena and Ganapatinaga among the northern kings he uprooted. Their coins, found in great numbers at Padmavati, are most of what we have, and we can't say how far the separate houses acted as one.",
    sources: [
      'Pargiter, The Purana Text of the Dynasties of the Kali Age (1913)',
      'Allahabad pillar inscription of Samudragupta',
      'Chammak copper plates of Pravarasena II',
      'Allan, Catalogue of the Coins of Ancient India (1936)',
    ],
    phases: [
      { from: 250, to: 299, rings: [R_NAGA_1], note: 'Padmavati, the Gwalior country and Vidisha, with the Kushans still at Mathura.' },
      { from: 300, to: 334, rings: [R_NAGA_2], note: 'Mathura and the upper doab, once the Kushans have gone.' },
    ],
  },
  {
    id: 'salankayana',
    name: 'the Salankayanas of Vengi',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "The Salankayanas ruled Vengi, the rich delta country between the lower Krishna and the Godavari, from about 300 until some time in the 5th century, and their copper-plate grants come from round Eluru and Pedavegi, the old Vengi. Samudragupta's Allahabad inscription lists a Hastivarman of Vengi among the southern kings he captured and let go, and most historians take him for a Salankayana.",
    sources: [
      'Allahabad pillar inscription of Samudragupta',
      'Sircar, The Successors of the Satavahanas in Lower Deccan (1939)',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [
      { from: 300, to: 320, rings: [R_SALANKAYANA_1], note: 'The Godavari side of the delta, with the Ikshvakus still on the lower Krishna.' },
      { from: 321, to: 440, rings: [R_SALANKAYANA_2], note: 'Both deltas and the lower Krishna, once the Ikshvakus have gone.' },
    ],
  },
  {
    id: 'vishnukundina',
    name: 'the Vishnukundins',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "The Vishnukundins came out of Telangana, where an early seat was Indrapalanagara in the Nalgonda country, and went on to rule the Andhra country down to the sea, with royal seats at Amarapura beside the Amaravati stupa and at Denduluru near Vengi. Their grants credit Madhavavarman, the greatest of them, with eleven horse sacrifices. Their dates are still argued over: this follows the common reckoning of about 420 to 624, when the Chalukyas took Vengi.",
    sources: [
      'Tummalagudem copper plates',
      'Sircar, The Successors of the Satavahanas in Lower Deccan (1939)',
      'Sankaranarayanan, The Vishnukundis and Their Times (1977)',
    ],
    phases: [
      { from: 420, to: 440, rings: [R_VISHNUKUNDINA_1], note: 'The Telangana heartland, down to Vijayapuri and Vinukonda.' },
      {
        from: 441,
        to: 499,
        rings: [R_VISHNUKUNDINA_2],
        outer: [OUT_VENGI],
        note: 'The lower Krishna is theirs. Whether they already held Vengi itself is uncertain.',
      },
      {
        from: 500,
        to: 600,
        rings: [R_VISHNUKUNDINA_3],
        note: "By the 6th century the Godavari delta is theirs too, with a royal seat at Denduluru. When they took it we don't know.",
      },
    ],
  },
  {
    id: 'licchavi-nepal',
    name: 'the Licchavi kingdom of Nepal',
    family: 'indian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "The Licchavi kings of the Kathmandu valley claimed descent from the Licchavis of Vaishali, the old republic of the Buddha's day. Manadeva I's pillar inscription at Changu Narayan, dated 464, is the earliest dated record in Nepal, and it names his father and grandfather as kings before him, so the line was ruling by about 400. Their Sanskrit inscriptions and endowed temples run on through the 6th century and beyond.",
    sources: [
      'Changu Narayan pillar inscription of Manadeva I',
      'Regmi, Ancient Nepal (1960)',
      'Slusser, Nepal Mandala (1982)',
    ],
    phases: [{ from: 400, to: 600, rings: [R_NEPALA] }],
  },
  {
    id: 'chalukya-badami',
    name: 'the Chalukyas of Badami',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    summary:
      "In 543 Pulakeshin I fortified the hill of Vatapi, today's Badami, and an inscription cut into the cliff there says so, giving the date in the Shaka era. His son Kirtivarman I, who came to the throne in 566 or 567, is called in the Aihole inscription the 'night of doom' to the Nalas, the Mauryas of the Konkan and the Kadambas, and he took Banavasi. Under his son Pulakeshin II, in the next century, the dynasty ruled most of the Deccan.",
    sources: [
      'Badami cliff inscription of Pulakeshin I',
      'Aihole inscription of Pulakeshin II',
      'Moraes, The Kadamba Kula (1931)',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [
      { from: 543, to: 570, rings: [R_CHALUKYA_1], note: 'Pulakeshin I fortifies Vatapi.' },
      { from: 571, to: 600, rings: [R_CHALUKYA_2], note: 'Kirtivarman I takes Banavasi and the Kadamba country.' },
    ],
  },
  {
    id: 'kalachuri-mahishmati',
    name: 'the Kalachuris of Mahishmati',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    summary:
      "The early Kalachuris ruled western India in the later 6th century, probably from Mahishmati on the Narmada. Krishnaraja's silver coins, copied from the Western Satraps' and the Guptas', are found from Malwa to the Konkan, and his grandson Buddharaja lost to the Chalukya Mangalesha early in the 7th century. Their hold on Ujjayini is first attested by a grant Shankaragana issued from there in the 590s, so for the earlier years this outline rests on where the coins turn up.",
    sources: [
      'Mirashi, Inscriptions of the Kalachuri-Chedi Era (CII IV, 1955)',
      'Abhona plates of Shankaragana',
      'Aihole inscription of Pulakeshin II',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [{ from: 550, to: 600, rings: [R_KALACHURI] }],
  },
  {
    id: 'maitraka',
    name: 'the Maitrakas of Valabhi',
    aka: 'Orrhotha',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 550,
    summary:
      "Bhatarka, of the Maitraka clan, was a Gupta general in Saurashtra, and from about 475 his family ruled there on their own from Valabhi, at first still using Gupta titles. Valabhi became a great seat of learning: a Jain council met there, traditionally in 453 or 466, to write the canon down, and Xuanzang in the 7th century counted about a hundred monasteries. Cosmas, the Alexandrian merchant, lists Orrhotha, the Saurashtra coast, among the ports of India, and the kingdom lasted until about 776.",
    sources: [
      'Cosmas Indicopleustes, Christian Topography 11',
      'Xuanzang, Da Tang Xiyu Ji',
      'Virji, Ancient History of Saurashtra (1955)',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [
      { from: 480, to: 510, rings: [R_MAITRAKA_1], note: 'Saurashtra, still nominally under the Guptas.' },
      { from: 511, to: 600, rings: [R_MAITRAKA_2], note: 'The Guptas have gone, and the Maitrakas take the mainland up to Kheda.' },
    ],
  },
  {
    id: 'maukhari',
    name: 'the Maukhari kingdom',
    family: 'indian',
    kind: 'kingdom',
    rank: 2,
    summary:
      "The Maukharis were a family of Gupta vassals in the middle Ganges who made themselves kings as the empire broke up. Ishanavarman took the imperial title, and his Haraha inscription of 554 boasts of beating the Andhras, the Shulikas and the Gaudas. Kanyakubja is securely their capital only by about 600, under Grahavarman, Harsha's brother-in-law, and a separate branch of the family cut its inscriptions in the caves of the Barabar and Nagarjuni hills near Gaya.",
    sources: [
      'Haraha inscription of Ishanavarman',
      'Jaunpur inscription of Ishvaravarman',
      'Barabar and Nagarjuni hill cave inscriptions of Anantavarman',
      'Bana, Harshacharita',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [{ from: 551, to: 600, rings: [R_MAUKHARI] }],
  },
  {
    id: 'later-gupta',
    name: 'the Later Guptas',
    family: 'indian',
    kind: 'peoples',
    rank: 3,
    summary:
      "After the imperial Guptas, another family of kings with names ending in -gupta, whom historians call the Later Guptas, fought the Maukharis for the Ganges plain; Adityasena's Aphsad inscription, of the later 7th century, says his ancestor Kumaragupta beat Ishanavarman. Where they ruled in the 6th century is disputed. Some historians put them in Magadha throughout, others in eastern Malwa until Mahasenagupta late in the century, so take this soft zone over Magadha as one reading of thin evidence.",
    sources: [
      'Aphsad inscription of Adityasena',
      'Raychaudhuri, Political History of Ancient India (1923)',
      'Singh, A History of Ancient and Early Medieval India (2008)',
    ],
    phases: [{ from: 551, to: 600, rings: [R_MAGADHA_ANGA] }],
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
  {
    id: 'sagala',
    at: [74.53, 32.49],
    names: [{ name: 'Sagala' }],
    rank: 2,
    kind: 'city',
    modern: 'Sialkot, Punjab, Pakistan',
    note: "Old Sakala of the Madras, and later the royal city of the Greek king Menander, who in the Milindapanha questions the monk Nagasena here. Ptolemy calls it Sagala and gives a second name that his manuscripts spell Euthymedia.",
  },
  {
    id: 'bucephala',
    at: [73.73, 32.93],
    names: [{ name: 'Bucephala' }],
    spans: [[-326, null]],
    rank: 3,
    kind: 'city',
    modern: 'probably near Jhelum, Punjab, Pakistan',
    knownFrom: -326,
    note: 'The city Alexander founded on the Hydaspes after beating Porus in 326 BCE, named for his horse Bucephalas, who died there. Its site, at Jhelum or downstream at Jalalpur, has never been found.',
  },
  {
    id: 'vatapi',
    at: [75.68, 15.92],
    names: [{ name: 'Vatapi' }],
    spans: [[543, null]],
    rank: 2,
    kind: 'fort',
    modern: 'Badami, Karnataka',
    note: 'The red sandstone hill Pulakeshin I fortified in 543, and the Chalukya capital from then on. Its cave temples were cut a generation later.',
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
  mathura: [77.67, 27.49] as Pt,
  varanasi: [83.03, 25.33] as Pt,
  taxila: [72.84, 33.75] as Pt,
  lahore: [74.35, 31.55] as Pt,
  patala: [68.4, 25.4] as Pt,
  hallur: [75.62, 14.33] as Pt,
  adichanallur: [77.86, 8.63] as Pt,
  nanded: [77.32, 19.15] as Pt,
  badami: [75.68, 15.92] as Pt,
  banavasi: [75.02, 14.53] as Pt,
  padmavati: [78.2, 25.8] as Pt,
  tonk: [75.79, 26.17] as Pt,
  vengi: [81.1, 16.75] as Pt,
  dhanyakataka: [80.36, 16.58] as Pt,
  kathmandu: [85.32, 27.7] as Pt,
  valabhi: [71.88, 21.89] as Pt,
  haraha: [82.6, 26.75] as Pt,
  rohtak: [76.6, 28.9] as Pt,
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
  { year: -900, at: AT.taxila, expect: 'vedic-punjab', why: 'The Gandhari and their neighbours west of the Kurus, in the later Vedic texts.' },
  { year: -650, at: AT.varanasi, expect: 'kashi', why: 'Ajatashatru of Kashi is a king in his own right in the Brihadaranyaka Upanishad.' },
  { year: -650, at: AT.vaishali, expect: 'vajji', why: 'Videha is a kingdom of the later Vedic texts, before the Vajji league.' },
  { year: -509, at: AT.mathura, expect: 'surasena', why: 'Mathura is the chief city of Surasena, one of the sixteen great kingdoms.' },
  { year: -451, at: AT.adichanallur, expect: 'deccan-peoples', why: 'The urn burials at Adichanallur belong to the megalith builders of the far south.' },
  { year: -900, at: AT.hallur, expect: 'deccan-peoples', why: 'Iron is in use at Hallur by about 1000 BCE.' },
  { year: -450, at: AT.lahore, expect: 'punjab-kingdoms', why: "East of Darius's line the Punjab between the rivers keeps its own kings and republics." },
  { year: -343, at: AT.taxila, expect: 'punjab-kingdoms', why: 'Taxila has its own king when Alexander arrives, east of the Achaemenid line.' },
  { year: -343, at: AT.lahore, expect: 'punjab-kingdoms', why: 'The Punjab between the rivers is a patchwork of kingdoms and republics.' },
  { year: -343, at: AT.patala, expect: 'punjab-kingdoms', why: "Patala in the Indus delta has its own princes in Arrian's account." },
  { year: -320, at: AT.taxila, expect: 'punjab-kingdoms', why: "Alexander's officers have lost their hold, and Chandragupta hasn't yet taken the Punjab." },
  { year: 9, at: AT.mathura, expect: 'mathura-satraps', why: 'Rajuvula and Sodasa rule Mathura as Saka satraps around the turn of the era.' },
  { year: 260, at: AT.nasika, expect: 'abhira', why: "Ishvarasena's inscription in the Nashik caves." },
  { year: 260, at: AT.rohtak, expect: 'yaudheya', why: 'The Yaudheyas have won back their country from the Kushans.' },
  { year: 330, at: AT.tonk, expect: 'malava', why: 'Malava coins turn up by the thousand at Nagar, near Tonk.' },
  { year: 330, at: AT.padmavati, expect: 'naga', why: 'Padmavati is the Naga kings\' city before Samudragupta.' },
  { year: 336, at: AT.padmavati, expect: 'gupta', why: 'Samudragupta has uprooted Ganapatinaga and Nagasena.' },
  { year: 378, at: AT.vengi, expect: 'salankayana', why: 'Hastivarman of Vengi is one of the southern kings Samudragupta names.' },
  { year: 451, at: AT.nanded, expect: 'vakataka', why: "Vindhyashakti II's Basim plates grant land in the Nanded country." },
  { year: 476, at: AT.pratishthana, expect: 'vakataka', why: 'Under Harishena the Vakatakas hold the upper Godavari round Paithan.' },
  { year: 476, at: AT.dhanyakataka, expect: 'vishnukundina', why: 'The Vishnukundins hold the lower Krishna.' },
  { year: 476, at: AT.kathmandu, expect: 'licchavi-nepal', why: "Manadeva I's inscription of 464 at Changu Narayan." },
  { year: 565, at: AT.badami, expect: 'chalukya-badami', why: 'Pulakeshin I fortified Vatapi in 543.' },
  { year: 565, at: AT.banavasi, expect: 'kadamba', why: 'Kirtivarman I has not yet taken Banavasi.' },
  { year: 580, at: AT.banavasi, expect: 'chalukya-badami', why: 'Kirtivarman I has conquered the Kadambas.' },
  { year: 565, at: AT.ujjayini, expect: 'kalachuri-mahishmati', why: "Krishnaraja's coins are common in Malwa." },
  { year: 565, at: AT.valabhi, expect: 'maitraka', why: 'Valabhi is the Maitraka capital.' },
  { year: 565, at: AT.haraha, expect: 'maukhari', why: "Ishanavarman's Haraha inscription of 554." },
  { year: 565, at: AT.pataliputra, expect: 'later-gupta', why: 'On one reading, the Later Guptas hold Magadha against the Maukharis.' },
];
