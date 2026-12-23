// africa. rules in docs/content/WORLD.md, voice in docs/content/VOICE.md
//
// neighbours share edges: every border between two of these polities is one
// named path below, used forwards by one side and reversed by the other, so
// they meet without gaps or overlaps. Egypt (near-east), Cyrene (europe-east),
// Aksum (arabia-horn) and the Vandals (europe-west) are drawn elsewhere.

import type { Ring, WorldCheck, WorldPlace, WorldPolity } from '../types';

type Pt = [number, number];

// joins paths into one ring, dropping a repeated vertex where two paths meet
function ring(...parts: Pt[][]): Ring {
  const out: Ring = [];
  for (const part of parts) {
    for (const [x, y] of part) {
      const last = out[out.length - 1];
      if (!last || last[0] !== x || last[1] !== y) out.push([x, y]);
    }
  }
  return out;
}

const rev = (p: Pt[]): Pt[] => [...p].reverse();

// ---------------------------------------------------------------- the Nile

// the Kushite corridor, east side, from Hiera Sykaminos (Maharraqa) upstream to the
// Blue Nile. everything east of it is desert: the Blemmyes' country after 300 BCE
const KN1: Pt = [32.2, 23.1];
const KN2: Pt = [33.1, 23.1];
const KE1: Pt = [33.0, 22.4];
const KE2: Pt = [32.3, 21.6];
const KEX: Pt = [31.85, 21.0]; // where Nobadia met the Noba, between the Second and Third Cataracts
const KE3: Pt = [31.7, 20.8];
const KE4: Pt = [31.6, 19.95];
const KE5: Pt = [32.6, 19.75];
const KE6: Pt = [33.6, 20.05];
const KE7: Pt = [34.3, 19.1];
const KE8: Pt = [34.6, 18.1];
const KE9: Pt = [35.1, 17.4];
const KE10: Pt = [35.9, 16.3];
const KE11: Pt = [36.4, 15.2];
// the south, across the Butana and the Gezira, guesswork past Sennar
const KS: Pt[] = [
  [35.8, 14.2],
  [34.8, 13.3],
  [33.9, 12.9],
  [32.9, 12.9],
];
// the west side, from the White Nile back down to Lower Nubia
const KW1: Pt = [32.1, 13.3];
const KW2: Pt = [31.9, 14.5];
const KW3: Pt = [31.9, 15.7];
const KW4: Pt = [31.3, 16.7];
const KW5: Pt = [30.6, 17.6];
const KW6: Pt = [30.1, 18.3];
const KW7: Pt = [29.8, 19.4];
const KW8: Pt = [29.7, 20.5];
const KWX: Pt = [30.0, 21.0];
const KW9: Pt = [30.3, 21.5];
const KW10: Pt = [30.9, 22.2];
const KW11: Pt = [31.5, 22.8];

const NILE_EAST: Pt[] = [KE2, KEX, KE3, KE4, KE5, KE6, KE7, KE8, KE9, KE10, KE11];
const NILE_WEST: Pt[] = [KW1, KW2, KW3, KW4, KW5, KW6, KW7, KW8, KWX, KW9];

// Makuria, cut across the corridor: a line by the Third Cataract in the north, and in the south a line
// from the Fifth Cataract back across the Bayuda to the river above Old Dongola
const MAKURIA_N: Pt = [29.76, 19.85];
const MAKURIA_S: Pt[] = [[34.51, 18.4], [33.7, 18.2], [32.8, 17.8], [31.8, 17.6], [30.9, 17.7], KW6];

// Kordofan, the Noba's country west of the river (Strabo 17.1.2)
const KORDOFAN: Pt[] = [
  [32.3, 12.6],
  [31.6, 12.2],
  [30.0, 11.5],
  [28.2, 12.3],
  [27.8, 14.5],
  [28.2, 16.8],
  [29.2, 18.2],
];

// the Dodekaschoinos, the 'twelve-mile land' from Philae to Hiera Sykaminos
const DODEKA_N: Pt[] = [
  [32.35, 23.98],
  [33.35, 23.98],
];
const BLEMMYE_NW: Pt = [33.35, 23.5];
// the Eastern Desert out to the Red Sea, south to the Tokar hills
const EASTERN_DESERT: Pt[] = [BLEMMYE_NW, [36.3, 23.5], [38.7, 18.1], [36.5, 18.1]];

// Egypt for the Kushite pharaohs: the valley with a margin of desert, the Faiyum and the Delta
const EGYPT_EAST_LOWER: Pt[] = [
  [32.8, 31.4],
  [32.4, 30.6],
  [32.1, 30.05],
  [31.75, 29.4],
  [31.45, 28.6],
  [31.45, 27.8],
  [31.75, 27.15],
];
const EGYPT_EAST_UPPER: Pt[] = [
  [31.91, 27.0],
  [32.4, 26.55],
  [33.2, 26.3],
  [33.25, 25.5],
  [33.35, 24.7],
  [33.25, 24.0],
];
const EGYPT_WEST_UPPER: Pt[] = [
  [32.25, 23.45],
  [32.4, 24.1],
  [32.3, 24.9],
  [32.05, 25.5],
  [31.6, 25.95],
  [31.2, 26.4],
  [30.75, 27.0],
];
const EGYPT_WEST_LOWER: Pt[] = [
  [30.3, 27.7],
  [30.15, 28.4],
  [30.2, 29.1],
  [30.1, 29.6],
  [29.85, 30.1],
  [29.55, 30.75],
  [29.3, 31.3],
  [31.0, 31.75],
];

const KUSH_SOUTH: Pt[] = [...NILE_EAST, ...KS, ...NILE_WEST];

// ---------------------------------------------------------------- the Maghreb

// the Moulouya, the old line between the Moors and the Numidians (Sallust, Jugurtha 19),
// then south-east across the plateau to the Saharan Atlas north of Figuig
const FIG: Pt = [-1.75, 32.85];
const MOULOUYA: Pt[] = [[-2.3, 35.4], [-2.33, 35.12], [-2.62, 34.88], [-2.95, 34.58], [-3.24, 34.23], [-2.8, 33.6], FIG];
// the High Atlas from Figuig to the Atlantic at Cape Ghir: the Moors north of it, the Gaetuli south
const HIGH_ATLAS: Pt[] = [FIG, [-3.0, 32.75], [-4.3, 32.55], [-5.3, 32.15], [-6.4, 31.65], [-7.3, 31.25], [-8.1, 31.05], [-8.9, 30.85], [-9.7, 30.7], [-10.3, 30.65]];
// the Saharan Atlas, the Aurès and the Nemencha to the chotts: settled kingdoms north, the Gaetuli south
const J_TUN: Pt = [9.6, 34.35];
const AMPSAGA_S: Pt = [5.3, 34.97];
const SAHARAN_ATLAS: Pt[] = [FIG, [-0.6, 33.05], [0.5, 33.45], [1.7, 33.85], [2.8, 34.15], [3.9, 34.45], [4.9, 34.9], AMPSAGA_S, [5.8, 35.05], [6.6, 35.15], [7.5, 34.95], [8.3, 34.35], [9.0, 34.2], J_TUN];
// the Ampsaga (Rhumel and Oued el-Kebir), between the Massylii and the Masaesyli and later the edge of Juba's Mauretania
const AMPSAGA: Pt[] = [[6.3, 37.3], [6.28, 36.9], [6.45, 36.55], [6.5, 36.3], [6.2, 35.9], [5.6, 35.3], AMPSAGA_S];
// a line south from the mouth of the Chelif: how far east Bocchus I's reward after the Jugurthine War ran is a guess
const CHELIF: Pt[] =[[0.1, 36.4], [0.15, 35.98], [0.45, 35.35], [0.55, 34.4], [0.5, 33.45]];
// Carthage's African territory before 146: its land frontier from the north coast to the Gulf of Gabès
const GABES: Pt = [10.0, 33.8];
const CARTHAGE_WEST: Pt[] = [[8.6, 37.3], [8.62, 36.6], [8.58, 36.15], [8.95, 35.7], [9.4, 35.1], J_TUN];
const CARTHAGE_SOUTH: Pt[] = [J_TUN, [9.85, 34.05], GABES];
// the fossa regia, Scipio's ditch of 146, from Thabraca to Thaenae: Africa vetus inside, Numidia outside
const FOSSA_REGIA: Pt[] = [[8.95, 37.3], [8.95, 36.95], [9.35, 36.7], [9.5, 36.35], [9.6, 35.95], [9.95, 35.4], [10.4, 34.9], [10.7, 34.68], [10.95, 34.5]];
// the inland edge of the Emporia, the Punic towns of the Gulf of Gabès and Tripolitania,
// out to the Altars of the Philaeni at the bottom of the Gulf of Sirte
const PHILAENI: Pt = [18.95, 30.12];
// LEPTIS_W and LEPTIS_E sit on the old straight edges, so they change nothing; they are where
// Leptis's own territory meets the inland edge after the town goes over to Rome in 111
const LEPTIS_W: Pt = [13.9, 32.333];
const LEPTIS_E: Pt = [14.6, 32.193];
const EMPORIA_INLAND: Pt[] = [GABES, [10.25, 33.45], [10.7, 33.05], [11.6, 32.55], [12.45, 32.45], [13.2, 32.45], LEPTIS_W, [14.1, 32.3], LEPTIS_E, [14.8, 32.15], [15.3, 31.8], [16.0, 31.2], [16.6, 30.85], [17.5, 30.55], [18.4, 30.25], PHILAENI];
// open sea from the Philaeni back up to the Gulf of Gabès, and on round Cape Bon
const SYRTIS_SEA: Pt[] = [[19.1, 30.6], [17.0, 31.5], [15.6, 32.6], [14.3, 33.0], [12.5, 33.2], [11.3, 33.8]];
const TUNISIA_SEA: Pt[] = [[11.6, 34.6], [11.5, 35.4], [11.4, 36.6], [11.3, 37.3], [9.8, 37.6]];
// along the Mediterranean from the Moulouya to the Ampsaga, offshore
const ALGERIA_SEA: Pt[] = [[-1.0, 35.9], [0.1, 36.4], [1.5, 36.75], [3.0, 37.0], [4.5, 37.1], [5.5, 37.1], [6.3, 37.3]];
// the Atlantic and Alboran coasts of Morocco, offshore, from the Draa mouth to the Moulouya.
// through the Strait it keeps north of Ceuta and Jebel Musa (about 35.9°N) but south of
// europe-west's phoenician-spain at 35.97°N, so nothing falls between them
const MOROCCO_SEA: Pt[] = [[-11.4, 28.5], [-10.8, 29.6], [-10.3, 30.65], [-9.9, 32.0], [-8.4, 33.8], [-6.9, 34.6], [-6.2, 35.9], [-5.6, 35.95], [-5.3, 35.93], [-5.0, 35.75], [-4.8, 35.6], [-3.0, 35.6], [-2.3, 35.4]];
// the last two points, east of the Rif, where the Mauri's ring rejoins the sea after Tingitana
const ALBORAN_EAST: Pt[] = MOROCCO_SEA.slice(-2);
// the south edge of the Gaetuli's pre-desert, from the Grand Erg to the Draa
const GAETULI_SOUTH: Pt[] = [[9.4, 30.7], [8.0, 31.2], [6.2, 31.4], [4.5, 31.4], [3.0, 31.1], [1.0, 30.7], [-1.0, 30.4], [-3.0, 30.0], [-5.0, 29.6], [-7.0, 29.1], [-8.8, 28.7], [-10.0, 28.55], [-11.4, 28.5]];
// between the Gaetuli and the peoples of the Libyan desert, south from the Gulf of Gabès
const GAETULI_EAST: Pt[] = [[10.25, 33.45], [10.1, 32.6], [9.9, 31.6], [9.4, 30.7]];
// the Garamantes' northern edge in the Fezzan, and the desert west of it
const GARAMANTES_NORTH: Pt[] = [[11.6, 27.0], [12.4, 27.9], [13.6, 28.3], [14.8, 28.1], [15.7, 27.3]];
const LIBYA_WEST: Pt[] = [[9.2, 29.8], [10.2, 28.6], [11.0, 27.7], [11.6, 27.0]];
// round Cyrenaica and Marmarica offshore, to Egypt's edge west of Alexandria
const CYRENAICA_SEA: Pt[] = [[19.3, 30.5], [19.3, 31.0], [19.7, 32.0], [20.5, 33.0], [22.5, 33.2], [24.0, 32.5], [25.5, 31.9], [27.5, 31.6], [28.8, 31.4]];
// once the Greeks come: the edge of the Cyrenaican plateau and the Marmarica coast, along the line
// near-east draws for Ptolemaic Cyrenaica, so the two meet
const CYRENE_SOUTH: Pt[] = [[19.6, 30.2], [20.3, 30.6], [21.0, 31.3], [22.5, 31.65], [23.6, 31.65], [25.15, 31.3], [26.5, 31.0], [27.3, 30.95], [28.3, 30.65], [28.8, 30.6]];
// Egypt's western edge, then the north side of the sand seas, with Siwa on the Libyan side
const LIBYA_EAST_SOUTH: Pt[] = [[28.8, 30.6], [28.3, 28.6], [26.0, 28.8], [24.6, 28.0], [22.0, 27.5], [19.5, 27.8], [17.5, 28.2], [16.0, 28.4]];
// Roman Tingitana: the plain from Sala to Volubilis and the Tangier peninsula; after about 285 only the north
const TINGITANA: Pt[] = [[-7.4, 33.9], [-6.9, 33.7], [-6.2, 33.7], [-5.6, 33.85], [-5.15, 34.05], [-5.15, 34.6], [-5.25, 35.2], [-5.2, 35.4], [-5.0, 35.65]];
const TINGITANA_LATE: Pt[] = [[-6.45, 35.25], [-6.05, 35.12], [-5.6, 35.15], [-5.3, 35.35], [-5.1, 35.6]];

// the Fezzan south of the Garamantes' northern edge. before the Garamantian state, about 500,
// the Libyans' zone runs over it
const GARAMANTES_SOUTH: Pt[] = [[15.7, 25.6], [14.7, 25.1], [12.6, 25.0], [11.5, 26.0]];
const FEZZAN_SOUTH: Pt[] = [GARAMANTES_NORTH[GARAMANTES_NORTH.length - 1], ...GARAMANTES_SOUTH, GARAMANTES_NORTH[0]];

// Carthage overseas
const CARTHAGE_CITY: Pt[] = [[10.12, 37.02], [10.45, 37.02], [10.45, 36.72], [10.12, 36.72]];
// Utica and the Medjerda mouth, north of the city's box: by tradition older than Carthage
const UTICA: Pt[] = [[9.95, 37.3], [10.6, 37.3], [10.45, 37.02], [10.12, 37.02], [9.95, 37.02]];
// the Libyans' coast before 540 steps round Utica and the city's box
const CITY_DETOUR: Pt[] = [CARTHAGE_CITY[0], ...rev(CARTHAGE_CITY.slice(1))];
const UTICA_DETOUR: Pt[] = [UTICA[0], UTICA[4], ...CITY_DETOUR];
// after 540 Utica is Carthage's partner, not its subject: the part of it west of Cape Bon's edge
const UTICA_ALLY: Pt[] = [[9.95, 37.3], [10.2, 37.3], [10.12, 37.0], [9.95, 37.0]];
// the Sahel coast, Hadrumetum and Leptis Minor, old Phoenician towns in Carthage's orbit after 540
const SAHEL_INLAND: Pt[] = [[10.42, 35.95], [10.48, 35.65], [10.8, 35.42], [11.15, 35.3]];
const CAPE_BON: Pt[] = [[10.2, 37.3], [10.12, 37.0], [10.0, 36.65], [10.2, 36.4], [10.5, 36.25], [10.75, 36.1], [11.4, 36.6], [11.3, 37.3]];
// the coasts and plains, in to the line of Punic hill forts by Macomer and Bonorva; the inland edge is
// the one europe-west gives the Nuragic interior
const SARDINIA: Pt[] = [[8.0, 40.5], [7.9, 39.8], [8.1, 38.8], [9.0, 38.7], [9.8, 39.0], [9.9, 39.75], [9.55, 39.72], [9.28, 39.74], [9.02, 39.9], [8.82, 40.15], [8.88, 40.47], [8.6, 40.6]];
const EBUSUS: Pt[] = [[1.05, 38.55], [1.75, 38.55], [1.75, 39.2], [1.05, 39.2]];
const MALTA: Pt[] = [[14.05, 35.7], [14.7, 35.7], [14.7, 36.15], [14.05, 36.15]];
// the epikrateia, west of the Halycus (Platani) and Thermae
const WEST_SICILY: Pt[] = [[11.9, 37.8], [12.0, 38.3], [13.0, 38.35], [13.75, 38.2], [13.68, 37.95], [13.55, 37.7], [13.4, 37.5], [13.3, 37.38], [13.3, 37.15], [12.3, 37.4]];
// before 409 only the Phoenician towns at the western tip, Motya, Panormus and Solus, with Elymian Segesta as an ally
const WEST_SICILY_PHOENICIAN: Pt[] = [[11.9, 37.8], [12.0, 38.3], [13.0, 38.35], [13.6, 38.2], [13.55, 37.95], [12.95, 37.85], [12.75, 37.7], [12.4, 37.55]];
// Barcid Spain, from the Guadiana to the Júcar (Sucro), with Saguntum left outside, and north no
// further than the region of Baetica (scripts/seed/west.json): past it a strip of Carthage's color was
// left with no name once the entry of 209 had colored the rest. the land edge is the one europe-west's
// Cynetes, Celtiberians and Iberians share
const BARCID_SPAIN: Pt[] = [[-7.6, 36.85], [-7.4, 36.95], [-7.4, 37.18], [-7.35, 37.6], [-7.0, 38.0], [-7.0, 38.72], [-6.0, 38.78], [-5.3, 38.75], [-5.3, 38.96], [-4.4, 39.02], [-3.4, 38.96], [-2.55, 38.82], [-2.05, 38.8], [-1.6, 39.3], [-0.9, 39.18], [-0.25, 39.17], [0.5, 38.7],[-0.2, 37.8], [-1.6, 36.7], [-3.0, 36.5], [-4.5, 36.4], [-5.15, 36.05], [-5.45, 36.0], [-5.75, 35.97], [-6.3, 36.15], [-6.7, 36.55]];
// from 219 to about 212 the frontier runs past Saguntum to the Mijares, and the coast on to the
// Ebro, the line agreed with Rome in 226, is Carthage's sphere, raided by both sides from 217
const SAGUNTUM_EDGE: Pt[] = [[-1.15, 39.55], [-0.75, 39.85], [-0.3, 40.05], [0.2, 40.0], [0.6, 39.3]];
const BARCID_SAGUNTUM: Pt[] = [...BARCID_SPAIN.slice(0, 14), ...SAGUNTUM_EDGE, ...BARCID_SPAIN.slice(16)];
const EBRO_COAST: Pt[] = [[-0.3, 40.05], [-0.55, 40.5], [0.05, 40.85], [0.52, 40.8], [1.2, 40.65], [0.7, 40.1], [0.2, 40.0]];
// the Phoenician colonies before Carthage led them: small coastal patches, the hinterland stays native.
// Gadir and the towns of the Spanish coast, Gadir to Abdera, are europe-west's phoenician-spain until
// the Barcids land in 237. carthage draws nothing over them before then, not even an outer ring: the
// checks count outer rings as holders, and how far Carthage ruled them before 237 is argued over
const LIXUS: Pt[] = [[-6.45, 35.05], [-6.0, 35.08], [-6.0, 35.32], [-6.45, 35.35]];
// Hadrumetum (Sousse) and the Monastir headland. Sallust (Jugurtha 19) says Phoenicians founded it but
// not when, and the earliest Punic finds at Sousse, from the tophet, are of the 7th or 6th century.
// it is drawn from 630, which matches the libyans' Cyrene boundary and is still a guess; the place
// in roman-west should start then too
const HADRUMETUM: Pt[] = [[10.52, 35.92], [11.1, 35.92], [11.1, 35.74], [10.52, 35.74]];
// the Libyans' east coast from 630 to 540, out at sea down the Gulf of Hammamet and round Hadrumetum
const TUNISIA_SEA_HADRUMETUM: Pt[] = [[11.3, 37.3], [11.4, 36.6], HADRUMETUM[1], HADRUMETUM[0], HADRUMETUM[3], HADRUMETUM[2], [11.5, 35.4], [11.6, 34.6]];
// the Libyans' Atlantic coast steps round Lixus while it is a Phoenician town
const MOROCCO_SEA_LIXUS: Pt[] = [...MOROCCO_SEA.slice(1, 6), ...LIXUS, ...MOROCCO_SEA.slice(6)];
// Motya at the western tip, and Panormus and Solus on the north coast: the notches europe-west's Sicels
// leave after 734, when Thucydides (6.2.6) says the Phoenicians drew back to these three
const MOTYA: Pt[] = [[12.0, 38.3], [12.4, 38.05], [12.53, 38.0], [12.68, 37.92], [12.72, 37.72], [12.59, 37.66], [12.5, 37.58], [12.1, 37.6]];
const PANORMUS: Pt[] = [[13.15, 38.3], [13.18, 38.18], [13.25, 38.02], [13.5, 37.98], [13.56, 38.05], [13.6, 38.15], [13.7, 38.35]];
// Sulcis on Sant'Antioco, Nora on its headland, Tharros on the Sinis peninsula
const SULCIS: Pt[] = [[8.2, 39.2], [8.2, 38.92], [8.48, 38.92], [8.58, 39.08], [8.5, 39.2]];
const NORA: Pt[] = [[8.92, 39.05], [8.92, 38.92], [9.1, 38.92], [9.1, 39.05]];
const THARROS: Pt[] = [[8.3, 40.02], [8.3, 39.82], [8.52, 39.82], [8.5, 40.02]];
// the plain of Aléria on Corsica's east coast, the same box as europe-west's ALALIA_COAST. Polybius
// (1.10.5) says that by 264 Carthage held all the islands of the Sardinian and Tyrrhenian seas (the
// same sentence gives it much of Iberia, so it is a sweeping claim), and in
// 259 Scipio took Aleria (his epitaph; Zonaras 8.11), most likely from a Punic garrison. a treaty in
// Servius (on Aeneid 4.628) left Corsica neutral, so the hold is drawn loose, as an outer ring
const ALERIA: Pt[] = [[9.35, 41.9], [9.73, 41.9], [9.73, 42.3], [9.35, 42.3]];

const SAHEL_COAST: Ring = ring([[10.75, 36.1]], SAHEL_INLAND, [[11.5, 35.4]]);
const AFRICA_CARTHAGE: Ring = ring(CARTHAGE_WEST, CARTHAGE_SOUTH, EMPORIA_INLAND, SYRTIS_SEA, TUNISIA_SEA);
const AFRICA_VETUS: Ring = ring(FOSSA_REGIA, TUNISIA_SEA);
const EMPORIA: Ring = ring([[10.4, 34.05]], EMPORIA_INLAND, SYRTIS_SEA);
// Leptis and its land, about 13.9 to 14.6°E with Zliten at the eastern edge, from the coast to the Emporia's inland edge
const EMPORIA_W: Pt[] = EMPORIA_INLAND.slice(0, EMPORIA_INLAND.indexOf(LEPTIS_W) + 1);
const EMPORIA_E: Pt[] = EMPORIA_INLAND.slice(EMPORIA_INLAND.indexOf(LEPTIS_E));
const LEPTIS: Ring = ring([[13.9, 33.0]], EMPORIA_INLAND.slice(EMPORIA_INLAND.indexOf(LEPTIS_W), EMPORIA_INLAND.indexOf(LEPTIS_E) + 1), [[14.6, 32.9]]);
// Numidia's Emporia east of Leptis, on to the Philaeni, once Leptis has gone over to Rome
const EMPORIA_EAST_OF_LEPTIS: Ring = ring([[14.6, 32.9], [15.6, 32.6], [17.0, 31.5], [19.1, 30.6]], rev(EMPORIA_E));

// ---------------------------------------------------------------- south of the Sahara

// the inland delta of the Niger, from Ségou to the lakes below Timbuktu
const MIDDLE_NIGER: Pt[] = [[-3.6, 16.8], [-2.8, 16.5], [-2.9, 15.3], [-3.4, 14.2], [-4.3, 13.3], [-5.6, 13.0], [-6.3, 13.3], [-6.2, 14.2], [-5.4, 15.1], [-4.6, 16.0]];
// the Sahel from the Senegal coast to Darfur, between the desert and the wooded savanna
const SAHEL_NORTH_WEST: Pt[] = [[-16.7, 18.4], [-12.0, 18.6], [-8.0, 19.0], [-5.0, 17.4]];
const SAHEL_NORTH_EAST: Pt[] = [[-2.0, 17.1], [1.0, 17.0], [4.0, 16.6], [8.0, 17.0], [12.0, 17.0], [16.0, 16.5], [20.0, 16.2], [24.0, 16.0]];
const SAHEL_SOUTH: Pt[] = [[24.0, 12.5], [20.0, 11.6], [16.0, 10.8], [13.0, 11.0], [10.0, 11.3], [6.0, 11.6], [2.0, 11.6], [-2.0, 11.8], [-6.0, 12.0], [-10.0, 12.0], [-14.0, 12.2], [-17.2, 12.4], [-17.8, 14.7]];
// central Nigeria, south and west of the Jos Plateau, where the Nok sites cluster
const NOK: Pt[] = [[6.6, 9.6], [7.2, 10.55], [8.4, 10.65], [9.6, 10.1], [9.7, 9.0], [8.8, 8.1], [7.4, 8.0], [6.7, 8.6]];

// the Bantu expansion. the grassfields of Cameroon and the Cross River, then the forest,
// the Great Lakes, and the savannas to the south and east. these lines are honest guesses
const BANTU_HOME: Pt[] = [[8.2, 4.3], [8.4, 5.0], [8.8, 6.4], [10.5, 6.7], [12.5, 6.2], [14.5, 5.2], [16.5, 4.2]];
const BANTU_NORTH: Pt[] = [[18.5, 4.4], [22.0, 4.5], [25.5, 3.8], [28.5, 2.8], [30.5, 2.2], [32.0, 1.8], [33.5, 1.7], [34.6, 1.2], [35.2, 0.2]];
const GULF_OF_GUINEA_SEA: Pt[] = [[11.5, -5.0], [8.5, -1.0], [9.0, 1.5], [9.3, 3.0], [9.4, 3.7]];
// the hills behind the Kenya and Tanzania coast. the coast itself, as far south as the
// Rufiji, is Azania in arabia-horn, and this edge follows theirs
const BANTU_EAST_COAST: Pt[] = [[35.6, -1.5], [36.8, -2.8], [38.2, -2.9], [39.6, -3.2], [39.0, -4.2], [38.6, -5.2], [38.3, -6.0], [38.6, -7.0], [38.7, -8.0], [38.9, -8.6], [40.2, -8.6], [40.5, -10.5], [41.2, -14.5], [40.0, -17.0], [37.5, -18.8], [36.0, -21.0], [36.0, -24.0], [33.8, -26.3]];
// the frontier of farming in the 2nd and 3rd centuries: across Angola, along the Zambezi, and down the Mozambique coast to Matola
const ZAMBEZI_LINE: Pt[] = [[13.0, -12.5], [15.5, -13.5], [19.0, -14.5], [22.5, -16.0], [25.0, -17.6], [27.5, -17.0], [29.0, -16.4], [31.5, -16.3], [33.0, -17.0], [34.0, -19.0], [33.4, -21.0], [32.9, -23.0], [32.3, -24.8], [31.9, -26.4], [33.0, -26.8]];
// by about 400: the Zimbabwe plateau, the Limpopo, the eastern highveld and the Natal coast
const LIMPOPO_LINE: Pt[] = [[11.5, -15.5], [14.5, -16.5], [18.0, -17.5], [21.0, -18.0], [24.0, -18.5], [26.0, -20.0], [27.5, -21.5], [28.0, -23.0], [26.9, -24.6], [27.3, -26.1], [28.8, -27.4], [29.3, -28.8], [29.7, -30.5], [29.54, -31.62], [30.2, -31.9]];
// round the Cape, offshore
const SOUTHERN_SEA: Pt[] = [[33.0, -28.0], [31.8, -30.5], [29.8, -32.8], [26.0, -34.6], [20.0, -35.3], [17.5, -34.5], [16.0, -31.0], [14.0, -26.0], [13.5, -22.0], [11.5, -17.0]];

export const polities: WorldPolity[] = [
  {
    id: 'kush',
    name: 'the Kingdom of Kush',
    aka: 'Aethiopia',
    family: 'nile',
    kind: 'kingdom',
    rank: 1,
    knownFrom: -850,
    summary:
      'Kush was the great kingdom of the Middle Nile, ruled from Napata and later from Meroë, and for close to a century its kings were pharaohs of Egypt as well. Greek and Roman writers called its people Ethiopians. We can sound out its Meroitic script, but we still understand very little of the language itself.',
    sources: [
      'Herodotus 2.29',
      'Piye, Victory Stela',
      'Strabo 17.1.54',
      'László Török, The Kingdom of Kush (1997)',
      'Derek A. Welsby, The Kingdom of Kush (1996)',
    ],
    phases: [
      {
        from: -850,
        to: -761,
        note: 'A line of rulers buried at el-Kurru holds the land around Napata; how far it reached is guesswork',
        rings: [ring([[29.88, 20.8]], [KE3, KE4, KE5, KE6, KE7, KE8, KE9, KE10], [[33.6, 15.0], [31.9, 15.2]], [KW3, KW4, KW5, KW6, KW7, KW8])],
      },
      {
        from: -760,
        to: -745,
        note: 'Kashta rules down to the First Cataract, where a stela of his was found on Elephantine',
        // the north edge sits on near-east's Egypt at 24°N, so Elephantine itself stays Egyptian
        rings: [ring([[32.2, 24.0], [33.25, 24.0], KN2, KE1], NILE_EAST.slice(0, -1), [[33.6, 15.0], [31.9, 15.2]], [KW3, KW4, KW5, KW6, KW7, KW8, KWX, KW9, KW10, KW11], [[32.25, 23.45]])],
      },
      {
        from: -744,
        to: -713,
        note: 'Piye holds Upper Egypt, and in about 728 makes the princes of the Delta submit',
        rings: [ring(EGYPT_EAST_UPPER, [KN2, KE1], KUSH_SOUTH, [KW10, KW11], EGYPT_WEST_UPPER)],
      },
      {
        from: -712,
        to: -672,
        note: 'The Kushite pharaohs rule the whole of Egypt from about 712',
        rings: [ring(EGYPT_EAST_LOWER, EGYPT_EAST_UPPER, [KN2, KE1], KUSH_SOUTH, [KW10, KW11], EGYPT_WEST_UPPER, EGYPT_WEST_LOWER)],
      },
      {
        from: -671,
        to: -656,
        note: 'Assyria takes Memphis in 671, but Thebes stays loyal to Kush until 656',
        rings: [ring(EGYPT_EAST_UPPER, [KN2, KE1], KUSH_SOUTH, [KW10, KW11], EGYPT_WEST_UPPER)],
      },
      {
        from: -655,
        to: -271,
        note: 'Back in Nubia, the Napatan kings rule from the Second Cataract upstream',
        rings: [ring([[30.77, 22.05], [32.69, 22.05]], KUSH_SOUTH)],
      },
      {
        from: -270,
        to: 350,
        note: 'Royal burials move to Meroë; the border with Egypt shifts about in Lower Nubia until Augustus fixes it at Hiera Sykaminos',
        rings: [ring([KN1, KN2, KE1], KUSH_SOUTH, [KW10, KW11])],
      },
    ],
  },
  {
    id: 'noba',
    name: 'the Noba',
    aka: 'the Nubae',
    family: 'nile',
    kind: 'peoples',
    rank: 3,
    knownFrom: -230,
    summary:
      "Eratosthenes heard of the Noba in the 3rd century BCE as a large people west of the Nile, split into several small kingdoms and owing nothing to Meroë. When Meroë faded in the 4th century CE they spread along the river itself, and the Christian kingdoms of Makuria and Alodia later grew up among them.",
    sources: ['Strabo 17.1.2', "Ezana's inscription on his war against the Noba", 'Derek A. Welsby, The Medieval Kingdoms of Nubia (2002)'],
    phases: [
      {
        from: -300,
        to: 350,
        note: "West of the Nile, beyond Meroë's reach",
        rings: [ring([KW1, KW2, KW3, KW4, KW5, KW6], rev(KORDOFAN))],
      },
      {
        from: 351,
        to: 549,
        note: 'With Meroë gone, the Noba settle the river upstream of Nobadia, as far as the Gezira',
        rings: [ring([KWX], NILE_EAST.slice(1), KS, KORDOFAN, [KW6, KW7, KW8])],
      },
      {
        from: 550,
        to: 600,
        note: 'Makuria holds the river from the Third Cataract to the Fifth; the Noba keep the Butana, the Gezira and Kordofan, where Alodia is taking shape',
        rings: [ring([KWX, KEX, KE3, KE4, MAKURIA_N, KW8]), ring(rev(MAKURIA_S), [KE8, KE9, KE10, KE11], KS, KORDOFAN)],
      },
    ],
  },
  {
    id: 'makuria',
    name: 'Makuria',
    aka: 'the Maccuritae',
    family: 'nile',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 568,
    summary:
      "Makuria was a Nubian kingdom on the great bend of the Nile, ruled from Dongola, a fortress town built on the east bank early in the 6th century. John of Biclar, a Spanish monk who was living in Constantinople at the time, says the Makurians took up Christianity in the late 560s and in 573 sent envoys to Justin II with gifts of ivory and a giraffe. Within the next century or so it took in Nobadia to the north, though exactly when we don't know.",
    sources: ['John of Biclar, Chronicle', 'John of Ephesus, Ecclesiastical History 4', 'Derek A. Welsby, The Medieval Kingdoms of Nubia (2002)', 'William Y. Adams, Nubia: Corridor to Africa (1977)'],
    phases: [
      {
        from: 550,
        to: 600,
        note: 'A kingdom on the Dongola reach and the great bend, from the Third Cataract to the Fifth',
        rings: [ring([MAKURIA_N, KE4, KE5, KE6, KE7], MAKURIA_S, [KW7])],
      },
    ],
  },
  {
    id: 'nobatia',
    name: 'Nobadia',
    aka: 'the Nobatae',
    family: 'nile',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 298,
    summary:
      'Nobadia grew up in Lower Nubia as Meroë faded, among the Nobatae, a people Rome paid to keep its southern frontier quiet. Its kings were buried with their horses under great mounds at Ballana and Qustul, and one of them, Silko, had his victory over the Blemmyes carved in Greek on the temple wall at Talmis. The kingdom became Christian in the 540s.',
    sources: ['Procopius, Wars 1.19', 'The inscription of Silko at Kalabsha', 'William Y. Adams, Nubia: Corridor to Africa (1977)', 'Derek A. Welsby, The Medieval Kingdoms of Nubia (2002)'],
    phases: [
      {
        from: 351,
        to: 449,
        note: 'Kings buried in the mounds at Ballana and Qustul rule Lower Nubia',
        rings: [ring([KN1, KN2, KE1, KE2, KEX, KWX, KW9, KW10, KW11])],
      },
      {
        from: 450,
        to: 600,
        note: 'Silko drives the Blemmyes from the river towns, around the middle of the 5th century',
        rings: [ring(DODEKA_N, [BLEMMYE_NW, KN2, KE1, KE2, KEX, KWX, KW9, KW10, KW11, KN1])],
      },
    ],
  },
  {
    id: 'blemmyes',
    name: 'the Blemmyes',
    family: 'nile',
    kind: 'peoples',
    rank: 3,
    knownFrom: -270,
    summary:
      'The Blemmyes were the herders of the desert between the Nile and the Red Sea, very likely ancestors of the Beja who live there now. Pliny passed on a story that they had no heads and wore their faces on their chests, which shows how little Rome knew them, though Upper Egypt came to know them well once their raids began in the 3rd century CE. From the late 4th century until Silko drove them out, they ruled the stretch of the Nile just south of Philae, from the town of Talmis.',
    sources: ['Theocritus, Idylls 7', 'Strabo 17.1.2', 'Pliny, Natural History 5.46', 'Procopius, Wars 1.19', 'Jitse H. F. Dijkstra, Philae and the End of Ancient Egyptian Religion (2008)'],
    phases: [
      {
        from: -300,
        to: 297,
        note: 'Desert peoples between the Nile and the Red Sea, first named by Greek writers',
        rings: [ring(EASTERN_DESERT, rev([KE1, KE2, KEX, KE3, KE4, KE5, KE6, KE7, KE8]), [KN2])],
      },
      {
        from: 298,
        to: 449,
        note: "Diocletian pulls Rome's frontier back to Philae in 298; by the late 4th century Blemmye kings rule the river south of it",
        rings: [ring(DODEKA_N, EASTERN_DESERT, rev([KE1, KE2, KEX, KE3, KE4, KE5, KE6, KE7, KE8]), [KN2, KN1])],
      },
      {
        from: 450,
        to: 600,
        note: 'Silko of Nobadia pushes them back into the desert',
        rings: [ring(EASTERN_DESERT, rev([KE1, KE2, KEX, KE3, KE4, KE5, KE6, KE7, KE8]), [KN2])],
      },
    ],
  },
  {
    id: 'carthage',
    name: 'Carthage',
    aka: 'Karchedon',
    family: 'carthage',
    kind: 'empire',
    rank: 1,
    knownFrom: -814,
    summary:
      "Carthage began as a colony of Tyre and became the leading power of the western Mediterranean, holding western Sicily, Sardinia and a ring of trading towns while its fleet kept others out. It lost Sicily and Sardinia to Rome in the 240s and 230s, built a new empire in Spain under the Barcid family, and lost that too in Hannibal's war. Rome destroyed the city in 146 BCE.",
    sources: ['Polybius 1-3', 'Justin, Epitome 18-19', 'Diodorus Siculus 13-14', 'Appian, Punic Wars', 'Serge Lancel, Carthage: A History (1995)', 'Dexter Hoyos, The Carthaginians (2010)'],
    // before 540 the city is one of the Phoenician colonies, drawn with them below
    phases: [
      {
        from: -540,
        to: -410,
        note: 'Carthage leads the western Phoenicians: Sardinia, Ibiza, the Emporia, with Utica, Hadrumetum and the towns at the tip of Sicily as allies',
        rings: [CAPE_BON, EMPORIA, SARDINIA, EBUSUS, MALTA],
        outer: [WEST_SICILY_PHOENICIAN, UTICA_ALLY, SAHEL_COAST],
        label: [10.3, 36.7],
      },
      {
        from: -409,
        to: -281,
        note: 'After the campaigns of 409 to 405 Carthage rules western Sicily outright and its African territory has grown. The Phoenician towns of southern Spain look to it, but how far it ruled them is argued over, so they are drawn on their own',
        rings: [AFRICA_CARTHAGE, WEST_SICILY, SARDINIA, EBUSUS, MALTA],
      },
      {
        from: -280,
        to: -260,
        note: 'As the Etruscan hold on Corsica lapses, Carthage seems to put a garrison at Aleria. Polybius says that by 264 it held all the islands of the Tyrrhenian sea, a sweeping claim, and a treaty Servius preserves left Corsica neutral; Scipio’s capture of Aleria in 259 is the firmer sign of a Punic post there',
        rings: [AFRICA_CARTHAGE, WEST_SICILY, SARDINIA, EBUSUS, MALTA],
        outer: [ALERIA],
      },
      {
        from: -259,
        to: -242,
        note: 'Lucius Scipio takes Aleria in 259, and the war goes on in Sicily, where Carthage still holds the west',
        rings: [AFRICA_CARTHAGE, WEST_SICILY, SARDINIA, EBUSUS, MALTA],
      },
      {
        from: -241,
        to: -238,
        note: 'Sicily is lost to Rome in 241; Sardinia follows in 238',
        rings: [AFRICA_CARTHAGE, SARDINIA, EBUSUS, MALTA],
      },
      {
        from: -237,
        to: -220,
        note: 'Hamilcar, Hasdrubal and Hannibal win an empire in Spain; Malta is still Carthaginian',
        rings: [AFRICA_CARTHAGE, BARCID_SPAIN, EBUSUS, MALTA],
        // Barcid Spain is bigger than the African land, so the computed centre wrote "Carthage" in
        // Andalusia and left the city's own country to be called Africa. the name stays at home
        label: [9.61, 36.26],
      },
      {
        from: -219,
        to: -219,
        note: 'Hannibal takes Saguntum after an eight-month siege; the coast on to the Ebro is Carthage’s side of the line of 226',
        rings: [AFRICA_CARTHAGE, BARCID_SAGUNTUM, EBUSUS, MALTA],
        label: [9.61, 36.26],
        outer: [EBRO_COAST],
      },
      {
        from: -218,
        to: -212,
        note: 'Rome takes Malta in 218 as Hannibal marches on Italy; from 217 the Scipios raid south of the Ebro',
        rings: [AFRICA_CARTHAGE, BARCID_SAGUNTUM, EBUSUS],
        label: [9.61, 36.26],
        outer: [EBRO_COAST],
      },
      {
        from: -211,
        to: -206,
        note: 'Rome has Saguntum back by about 212, and wins the rest of Spain between 209 and 206',
        rings: [AFRICA_CARTHAGE, BARCID_SPAIN, EBUSUS],
        label: [9.61, 36.26],
      },
      {
        from: -205,
        to: -162,
        note: 'Spain is gone, and after the peace of 201 Carthage keeps only its land in Africa, with Masinissa pressing at the edges',
        rings: [AFRICA_CARTHAGE],
      },
      {
        from: -161,
        to: -146,
        note: 'Masinissa takes the Emporia and the Great Plains; what is left becomes Rome’s province in 146',
        rings: [AFRICA_VETUS],
      },
    ],
  },
  {
    id: 'phoenician-colonies',
    name: 'the Phoenician colonies',
    family: 'carthage',
    kind: 'city-states',
    rank: 3,
    knownFrom: -814,
    summary:
      "Before Carthage led them, the Phoenician towns of the west were independent daughters of Tyre, each holding little more than its harbor and a strip of farmland: Utica, Hadrumetum and Carthage in Africa, Lixus on the Atlantic coast of Morocco, Motya, Panormus and Solus in Sicily, Sulcis and Nora in Sardinia, and from 654 Ebusus on Ibiza. Carthage took the lead among them from about 540; Lixus, far out beyond the Straits, seems to have gone its own way, and a Greek sailing guide of the 4th century still calls it simply a Phoenician city.",
    sources: ['Thucydides 6.2.6', 'Velleius Paterculus 1.2.4', 'Diodorus Siculus 5.16', 'Sallust, The Jugurthine War 19', 'Pseudo-Scylax, Periplus', 'María Eugenia Aubet, The Phoenicians and the West (2nd ed., 2001)'],
    phases: [
      {
        from: -814,
        to: -801,
        note: 'Tyrians found Carthage, by the traditional date in 814, near Utica, which tradition made older still',
        rings: [CARTHAGE_CITY, UTICA],
      },
      {
        from: -800,
        to: -735,
        note: 'Phoenicians settle at Lixus on the Atlantic coast of Morocco',
        rings: [CARTHAGE_CITY, UTICA, LIXUS],
      },
      {
        from: -734,
        to: -655,
        note: 'As the Greeks reach Sicily the Phoenicians draw back to Motya, Panormus and Solus; Sulcis and Nora are Phoenician towns too',
        rings: [CARTHAGE_CITY, UTICA, LIXUS, MOTYA, PANORMUS, SULCIS, NORA],
      },
      {
        from: -654,
        to: -631,
        note: 'Ibiza is settled in 654, by Diodorus’s count, and Tharros grows on the Sinis peninsula',
        rings: [CARTHAGE_CITY, UTICA, LIXUS, MOTYA, PANORMUS, SULCIS, NORA, THARROS, EBUSUS],
      },
      {
        from: -630,
        to: -541,
        note: 'Phoenicians at Hadrumetum: Sallust says they founded it but gives no date, and the earliest finds at Sousse are of the 7th or 6th century, so this date is a guess',
        rings: [CARTHAGE_CITY, UTICA, LIXUS, HADRUMETUM, MOTYA, PANORMUS, SULCIS, NORA, THARROS, EBUSUS],
      },
      {
        from: -540,
        to: -301,
        note: 'Carthage now leads the Phoenicians of Africa, Sicily and Sardinia; Lixus, as far as we can tell, goes its own way',
        rings: [LIXUS],
      },
    ],
  },
  {
    id: 'massylii',
    name: 'the Massylii',
    family: 'african',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -218,
    summary:
      "The Massylii were the eastern Numidians, horse-breeding people of the high plains between Carthage and the Ampsaga, under a royal house we can trace back to Masinissa's grandfather Zilalsan. Masinissa fought for Carthage in Spain, changed sides in 206, and came home to win back his father's kingdom with Roman help.",
    sources: ['Polybius 3.33', 'Livy 24.48-49', 'Livy 29.29-33', 'Appian, Punic Wars', 'The Dougga dedication to Masinissa (139 BCE)', 'Gabriel Camps, Aux origines de la Berbérie: Massinissa ou les débuts de l’histoire (1961)'],
    phases: [
      {
        from: -300,
        to: -203,
        note: 'A Numidian kingdom on the high plains; Syphax overruns it in 205 and 204',
        rings: [ring([[6.3, 37.3]], CARTHAGE_WEST, rev(SAHARAN_ATLAS.slice(SAHARAN_ATLAS.indexOf(AMPSAGA_S))), rev(AMPSAGA.slice(1, -1)))],
      },
    ],
  },
  {
    id: 'masaesyli',
    name: 'the Masaesyli',
    family: 'african',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -218,
    summary:
      'The Masaesyli were the western Numidians, from the Moulouya to the Ampsaga, and under Syphax they were the strongest of the Numidian kingdoms. Both Rome and Carthage courted him; he chose Carthage, married Hasdrubal’s daughter Sophonisba, and was captured by Masinissa and the Romans in 203.',
    sources: ['Polybius 3.33', 'Livy 24.48', 'Livy 30.11-15', 'Polybius 14.1-9', 'Appian, Punic Wars'],
    phases: [
      {
        from: -300,
        to: -203,
        note: 'A Numidian kingdom with its capital at Siga, and later at Cirta too',
        // east of the visual centre, so it doesn't run on from Mauretania's label in the Mediterranean view
        label: [2.8, 35.4],
        rings: [ring(MOULOUYA.slice(0, 1), ALGERIA_SEA, AMPSAGA.slice(1), rev(SAHARAN_ATLAS.slice(0, SAHARAN_ATLAS.indexOf(AMPSAGA_S) + 1)), rev(MOULOUYA).slice(1))],
      },
    ],
  },
  {
    id: 'numidia',
    name: 'the Kingdom of Numidia',
    aka: 'Numidia',
    family: 'african',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -202,
    summary:
      "Masinissa joined the two Numidian kingdoms into one after Zama and ruled it for more than fifty years, nibbling away Carthage's land with Rome's quiet approval; Polybius credits him with turning a land of herders into one of farms. His grandson Jugurtha fought Rome for six years. Juba I sided with the Pompeians in Rome's civil war, and after Thapsus in 46 BCE Caesar made most of the kingdom a province.",
    sources: ['Polybius 36.16', 'Appian, Punic Wars', 'Sallust, The Jugurthine War', 'Caesar (attrib.), The African War', 'Gabriel Camps, Aux origines de la Berbérie: Massinissa ou les débuts de l’histoire (1961)'],
    phases: [
      {
        from: -202,
        to: -162,
        note: 'Masinissa rules from Carthage’s frontier to the Moulouya, though Syphax’s son Vermina keeps part of the west for a time',
        rings: [ring(MOULOUYA.slice(0, 1), ALGERIA_SEA, CARTHAGE_WEST, rev(SAHARAN_ATLAS), rev(MOULOUYA).slice(1))],
      },
      {
        from: -161,
        to: -112,
        note: 'Masinissa takes the Emporia and the Great Plains from Carthage; after 146 Numidia borders Rome',
        rings: [ring(MOULOUYA.slice(0, 1), ALGERIA_SEA, FOSSA_REGIA, [[10.4, 34.05]], rev(SYRTIS_SEA), rev(EMPORIA_INLAND), rev(CARTHAGE_SOUTH), rev(SAHARAN_ATLAS), rev(MOULOUYA))],
      },
      // from 111 Leptis is out of the kingdom, so the Emporia come in two pieces either side of it
      {
        from: -111,
        to: -106,
        note: 'Leptis asks Rome for friendship and alliance at the start of the war, in 111, and in 108 takes a Roman garrison (Sallust, Jugurtha 77)',
        rings: [
          ring(MOULOUYA.slice(0, 1), ALGERIA_SEA, FOSSA_REGIA, [[10.4, 34.05], [11.3, 33.8], [12.5, 33.2], [13.9, 33.0]], rev(EMPORIA_W), rev(CARTHAGE_SOUTH), rev(SAHARAN_ATLAS), rev(MOULOUYA)),
          EMPORIA_EAST_OF_LEPTIS,
        ],
      },
      {
        from: -105,
        to: -46,
        note: 'Bocchus of Mauretania is paid with the western part of the kingdom for handing over Jugurtha',
        // between the Chelif and the Hodna, clear of Mauretania's label and the corpus
        label: [3.6, 35.4],
        rings: [
          ring(CHELIF.slice(0, 1), ALGERIA_SEA.slice(2), FOSSA_REGIA, [[10.4, 34.05], [11.3, 33.8], [12.5, 33.2], [13.9, 33.0]], rev(EMPORIA_W), rev(CARTHAGE_SOUTH), rev(SAHARAN_ATLAS.slice(2)), rev(CHELIF)),
          EMPORIA_EAST_OF_LEPTIS,
        ],
      },
    ],
  },
  {
    // a small free city between Numidia's pieces of the Emporia, from the Jugurthine War to Caesar's province
    id: 'leptis',
    name: 'Leptis Magna',
    aka: 'Lepcis, Neapolis',
    family: 'carthage',
    kind: 'city-states',
    rank: 3,
    // the Greek sailing guide that goes under Scylax's name, of about 338, calls it Neapolis
    knownFrom: -338,
    summary:
      "Leptis was an old Phoenician town on the Tripolitanian coast, one of the Emporia; Livy says it paid Carthage a talent a day in dues, and Masinissa took it with the rest of them. At the start of the Jugurthine War, in 111 BCE, it asked Rome for friendship and alliance, and in 108 Metellus sent a garrison of Ligurian cohorts at the town's own request (Sallust, who tells the story, adds that marriage with Numidians had changed its language while its laws and customs stayed mostly Sidonian). It stayed a free city allied to Rome until Caesar's war in Africa, when it sided with Juba I and was fined three million pounds of olive oil a year.",
    sources: ['Sallust, The Jugurthine War 19, 77-79', 'Livy 34.62', 'Pseudo-Scylax, Periplus', 'Strabo 17.3', 'Caesar (attrib.), The African War 97', 'David J. Mattingly, Tripolitania (1995)'],
    phases: [
      {
        from: -111,
        to: -46,
        note: 'Leptis asks Rome for friendship and alliance at the start of the Jugurthine War (111) and in 108 takes a Roman garrison (Sallust, Jugurtha 77); it stays a free city allied to Rome',
        rings: [LEPTIS],
      },
    ],
  },
  {
    id: 'mauretania',
    name: 'the Kingdom of Mauretania',
    aka: 'Maurusia',
    family: 'african',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -218,
    summary:
      'Mauretania was the kingdom of the Mauri, the people Greek writers called Maurusians, in what is now Morocco and western Algeria. The first king we can name is Baga, who lent Masinissa an escort in 206 BCE, and Bocchus I later handed Jugurtha over to Sulla. Its last kings, the scholar Juba II and his son Ptolemy, ruled as Roman clients from Iol, which Juba renamed Caesarea, until Caligula had Ptolemy killed in 40 CE.',
    sources: ['Polybius 3.33', 'Livy 29.30', 'Sallust, The Jugurthine War', 'Strabo 17.3', 'Cassius Dio 53.26', 'Suetonius, Caligula 35', 'Duane W. Roller, The World of Juba II and Kleopatra Selene (2003)'],
    phases: [
      {
        from: -300,
        to: -106,
        note: 'A kingdom of the Mauri west of the Moulouya; its kings are nameless to us before Baga',
        rings: [ring(MOROCCO_SEA.slice(2), MOULOUYA, HIGH_ATLAS)],
      },
      {
        from: -105,
        to: -46,
        note: 'Bocchus I gains western Numidia; how far east it ran is uncertain',
        rings: [ring(MOROCCO_SEA.slice(2), ALGERIA_SEA.slice(0, 2), CHELIF, rev(SAHARAN_ATLAS.slice(0, 3)), HIGH_ATLAS)],
      },
      {
        from: -45,
        to: -33,
        note: 'After Thapsus, Bocchus II in the east and Bogud in the west rule as far as the Ampsaga',
        rings: [ring(MOROCCO_SEA.slice(2), ALGERIA_SEA, AMPSAGA, rev(SAHARAN_ATLAS.slice(0, SAHARAN_ATLAS.indexOf(AMPSAGA_S) + 1)), HIGH_ATLAS)],
      },
      {
        from: -25,
        to: 40,
        note: 'Bocchus II left the kingdom to Rome in 33; Augustus gives it to Juba II in 25 BCE',
        rings: [ring(MOROCCO_SEA.slice(2), ALGERIA_SEA, AMPSAGA, rev(SAHARAN_ATLAS.slice(0, SAHARAN_ATLAS.indexOf(AMPSAGA_S) + 1)), HIGH_ATLAS)],
      },
    ],
  },
  {
    id: 'gaetuli',
    name: 'the Gaetuli',
    family: 'african',
    kind: 'peoples',
    rank: 3,
    knownFrom: -111,
    summary:
      'Gaetuli was the Roman name for the herding peoples of the pre-desert, south of the Moors and the Numidians, from the Atlantic to the Gulf of Gabès. Sallust thought they were among the first people of Africa; Jugurtha raised horsemen among them, and Augustus handed part of their country to Juba II. They moved their flocks between the Saharan oases and the high plains with the seasons, and Rome built its frontier ditches and forts partly to watch those movements.',
    sources: ['Sallust, The Jugurthine War 18-19, 80', 'Strabo 17.3', 'Cassius Dio 53.26', 'Brent D. Shaw, Rulers, Nomads and Christians in Roman North Africa (1995)'],
    phases: [
      {
        from: -300,
        to: 600,
        note: 'Herding peoples of the pre-desert, from the Draa to the chotts',
        // south of the Saharan Atlas, near Ghardaïa, outside every corpus region
        label: [3.5, 32.0],
        rings: [ring(rev(HIGH_ATLAS), SAHARAN_ATLAS, CARTHAGE_SOUTH, GAETULI_EAST, GAETULI_SOUTH, MOROCCO_SEA.slice(1, 2))],
      },
    ],
  },
  {
    id: 'libyans',
    name: 'the Libyans',
    aka: 'Libyes',
    family: 'african',
    kind: 'peoples',
    rank: 2,
    knownFrom: -1000,
    summary:
      'Greeks called every native people of North Africa west of Egypt Libyans, a name taken from the Libu, one of the peoples on Egypt’s western border, and from about 945 BCE a family of Libyan descent sat on Egypt’s own throne. Herodotus lists them tribe by tribe going west from Egypt: the Adyrmachidae, the Nasamones, who went to the oasis of Augila for the date harvest, the Psylli, the Macae and many more. Once the Numidian and Moorish kingdoms take shape, the name here covers the peoples of the Libyan desert and the land behind the Syrtic coast.',
    sources: ['Herodotus 4.168-199', 'Sallust, The Jugurthine War 17-19', 'Synesius, Letters', 'David J. Mattingly, Tripolitania (1995)'],
    phases: [
      // until about 500 the zone runs south over the Fezzan: Mattingly's Early Garamantian
      // hillfort villages, Zinkekra among them, were not yet a state
      {
        from: -1000,
        to: -815,
        note: 'Native peoples from the Atlantic to the edge of Egypt; in the Fezzan, hillfort villages along the Wadi al-Ajal',
        rings: [ring(MOROCCO_SEA.slice(1), ALGERIA_SEA, [[8.6, 37.3], [9.8, 37.6], [10.2, 37.3]], rev(TUNISIA_SEA).slice(1), rev(SYRTIS_SEA), CYRENAICA_SEA, LIBYA_EAST_SOUTH, FEZZAN_SOUTH, rev(LIBYA_WEST), GAETULI_SOUTH)],
      },
      {
        from: -814,
        to: -801,
        note: 'Native peoples from the Atlantic to the edge of Egypt, with a few Phoenician towns along the coast',
        rings: [ring(MOROCCO_SEA.slice(1), ALGERIA_SEA, [[8.6, 37.3], [9.8, 37.6]], UTICA_DETOUR, rev(TUNISIA_SEA).slice(1), rev(SYRTIS_SEA), CYRENAICA_SEA, LIBYA_EAST_SOUTH, FEZZAN_SOUTH, rev(LIBYA_WEST), GAETULI_SOUTH)],
      },
      {
        from: -800,
        to: -631,
        note: 'Phoenicians settle at Lixus, on the Atlantic coast of Morocco',
        rings: [ring(MOROCCO_SEA_LIXUS, ALGERIA_SEA, [[8.6, 37.3], [9.8, 37.6]], UTICA_DETOUR, rev(TUNISIA_SEA).slice(1), rev(SYRTIS_SEA), CYRENAICA_SEA, LIBYA_EAST_SOUTH, FEZZAN_SOUTH, rev(LIBYA_WEST), GAETULI_SOUTH)],
      },
      {
        from: -630,
        to: -541,
        note: 'Greeks from Thera found Cyrene in about 631, and from now on Greeks and Libyans share the Cyrenaican plateau. Phoenicians are at Hadrumetum by about now',
        rings: [ring(MOROCCO_SEA_LIXUS, ALGERIA_SEA, [[8.6, 37.3], [9.8, 37.6]], UTICA_DETOUR, TUNISIA_SEA_HADRUMETUM, rev(SYRTIS_SEA), CYRENAICA_SEA.slice(0, 1), CYRENE_SOUTH, LIBYA_EAST_SOUTH, FEZZAN_SOUTH, rev(LIBYA_WEST), GAETULI_SOUTH)],
      },
      {
        from: -540,
        to: -501,
        note: 'Carthage takes Cape Bon and leads the Phoenician towns of the coast, Utica, Hadrumetum and the Syrtic Emporia',
        rings: [ring(MOROCCO_SEA_LIXUS, ALGERIA_SEA, [[8.6, 37.3], [9.8, 37.6]], UTICA_ALLY.slice(0, 1), UTICA_ALLY.slice(3), CAPE_BON.slice(1, 6), SAHEL_INLAND, [[11.5, 35.4], [11.6, 34.6], [10.4, 34.05]], EMPORIA_INLAND, CYRENE_SOUTH, LIBYA_EAST_SOUTH, FEZZAN_SOUTH, rev(LIBYA_WEST), GAETULI_SOUTH)],
      },
      {
        from: -500,
        to: -410,
        note: 'The Garamantes of the Fezzan are becoming a kingdom of their own',
        rings: [ring(MOROCCO_SEA_LIXUS, ALGERIA_SEA, [[8.6, 37.3], [9.8, 37.6]], UTICA_ALLY.slice(0, 1), UTICA_ALLY.slice(3), CAPE_BON.slice(1, 6), SAHEL_INLAND, [[11.5, 35.4], [11.6, 34.6], [10.4, 34.05]], EMPORIA_INLAND, CYRENE_SOUTH, LIBYA_EAST_SOUTH, rev(GARAMANTES_NORTH), rev(LIBYA_WEST), GAETULI_SOUTH)],
      },
      {
        from: -409,
        to: -301,
        note: 'Carthage now rules the north of Tunisia; the rest is still Libyan country',
        rings: [ring(MOROCCO_SEA_LIXUS, ALGERIA_SEA, CARTHAGE_WEST, CARTHAGE_SOUTH, EMPORIA_INLAND, CYRENE_SOUTH, LIBYA_EAST_SOUTH, rev(GARAMANTES_NORTH), rev(LIBYA_WEST), GAETULI_SOUTH)],
      },
      {
        from: -300,
        to: 600,
        note: 'With kingdoms in the Maghreb, the name now covers the Syrtic hinterland and the Libyan desert',
        rings: [ring(EMPORIA_INLAND.slice(1), CYRENE_SOUTH, LIBYA_EAST_SOUTH, rev(GARAMANTES_NORTH), rev(LIBYA_WEST), rev(GAETULI_EAST))],
      },
    ],
  },
  {
    id: 'garamantes',
    name: 'the Garamantes',
    family: 'african',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -430,
    summary:
      'The Garamantes built a kingdom in the Fezzan, around their capital Garama, by digging long underground channels called foggaras to bring water to their fields. Herodotus heard that they hunted cave-dwelling Ethiopians from four-horse chariots. Rome fought them, then traded with them, and Roman amphorae and glass turn up in their graves; as the groundwater ran down in late antiquity, their towns shrank.',
    sources: ['Herodotus 4.183', 'Pliny, Natural History 5.35-38', 'Tacitus, Histories 4.50', 'David J. Mattingly (ed.), The Archaeology of Fazzan (2003-2013)'],
    phases: [
      // before about 500 the hillfort villages of the Wadi al-Ajal are drawn with the Libyans
      {
        from: -500,
        to: 399,
        note: 'The hillfort villages of the Wadi al-Ajal grow into a kingdom of oasis towns and foggaras, with Garama at its heart',
        rings: [ring(GARAMANTES_NORTH, GARAMANTES_SOUTH)],
      },
      {
        from: 400,
        to: 600,
        note: 'The water table falls and the settlements shrink',
        rings: [[[12.0, 26.2], [12.2, 27.0], [13.2, 27.4], [14.6, 27.3], [15.0, 26.4], [14.2, 25.7], [12.8, 25.8]]],
      },
    ],
  },
  {
    id: 'mauri',
    name: 'the Mauri',
    family: 'african',
    kind: 'peoples',
    rank: 3,
    knownFrom: -218,
    summary:
      'Rome took the Moorish kingdom in 40 CE but never the mountains. Atlas peoples such as the Baquates made formal peace with the governors of Tingitana again and again, and the altars recording those treaties were found at Volubilis. Around 285 Rome pulled back to the north of the province, and Volubilis carried on without it, still carving inscriptions in Latin centuries later.',
    sources: ['The Baquates inscriptions at Volubilis', 'Ptolemy, Geography 4.1', 'Brent D. Shaw, Rulers, Nomads and Christians in Roman North Africa (1995)'],
    phases: [
      {
        from: 41,
        to: 284,
        note: 'Outside the new province: the Rif, the Middle and High Atlas, and the Atlantic plains to the south',
        rings: [ring(MOROCCO_SEA.slice(2, 5), TINGITANA, ALBORAN_EAST, MOULOUYA, HIGH_ATLAS)],
      },
      {
        from: 285,
        to: 600,
        note: 'Rome draws back to the Tangier peninsula, and Volubilis goes its own way',
        rings: [ring(MOROCCO_SEA.slice(2, 6), TINGITANA_LATE, ALBORAN_EAST, MOULOUYA, HIGH_ATLAS)],
      },
    ],
  },
  {
    id: 'mauro-roman-kingdom',
    name: 'the Mauro-Roman kingdom',
    family: 'african',
    kind: 'kingdom',
    rank: 3,
    knownFrom: 430,
    summary:
      'When the Vandals crossed into Africa in 429, Roman government in western Mauretania faded away, and Moorish leaders took over the towns and the countryside together. An inscription of 508 at Altava calls Masuna king of the Moorish and Roman peoples, which describes the kingdom rather well. How far it reached, and how early it began, we can only estimate.',
    sources: ['The Masuna inscription at Altava (508)', 'Procopius, Wars 4', 'Yves Modéran, Les Maures et l’Afrique romaine (2003)'],
    phases: [
      {
        from: 430,
        to: 600,
        note: 'Moorish kings rule the towns and tribes of the old province around Altava and Pomaria',
        rings: [ring(MOULOUYA.slice(0, 1), ALGERIA_SEA.slice(0, 2), CHELIF.slice(1, 3), [[0.5, 34.9], [-0.4, 34.65], [-1.8, 34.4]], rev(MOULOUYA.slice(0, 4)))],
      },
    ],
  },
  {
    id: 'sahel-peoples',
    name: 'the peoples of the Sahel',
    family: 'african',
    kind: 'peoples',
    rank: 3,
    summary:
      'South of the Sahara, from the Atlantic to Lake Chad and beyond, lived farmers and herders whose names nobody wrote down. They grew pearl millet and sorghum, kept cattle, and by the middle of the first millennium BCE many of them were working iron. A few of their places we can point to: the stone-walled villages of Dhar Tichitt in Mauritania, the ditched settlements near Lake Chad, and the stone circles of Senegambia.',
    sources: ['Graham Connah, African Civilizations (3rd ed., 2016)', 'Augustin Holl, "Background to the Ghana Empire" (Journal of Anthropological Archaeology, 1985)'],
    phases: [
      {
        from: -1000,
        to: -251,
        note: 'Farmers and herders across the Sahel',
        rings: [ring(SAHEL_NORTH_WEST, SAHEL_NORTH_EAST, SAHEL_SOUTH)],
      },
      {
        from: -250,
        to: 600,
        note: 'Towns begin to grow on the Middle Niger',
        // a thin slit down to the delta's northern tip, so the lakes north of it stay in the Sahel
        rings: [ring(SAHEL_NORTH_WEST, [[-3.65, 17.27], [-3.65, 16.76]], rev(MIDDLE_NIGER).slice(0, -1), [[-3.55, 16.78], [-3.55, 17.26]], SAHEL_NORTH_EAST, SAHEL_SOUTH)],
      },
    ],
  },
  {
    id: 'middle-niger',
    name: 'the peoples of the Middle Niger',
    family: 'african',
    kind: 'peoples',
    rank: 3,
    summary:
      'In the inland delta of the Niger, where the river spreads into a huge seasonal floodplain, people settled at Djenne-Djeno around 250 BCE, and over the next centuries it grew into one of the oldest towns south of the Sahara. It was a cluster of mounds with no palace or temple that anyone has found. Its people grew African rice, fished, smelted iron and traded up and down the river.',
    sources: ['Susan Keech McIntosh (ed.), Excavations at Jenné-jeno, Hambarketolo, and Kaniana (1995)', 'Roderick J. McIntosh, The Peoples of the Middle Niger (1998)'],
    phases: [
      {
        from: -250,
        to: 600,
        note: 'Djenne-Djeno is founded about 250 BCE and grows into a town',
        rings: [MIDDLE_NIGER],
      },
    ],
  },
  {
    id: 'nok',
    name: 'the Nok culture',
    family: 'african',
    kind: 'peoples',
    rank: 3,
    summary:
      'Nok is the name archaeologists give to the farmers of central Nigeria who made the earliest large terracotta sculptures we know of south of the Sahara: heads with pierced, triangular eyes and carefully dressed hair. They were also among the first people in West Africa to smelt iron. No ancient writer knew of them, and everything we know comes from their sites, too many of them dug up by looters.',
    sources: ['Bernard Fagg, Nok Terracottas (1977)', 'Peter Breunig and Nicole Rupp, "An Outline of Recent Studies on the Nigerian Nok Culture" (Journal of African Archaeology, 2016)'],
    phases: [
      {
        from: -1000,
        to: -1,
        note: 'Farming villages around the Jos Plateau; the terracottas date from about 900 BCE',
        rings: [NOK],
      },
    ],
  },
  {
    id: 'bantu-speaking-peoples',
    name: 'the Bantu-speaking peoples',
    family: 'african',
    kind: 'peoples',
    rank: 2,
    summary:
      'Over some three thousand years, speakers of Bantu languages spread from the borderlands of Nigeria and Cameroon across most of central, eastern and southern Africa, bringing farming and, in time, iron. We reconstruct it mostly from the family tree of their languages and from pottery styles, so the lines here are honest guesses, and it happened slowly, village by village, over many generations. Today more than three hundred million people speak a Bantu language.',
    sources: ['Jan Vansina, "New Linguistic Evidence and the Bantu Expansion" (Journal of African History, 1995)', 'Koen Bostoen, "The Bantu Expansion" (Oxford Research Encyclopedia of African History, 2018)', 'David W. Phillipson, African Archaeology (3rd ed., 2005)'],
    phases: [
      {
        from: -1000,
        to: -501,
        note: 'Farmers in the forests of Cameroon, Gabon and Congo',
        rings: [ring(BANTU_HOME, [[17.0, 3.5], [17.2, 0.0], [16.2, -2.5], [14.5, -4.0], [12.0, -4.6]], GULF_OF_GUINEA_SEA)],
      },
      {
        from: -500,
        to: 99,
        note: 'Iron-working villages by the Great Lakes, and farmers on the lower Congo',
        rings: [ring(BANTU_HOME, BANTU_NORTH, [[35.3, -1.2], [34.8, -3.2], [33.5, -4.2], [31.5, -4.8], [28.0, -5.5], [25.0, -6.0], [21.0, -6.0], [17.5, -6.2], [14.0, -6.2], [11.8, -6.4]], GULF_OF_GUINEA_SEA)],
      },
      {
        from: 100,
        to: 299,
        note: 'In the 2nd and 3rd centuries farming villages spread through East Africa and across the savannas to the Zambezi',
        rings: [ring(BANTU_HOME, BANTU_NORTH, BANTU_EAST_COAST, rev(ZAMBEZI_LINE), [[12.5, -9.0], [11.8, -6.4]], GULF_OF_GUINEA_SEA)],
      },
      {
        from: 300,
        to: 600,
        note: 'South across the Limpopo, as far as the Natal coast',
        rings: [ring(BANTU_HOME, BANTU_NORTH, BANTU_EAST_COAST, [[33.0, -28.0], [31.8, -30.5]], rev(LIMPOPO_LINE), [[12.5, -9.0], [11.8, -6.4]], GULF_OF_GUINEA_SEA)],
      },
    ],
  },
  {
    id: 'khoisan',
    name: 'the Khoisan peoples',
    family: 'african',
    kind: 'peoples',
    rank: 3,
    summary:
      "Southern Africa belonged to hunter-gatherers, the ancestors of today's San, whose rock paintings in the Drakensberg and the Cederberg are some of the most beautiful anywhere. About two thousand years ago some groups began herding sheep, and later cattle; their descendants are the Khoekhoe whom Europeans met at the Cape. From the 3rd and 4th centuries CE, Bantu-speaking farmers settled the wetter east, and the two lived side by side, trading and intermarrying, for centuries.",
    sources: ['Peter Mitchell, The Archaeology of Southern Africa (2002)', 'Alan Barnard, Hunters and Herders of Southern Africa (1992)'],
    phases: [
      {
        from: -1000,
        to: 299,
        note: 'Hunter-gatherers across southern Africa; herding begins around the turn of the era',
        rings: [ring(ZAMBEZI_LINE, SOUTHERN_SEA)],
      },
      {
        from: 300,
        to: 600,
        note: 'Farmers settle the east; herders and hunters keep the west, the Karoo and the Cape',
        rings: [ring(LIMPOPO_LINE, [[29.8, -32.8]], SOUTHERN_SEA.slice(3))],
      },
    ],
  },
];

// Faras (Pachoras), Qasr Ibrim (Primis), Ballana and the other Lower Nubian sites lie north of 20°N,
// inside the Roman place box, so they belong to roman-east
export const places: WorldPlace[] = [
  {
    id: 'napata',
    at: [31.83, 18.54],
    names: [{ name: 'Napata' }],
    rank: 1,
    kind: 'city',
    modern: 'Karima, Sudan',
    note: 'The royal city of the Napatan kings, under the flat-topped mountain of Jebel Barkal, which Egyptians and Kushites alike believed was a home of the god Amun.',
    knownFrom: -1000,
  },
  {
    id: 'el-kurru',
    at: [31.77, 18.41],
    names: [{ name: 'el-Kurru' }],
    spans: [[-850, null]],
    rank: 3,
    kind: 'site',
    modern: 'el-Kurru, Sudan',
    note: 'The cemetery of the first Kushite kings, Piye and Shabaka among them, with their horses buried in rows nearby.',
  },
  {
    id: 'nuri',
    at: [31.92, 18.56],
    names: [{ name: 'Nuri' }],
    spans: [[-664, null]],
    rank: 3,
    kind: 'site',
    modern: 'Nuri, Sudan',
    note: 'Taharqa built the largest pyramid in Nubia here, and the kings of Napata were buried around it for the next three and a half centuries.',
  },
  {
    id: 'gematon',
    at: [30.5, 19.12],
    names: [{ name: 'Gematon' }],
    rank: 2,
    kind: 'sanctuary',
    modern: 'Kawa, Sudan',
    note: 'Taharqa rebuilt the temple of Amun here and set up stelae describing the great Nile flood of his sixth year.',
    knownFrom: -1000,
  },
  {
    id: 'pnubs',
    at: [30.41, 19.61],
    names: [{ name: 'Pnubs' }],
    rank: 3,
    kind: 'sanctuary',
    modern: 'Doukki Gel, by Kerma, Sudan',
    note: "In 2003 Charles Bonnet's team found a pit here full of broken statues of Kushite kings, most likely smashed when an Egyptian army came through in 593 BCE.",
    knownFrom: -1000,
  },
  {
    id: 'meroe',
    at: [33.73, 16.94],
    names: [{ name: 'Meroë' }],
    spans: [[-800, 350]],
    rank: 1,
    kind: 'city',
    modern: 'Bagrawiya, Sudan',
    note: 'Herodotus heard of it as the mother city of the Ethiopians. Kings were buried in its pyramids from about 270 BCE, and the slag heaps round the town show how much iron was made here.',
    knownFrom: -430,
  },
  {
    id: 'musawwarat-es-sufra',
    at: [33.33, 16.42],
    names: [{ name: 'Musawwarat es-Sufra' }],
    spans: [[-300, 350]],
    rank: 3,
    kind: 'sanctuary',
    modern: 'Musawwarat es-Sufra, Sudan',
    note: 'A great walled complex out in the Butana, beside a lion temple that King Arnekhamani built in the 3rd century BCE. What the enclosures were for is still argued over.',
  },
  {
    id: 'naqa',
    at: [33.28, 16.27],
    names: [{ name: 'Naqa' }],
    spans: [[-300, 350]],
    rank: 3,
    kind: 'city',
    modern: 'Naqa, Sudan',
    note: 'Its Lion Temple shows King Natakamani and Queen Amanitore, early in the 1st century CE, beside a three-headed, four-armed lion god, Apedemek.',
  },
  {
    id: 'dongola',
    at: [30.74, 18.22],
    names: [{ name: 'Dongola' }],
    spans: [[500, null]],
    rank: 2,
    kind: 'city',
    modern: 'Old Dongola, Sudan',
    note: 'The capital of Makuria, a walled town on a bluff above the east bank, first built as a fortress early in the 6th century.',
  },
  {
    id: 'djenne-djeno',
    at: [-4.54, 13.89],
    names: [{ name: 'Djenne-Djeno' }],
    spans: [[-250, null]],
    rank: 2,
    kind: 'city',
    modern: 'Djenné, Mali',
    note: 'One of the oldest towns in sub-Saharan Africa. It was founded about 250 BCE on the Niger floodplain and slowly grew into a busy cluster of mounds.',
  },
  {
    id: 'nok',
    at: [8.0, 9.5],
    names: [{ name: 'Nok' }],
    spans: [[-900, -1]],
    rank: 3,
    kind: 'site',
    modern: 'Nok, Kaduna State, Nigeria',
    note: 'Tin miners found the first of the terracottas near this village in 1928, and the whole culture is named after it.',
  },
];

export const checks: WorldCheck[] = [
  { year: -730, at: [32.65, 25.7], expect: 'kush', why: 'Thebes under Piye, around the time of his march north' },
  { year: -700, at: [31.25, 29.85], expect: 'kush', why: 'Memphis under the Kushite pharaohs, before Assyria came' },
  { year: -750, at: [31.99, 22.65], expect: 'kush', why: 'Qasr Ibrim in Lower Nubia under Kashta, whose stela was found on Elephantine' },
  { year: -650, at: [31.83, 18.54], expect: 'kush', why: 'Napata, after the kings lost Egypt' },
  { year: 100, at: [33.73, 16.94], expect: 'kush', why: 'Meroë at the height of the Meroitic kingdom' },
  { year: 500, at: [33.73, 16.94], expect: 'noba', why: 'Meroë in Noba hands after the kingdom fell' },
  { year: 400, at: [32.87, 23.55], expect: 'blemmyes', why: 'Talmis, the Blemmyes’ town on the Nile' },
  { year: 500, at: [32.87, 23.55], expect: 'nobatia', why: 'Talmis after Silko drove the Blemmyes out' },
  { year: 573, at: [30.74, 18.22], expect: 'makuria', why: 'Dongola, the year the Makurian embassy reached Constantinople' },
  { year: -616, at: [10.06, 37.06], expect: 'phoenician-colonies', why: 'Utica, an independent Phoenician town before Carthage led the west' },
  { year: -631, at: [10.64, 35.83], expect: 'libyans', why: 'Sousse the year before the Phoenician town is drawn, a start date that is a guess' },
  { year: -630, at: [10.64, 35.83], expect: 'phoenician-colonies', why: 'Sousse in the first year the Phoenician town is drawn' },
  { year: -616, at: [10.64, 35.83], expect: 'phoenician-colonies', why: 'Hadrumetum, a Phoenician town before Carthage led the west' },
  { year: -260, at: [9.51, 42.11], expect: 'carthage', why: 'Aleria, Punic until Scipio took it in 259: europe-west.ts pins the year after to corsi' },
  { year: -700, at: [-5.41, 35.89], expect: 'libyans', why: 'Jebel Musa on the African side of the Strait, in Libyan country' },
  { year: -780, at: [-6.12, 35.2], expect: 'phoenician-colonies', why: 'Lixus, a Phoenician trading town on the Atlantic coast in the 8th century' },
  { year: -112, at: [14.29, 32.64], expect: 'numidia', why: 'Leptis in Numidia, the year before the Jugurthine War brought Rome in' },
  { year: -110, at: [14.29, 32.64], expect: 'leptis', why: 'Leptis allied to Rome since the start of the war in 111, two years before its garrison came' },
  { year: -104, at: [14.29, 32.64], expect: 'leptis', why: 'Leptis as a free city allied to Rome, after Metellus sent it a garrison in 108' },
  { year: -104, at: [15.05, 32.3], expect: 'numidia', why: 'the coast east of Leptis, still Numidian under Gauda' },
  { year: -451, at: [10.06, 37.06], expect: 'carthage', why: 'Utica as Carthage’s partner, as in the treaty Polybius gives (3.24)' },
  { year: -451, at: [10.64, 35.83], expect: 'carthage', why: 'Hadrumetum, a Phoenician town in Carthage’s orbit' },
  { year: -400, at: [9.11, 39.22], expect: 'carthage', why: 'Karalis in Carthaginian Sardinia' },
  { year: -300, at: [12.44, 37.8], expect: 'carthage', why: 'Lilybaeum, founded after Motya fell in 397, in Carthage’s western Sicily' },
  { year: -220, at: [-0.98, 37.6], expect: 'carthage', why: 'Carthago Nova, Hasdrubal’s capital in Spain' },
  { year: -150, at: [10.32, 36.85], expect: 'carthage', why: 'the city in its last years, hemmed in by Masinissa' },
  { year: -150, at: [13.18, 32.89], expect: 'numidia', why: 'Oea in the Emporia, taken by Masinissa around 162' },
  { year: -210, at: [-1.46, 35.26], expect: 'masaesyli', why: 'Siga, the royal city of Syphax' },
  { year: -120, at: [6.61, 36.37], expect: 'numidia', why: 'Cirta, the royal city, under Micipsa' },
  { year: -100, at: [-5.55, 34.07], expect: 'mauretania', why: 'Volubilis in the kingdom of Bocchus I' },
  { year: 10, at: [2.19, 36.61], expect: 'mauretania', why: 'Caesarea, the old Iol, capital of Juba II' },
  { year: 300, at: [-5.55, 34.07], expect: 'mauri', why: 'Volubilis after Rome pulled back to the north of the province' },
  { year: 510, at: [-1.03, 34.9], expect: 'mauro-roman-kingdom', why: 'Altava, where Masuna’s inscription of 508 was set up' },
  { year: -700, at: [12.85, 26.55], expect: 'libyans', why: 'the Wadi al-Ajal in the Early Garamantian period, hillfort villages rather than a state' },
  { year: 200, at: [13.0, 26.5], expect: 'garamantes', why: 'Garama at the height of the Garamantian kingdom' },
  { year: 100, at: [4.0, 33.0], expect: 'gaetuli', why: 'the pre-desert south of the Saharan Atlas' },
  { year: -500, at: [8.0, 9.5], expect: 'nok', why: 'Nok itself, at the height of the culture' },
  { year: 300, at: [-4.54, 13.89], expect: 'middle-niger', why: 'Djenne-Djeno, growing into a town' },
  { year: -200, at: [30.06, -1.95], expect: 'bantu-speaking-peoples', why: 'the Great Lakes, where iron-working Urewe villages appear by about 500 BCE' },
  { year: 450, at: [31.05, -17.83], expect: 'bantu-speaking-peoples', why: 'the Zimbabwe plateau, farmed by the 4th century CE' },
  { year: 300, at: [18.42, -33.92], expect: 'khoisan', why: 'the Cape, home of herders and hunter-gatherers' },
];
