// americas-oceania. rules in docs/content/WORLD.md, voice in docs/content/VOICE.md
//
// none of this was known to the Mediterranean world, so nothing here has a knownFrom.
// the islands of south-east Asia reached Ptolemy only as a name or two (Iabadiou), and
// the horizon's own zones say that much. the outlines are lighter than anywhere else on
// the globe, because most of these peoples are known only from archaeology and their
// edges are our guesses

import type { WorldCheck, WorldPlace, WorldPolity } from '../types';

type Pt = [number, number];

// ---------------------------------------------------------------- Mesoamerica

// the Olmec heartland: the lower Papaloapan to the Chontalpa plain, coast to foothills
const OLMEC: Pt[] = [
  [-95.75, 18.8],
  [-95.85, 19.05],
  [-95.1, 18.95],
  [-94.55, 18.45],
  [-93.9, 18.55],
  [-93.4, 18.6],
  [-93.4, 18.1],
  [-93.55, 17.7],
  [-93.95, 17.4],
  [-94.5, 17.15],
  [-95.0, 17.2],
  [-95.4, 17.4],
  [-95.75, 17.65],
  [-96.1, 18.05],
  [-95.82, 18.35],
  [-95.68, 18.6],
];

// after La Venta: Tres Zapotes, the Tuxtlas and both banks of the lower Papaloapan.
// the east of the old heartland, round La Venta and San Lorenzo, is left out on purpose
const EPI_OLMEC: Pt[] = [
  [-95.95, 19.15],
  [-95.1, 18.95],
  [-94.6, 18.4],
  [-94.7, 18.0],
  [-94.9, 17.7],
  [-95.35, 17.75],
  [-95.8, 17.95],
  [-96.2, 18.2],
  [-96.4, 18.55],
  [-96.2, 18.95],
];

// lowlands and highlands together. the west edge keeps out the Zoque of the Grijalva
// valley and the Mixe-Zoque Soconusco; the south-east edge stops short of Lenca country
const MAYA: Pt[] = [
  [-92.4, 18.75],
  [-91.8, 18.95],
  [-91.05, 19.35],
  [-90.8, 20.0],
  [-90.75, 21.0],
  [-90.1, 21.6],
  [-88.6, 21.75],
  [-87.0, 21.8],
  [-86.55, 21.3],
  [-86.6, 20.4],
  [-87.1, 19.5],
  [-87.4, 18.2],
  [-87.6, 17.0],
  [-88.0, 16.15],
  [-88.2, 15.75],
  [-88.5, 15.1],
  [-88.75, 14.6],
  [-88.9, 13.9],
  [-89.0, 13.2],
  [-91.0, 13.6],
  [-92.15, 14.2],
  [-92.0, 14.65],
  [-91.95, 15.2],
  [-92.3, 15.9],
  [-92.6, 16.4],
  [-92.75, 16.95],
  [-92.55, 17.3],
  [-92.35, 17.75],
  [-92.45, 18.3],
];

// the Basin of Mexico. the line across Lake Texcoco is shared, so Cuicuilco and the
// young Teotihuacan meet without overlapping
const BASIN_SPLIT: Pt[] = [
  [-99.15, 19.5],
  [-98.85, 19.45],
];
const TEO_EARLY: Pt[] = [...BASIN_SPLIT, [-98.6, 19.55], [-98.45, 19.75], [-98.6, 20.0], [-99.0, 20.05], [-99.25, 19.85]];
const CUICUILCO: Pt[] = [...BASIN_SPLIT, [-98.7, 19.3], [-98.75, 19.05], [-99.1, 19.05], [-99.35, 19.2], [-99.35, 19.45]];
// the whole Basin, with the obsidian of the Sierra de las Navajas to the north
const TEO_CORE: Pt[] = [
  [-99.45, 19.25],
  [-99.35, 19.05],
  [-98.95, 19.0],
  [-98.65, 19.1],
  [-98.55, 19.4],
  [-98.35, 19.65],
  [-98.45, 19.95],
  [-98.65, 20.25],
  [-99.05, 20.2],
  [-99.35, 20.05],
  [-99.5, 19.7],
];
// Morelos, the Toluca valley and southern Hidalgo. Cholula stays outside, because
// it seems to have kept its independence
const TEO_SPHERE: Pt[] = [
  [-99.95, 19.45],
  [-99.85, 18.95],
  [-99.4, 18.45],
  [-98.75, 18.5],
  [-98.55, 18.95],
  [-98.35, 19.3],
  [-98.2, 19.85],
  [-98.5, 20.4],
  [-99.2, 20.4],
  [-99.65, 20.1],
];

// the Valley of Oaxaca, its three arms meeting under Monte Albán
const ZAP_VALLEY: Pt[] = [
  [-96.95, 17.35],
  [-96.65, 17.3],
  [-96.45, 17.05],
  [-96.25, 16.95],
  [-96.3, 16.8],
  [-96.55, 16.75],
  [-96.65, 16.65],
  [-96.85, 16.65],
  [-96.95, 16.85],
  [-97.0, 17.1],
];
// the valley and the southern valleys (Ejutla, Miahuatlán, Sola), which Monte Albán kept
const ZAP_SOUTH: Pt[] = [
  [-96.65, 17.3],
  [-96.45, 17.05],
  [-96.2, 16.9],
  [-96.15, 16.6],
  [-96.35, 16.2],
  [-96.75, 16.15],
  [-97.1, 16.35],
  [-97.15, 16.8],
  [-97.05, 17.2],
];
// up the Río Grande to the Cuicatlán Cañada, held in Monte Albán II
const ZAP_CANADA: Pt[] = [
  [-97.0, 17.6],
  [-97.05, 17.95],
  [-96.8, 17.95],
  [-96.75, 17.6],
];

// ---------------------------------------------------------------- North America

// the middle Ohio valley: Indiana to the upper Ohio, the Scioto, the Kanawha, the Bluegrass
const ADENA: Pt[] = [
  [-85.9, 38.0],
  [-86.0, 39.0],
  [-85.6, 39.9],
  [-84.6, 40.3],
  [-83.3, 40.3],
  [-82.0, 40.4],
  [-80.6, 40.7],
  [-79.8, 40.4],
  [-79.8, 39.5],
  [-80.6, 38.8],
  [-81.3, 38.0],
  [-82.3, 37.6],
  [-83.6, 37.5],
  [-84.9, 37.6],
];

// two heartlands, not one: the Scioto and Miami valleys of southern Ohio, and the
// Illinois valley where it meets the Mississippi. the exchange network ran far wider
const HOPEWELL_OHIO: Pt[] = [
  [-84.95, 38.9],
  [-84.95, 39.9],
  [-84.3, 40.4],
  [-83.0, 40.5],
  [-82.0, 40.4],
  [-81.4, 40.0],
  [-81.5, 39.3],
  [-82.2, 38.6],
  [-83.2, 38.55],
  [-84.2, 38.7],
];
const HOPEWELL_ILLINOIS: Pt[] = [
  [-91.3, 38.85],
  [-91.5, 39.7],
  [-91.3, 40.6],
  [-90.5, 41.3],
  [-89.4, 41.35],
  [-88.9, 40.8],
  [-89.4, 40.0],
  [-89.9, 39.2],
  [-90.2, 38.7],
  [-90.7, 38.6],
];

// the Four Corners: the San Juan basin, Mesa Verde, Black Mesa and the canyons of
// south-east Utah, between the Colorado, the San Juan Mountains and the Little Colorado
const PUEBLO: Pt[] = [
  [-111.9, 36.0],
  [-111.6, 36.9],
  [-110.6, 37.7],
  [-109.9, 38.3],
  [-108.9, 38.3],
  [-108.2, 37.8],
  [-107.4, 37.4],
  [-106.7, 36.9],
  [-106.9, 36.2],
  [-107.4, 35.5],
  [-108.4, 35.1],
  [-109.6, 34.9],
  [-110.8, 35.1],
  [-111.5, 35.4],
];

// the Phoenix basin on the Gila and Salt, and the Tucson basin on the Santa Cruz,
// below the Mogollon Rim
const HOHOKAM: Pt[] = [
  [-113.0, 33.2],
  [-112.4, 33.85],
  [-111.6, 33.85],
  [-110.9, 33.3],
  [-110.55, 32.6],
  [-110.6, 31.8],
  [-111.15, 31.45],
  [-111.8, 31.95],
  [-112.6, 32.6],
];

// the eastern Arctic: Baffin Island, Foxe Basin, the shores of Hudson Strait and northern
// Labrador. West Greenland has its own ring below
const DORSET_NORTH: Pt[] = [
  [-89.8, 73.5],
  [-90.0, 74.25],
  [-80.0, 74.25],
  [-72.0, 74.1],
  [-66.0, 71.5],
  [-62.5, 68.5],
  [-60.3, 66.5],
  [-62.0, 63.0],
  [-63.6, 60.6],
  [-61.6, 59.0],
];
// inland behind the Labrador coast and round the Ungava peninsula, then out into Hudson Bay
// round the Belcher Islands (Dorset camps there too), up Roes Welcome Sound, across the Rae
// Isthmus, and north through Committee Bay, the Gulf of Boothia and Prince Regent Inlet, so
// Boothia and Somerset Island stay outside
const DORSET_WEST: Pt[] = [
  [-62.0, 56.3],
  [-63.5, 57.6],
  [-64.5, 58.8],
  [-66.0, 58.4],
  [-68.0, 57.9],
  [-70.0, 58.6],
  [-73.0, 60.0],
  [-76.0, 59.5],
  [-76.6, 57.8],
  [-77.2, 56.6],
  [-78.3, 55.4],
  [-80.4, 55.4],
  [-80.8, 60.0],
  [-82.0, 62.0],
  [-85.0, 61.9],
  [-87.3, 63.4],
  [-87.1, 64.2],
  [-86.7, 64.95],
  [-86.6, 65.45],
  [-85.8, 65.98],
  [-85.72, 66.22],
  [-86.0, 66.45],
  [-87.3, 67.35],
  [-87.6, 67.9],
  [-87.2, 68.5],
  [-87.8, 69.2],
  [-88.8, 69.9],
  [-89.6, 70.5],
  [-90.2, 71.1],
  [-90.5, 71.6],
  [-90.5, 72.3],
  [-90.4, 72.9],
];
// southern Labrador and Newfoundland, reached by Middle Dorset times
const DORSET_SOUTH: Pt[] = [
  [-59.8, 57.0],
  [-57.5, 55.0],
  [-55.2, 53.3],
  [-54.6, 51.8],
  [-52.3, 49.8],
  [-52.2, 46.4],
  [-56.0, 46.4],
  [-59.7, 47.3],
  [-59.8, 48.4],
  [-59.8, 49.6],
  [-58.4, 51.0],
  [-57.6, 51.6],
  [-58.5, 52.6],
  [-60.0, 53.7],
  [-61.2, 55.2],
];
// West Greenland from the Nuuk fjords to Disko Bay and Nuussuaq, where Early Dorset sites
// are thickest (about 700 BCE to 200 CE). the inland edge keeps off the ice sheet
const DORSET_GREENLAND: Pt[] = [
  [-52.5, 63.6],
  [-50.2, 63.6],
  [-49.9, 64.4],
  [-50.1, 65.2],
  [-50.3, 66.1],
  [-50.2, 67.1],
  [-50.3, 68.3],
  [-50.1, 69.2],
  [-50.4, 70.0],
  [-51.0, 70.9],
  [-55.2, 70.9],
  [-54.95, 70.0],
  [-54.2, 69.4],
  [-53.5, 68.9],
  [-53.55, 68.5],
  [-53.7, 68.0],
  [-53.9, 67.5],
  [-54.05, 67.0],
  [-53.9, 66.5],
  [-53.6, 66.0],
  [-53.0, 65.5],
  [-52.6, 65.0],
  [-52.6, 64.0],
];

// the islands, each group its own ring. Trinidad's ring threads between Paria and the
// Orinoco delta so it takes no Venezuelan coast
const TRINIDAD: Pt[] = [
  [-61.82, 10.85],
  [-61.86, 10.6],
  [-61.8, 10.3],
  [-61.97, 10.12],
  [-61.9, 10.0],
  [-61.0, 9.95],
  [-60.55, 10.4],
  [-60.35, 11.3],
  [-60.6, 11.45],
  [-61.2, 11.1],
  [-61.5, 10.95],
];
const LESSER_ANTILLES: Pt[] = [
  [-62.0, 11.85],
  [-61.3, 11.9],
  [-59.3, 12.9],
  [-59.3, 13.5],
  [-60.6, 14.3],
  [-60.6, 15.0],
  [-60.85, 16.3],
  [-61.45, 17.85],
  [-62.3, 18.35],
  [-63.4, 18.35],
  [-63.4, 17.85],
  [-62.6, 16.9],
  [-61.95, 15.6],
  [-61.55, 14.0],
  [-61.95, 12.9],
];
// the northern half of the chain, Guadeloupe and its islands up to Anguilla, where the
// oldest Saladoid villages are. Dominica and the Windward Islands come later
const LEEWARDS: Pt[] = [
  [-60.75, 15.75],
  [-60.85, 16.3],
  [-61.45, 17.85],
  [-62.3, 18.35],
  [-63.4, 18.35],
  [-63.4, 17.85],
  [-62.6, 16.9],
  [-62.05, 15.75],
];
const PUERTO_RICO: Pt[] = [
  [-67.45, 18.7],
  [-64.2, 18.75],
  [-64.2, 17.55],
  [-65.6, 17.7],
  [-67.45, 17.75],
];

// ---------------------------------------------------------------- the Andes

// Moche: the irrigated valleys from Lambayeque to the Moche river, then south to Nepeña.
// the inland edge runs along the foothills, below the Recuay country
const MOCHE_NORTH: Pt[] = [
  [-80.35, -6.62],
  [-79.7, -6.05],
  [-79.3, -6.5],
  [-79.1, -7.0],
  [-78.8, -7.5],
  [-78.75, -7.9],
];
const MOCHE_SOUTH: Pt[] = [
  [-78.65, -8.3],
  [-78.45, -8.65],
  [-78.3, -8.95],
  [-78.2, -9.2],
  [-78.3, -9.4],
  [-78.6, -9.5],
];

// the Callejón de Huaylas and the Conchucos, from the Cordillera Negra to the Marañón
const RECUAY: Pt[] = [
  [-78.15, -8.25],
  [-77.65, -8.1],
  [-77.2, -8.35],
  [-76.85, -8.9],
  [-76.85, -9.5],
  [-77.05, -10.05],
  [-77.35, -10.25],
  [-77.7, -10.15],
  [-77.95, -9.6],
  [-78.05, -9.1],
  [-78.15, -8.7],
];

// Cupisnique: the coast from the Jequetepeque to the Virú, with the Cajamarca basin and
// Kuntur Wasi up the Jequetepeque. Casma is left out on purpose: Sechín Alto and Moxeke
// belong to their own tradition, and Moxeke had mostly faded before 1000 BCE
const CUPISNIQUE: Pt[] = [
  [-79.75, -7.05],
  [-79.35, -7.0],
  [-78.95, -6.95],
  [-78.6, -6.9],
  [-78.3, -7.0],
  [-78.25, -7.3],
  [-78.45, -7.6],
  [-78.55, -7.95],
  [-78.5, -8.3],
  [-78.65, -8.47],
  [-78.98, -8.55],
  [-79.25, -8.25],
  [-79.6, -7.7],
];

// the temple's own country either side of the Cordillera Blanca
const CHAVIN_CORE: Pt[] = [
  [-77.95, -9.0],
  [-77.6, -8.75],
  [-77.2, -8.85],
  [-76.95, -9.3],
  [-77.0, -9.9],
  [-77.35, -10.15],
  [-77.7, -10.0],
  [-77.95, -9.5],
];
// where the cult took hold: Pacopampa and Kuntur Wasi in the north, Kotosh in the east,
// the Santa, Nepeña and Casma valleys on the coast
const CHAVIN_WIDE: Pt[] = [
  [-79.3, -6.3],
  [-78.7, -6.1],
  [-78.2, -6.9],
  [-77.8, -7.6],
  [-77.2, -8.3],
  [-76.6, -9.0],
  [-76.05, -9.6],
  [-76.0, -10.2],
  [-76.6, -10.5],
  [-77.35, -10.35],
  [-77.95, -10.05],
  [-78.45, -9.6],
  [-78.75, -9.15],
  [-78.55, -8.6],
  [-78.4, -8.2],
  [-78.75, -7.6],
  [-79.0, -7.1],
  [-79.3, -6.7],
];

// the south coast: Cañete to the Río Grande de Nazca, coast to the foothills
const PARACAS: Pt[] = [
  [-76.75, -12.9],
  [-76.15, -12.85],
  [-75.75, -13.25],
  [-75.55, -13.65],
  [-75.4, -14.0],
  [-74.95, -14.3],
  [-74.75, -14.75],
  [-74.85, -15.1],
  [-75.25, -15.5],
  [-75.9, -14.8],
  [-76.6, -14.0],
  [-76.95, -13.4],
];
// Pisco and Ica south to Acarí
const NAZCA: Pt[] = [
  [-76.4, -13.75],
  [-75.95, -13.55],
  [-75.55, -13.75],
  [-75.3, -14.1],
  [-74.85, -14.3],
  [-74.55, -14.7],
  [-74.45, -15.1],
  [-74.3, -15.4],
  [-74.45, -15.85],
  [-75.1, -15.6],
  [-75.8, -14.9],
  [-76.5, -14.1],
];
// Chancay to Lurín
const LIMA: Pt[] = [
  [-77.75, -11.4],
  [-77.15, -11.3],
  [-76.75, -11.6],
  [-76.55, -11.95],
  [-76.55, -12.35],
  [-76.8, -12.65],
  [-77.5, -12.3],
];

// the plains north of Lake Titicaca, round Pukara and the Pucará river
const PUKARA: Pt[] = [
  [-70.95, -14.55],
  [-70.35, -14.35],
  [-69.75, -14.7],
  [-69.45, -15.15],
  [-69.6, -15.6],
  [-70.0, -15.8],
  [-70.4, -15.85],
  [-70.75, -15.55],
  [-71.0, -15.1],
];
// the southern basin: the Tiwanaku and Katari valleys and the lakeshore
const TIWANAKU: Pt[] = [
  [-69.35, -16.05],
  [-68.95, -15.75],
  [-68.55, -15.8],
  [-68.05, -16.2],
  [-67.95, -16.75],
  [-68.35, -17.2],
  [-68.95, -17.15],
  [-69.3, -16.75],
];

// ---------------------------------------------------------------- Australia and the Pacific

// the mainland, kept south of Timor and Roti and of the Torres Strait islands, with the
// line between Muralag and Moa. King and Flinders islands are left out, empty of people
// by these centuries, and so is Kangaroo Island, which probably was too, though when its
// people left is argued over. Barrow Island, cut off and abandoned some 7,000 years ago,
// stays outside the line off the Pilbara coast
const AUSTRALIA: Pt[] = [
  [112.5, -21.5],
  [114.3, -21.5],
  [115.2, -21.25],
  [115.8, -20.95],
  [116.25, -20.6],
  [116.5, -19.6],
  [118.8, -19.0],
  [120.5, -18.4],
  [121.6, -16.2],
  [123.3, -15.0],
  [124.6, -13.4],
  [126.6, -12.6],
  [128.6, -12.3],
  [129.6, -11.2],
  [130.6, -10.75],
  [132.0, -10.85],
  [133.5, -11.0],
  [135.5, -10.9],
  [137.0, -10.85],
  [139.0, -10.7],
  [140.5, -10.55],
  [141.6, -10.45],
  [142.8, -10.45],
  [143.8, -10.6],
  [144.5, -12.6],
  [146.0, -14.5],
  [147.4, -16.2],
  [149.5, -19.0],
  [151.5, -21.2],
  [153.6, -24.2],
  [154.0, -27.5],
  [153.9, -30.0],
  [153.0, -32.5],
  [151.8, -34.6],
  [150.6, -36.4],
  [150.4, -37.7],
  [148.5, -38.4],
  [146.5, -39.35],
  [144.3, -39.3],
  [143.2, -39.1],
  [141.5, -38.7],
  [139.6, -37.5],
  [138.7, -35.95],
  [138.1, -35.72],
  [137.6, -35.45],
  [136.5, -35.35],
  [135.4, -35.3],
  [133.0, -33.0],
  [130.0, -32.1],
  [126.0, -33.2],
  [123.0, -34.3],
  [119.5, -35.0],
  [117.0, -35.5],
  [115.0, -34.9],
  [114.6, -33.6],
  [114.9, -31.8],
  [114.4, -29.8],
  [113.4, -27.8],
  [112.7, -26.0],
  [113.0, -24.0],
  [112.8, -22.7],
];
const TASMANIA: Pt[] = [
  [144.3, -40.3],
  [145.2, -40.35],
  [145.5, -40.55],
  [147.0, -40.6],
  [148.0, -40.65],
  [148.7, -40.8],
  [148.6, -42.2],
  [148.2, -43.3],
  [147.0, -43.9],
  [145.6, -43.8],
  [144.8, -42.6],
  [144.3, -41.4],
];

// New Guinea, the Bismarck Archipelago and the Solomons as far as Makira. it leaves out
// Misool and Maluku to the west, Aru and Kai to the south-west, Mussau (a Lapita island),
// and Rennell and the Polynesian outliers
const NEAR_OCEANIA: Pt[] = [
  [130.2, 0.4],
  [132.5, 0.1],
  [134.5, -0.2],
  [136.5, -0.45],
  [138.5, -1.2],
  [140.7, -2.2],
  [142.5, -2.75],
  [144.0, -3.0],
  [145.0, -1.6],
  [146.0, -1.4],
  [147.6, -1.6],
  [148.8, -2.15],
  [151.0, -2.25],
  [152.2, -2.5],
  [154.0, -3.5],
  [155.0, -4.7],
  [156.2, -5.6],
  [157.5, -6.2],
  [159.0, -7.0],
  [161.0, -8.0],
  [161.9, -8.9],
  [162.8, -10.4],
  [162.6, -11.1],
  [159.5, -10.0],
  [157.5, -9.2],
  [155.0, -10.3],
  [154.8, -11.1],
  [154.2, -11.8],
  [153.0, -11.9],
  [151.0, -11.0],
  [150.0, -10.9],
  [148.0, -10.6],
  [146.0, -9.8],
  [144.6, -9.5],
  [144.4, -10.0],
  [143.4, -10.45],
  [141.4, -10.45],
  [141.2, -9.6],
  [140.3, -9.2],
  [138.2, -8.9],
  [137.2, -8.3],
  [137.3, -6.0],
  [136.0, -5.2],
  [135.0, -5.1],
  [134.5, -4.8],
  [133.4, -4.5],
  [132.1, -3.7],
  [131.4, -2.7],
  [131.3, -1.6],
  [130.2, -1.4],
];

// Remote Oceania, island group by island group. Fiji straddles the antimeridian, so it
// takes two rings that meet exactly on it, through Taveuni
const MUSSAU: Pt[] = [
  [149.3, -1.15],
  [150.15, -1.15],
  [150.15, -1.9],
  [149.3, -1.9],
];
const SANTA_CRUZ: Pt[] = [
  [165.5, -10.2],
  [167.3, -10.2],
  [167.3, -12.0],
  [165.5, -12.0],
];
const VANUATU: Pt[] = [
  [166.3, -13.0],
  [168.0, -13.0],
  [170.3, -19.3],
  [170.1, -20.6],
  [169.4, -20.6],
  [166.2, -15.8],
];
const NEW_CALEDONIA: Pt[] = [
  [163.3, -19.3],
  [164.8, -19.3],
  [166.4, -20.2],
  [168.5, -21.0],
  [168.5, -21.9],
  [167.6, -22.9],
  [166.6, -22.9],
  [163.6, -20.6],
];
const FIJI_WEST: Pt[] = [
  [176.9, -16.0],
  [180, -15.6],
  [180, -19.4],
  [177.6, -19.4],
  [176.9, -18.0],
];
const FIJI_EAST: Pt[] = [
  [-180, -15.6],
  [-178.0, -16.3],
  [-178.1, -19.4],
  [-180, -19.4],
];
const TONGA: Pt[] = [
  [-175.75, -21.7],
  [-174.6, -21.7],
  [-173.6, -18.3],
  [-174.45, -18.3],
];
// Savai'i, Upolu, Tutuila and the Manu'a group
const SAMOA: Pt[] = [
  [-172.95, -13.25],
  [-170.35, -13.85],
  [-169.25, -13.95],
  [-169.25, -14.45],
  [-170.45, -14.55],
  [-172.95, -14.2],
];
const FUTUNA: Pt[] = [
  [-178.35, -14.05],
  [-177.85, -14.05],
  [-177.85, -14.5],
  [-178.35, -14.5],
];
const UVEA: Pt[] = [
  [-176.4, -13.05],
  [-175.95, -13.05],
  [-175.95, -13.5],
  [-176.4, -13.5],
];

const LAPITA_WEST: Pt[][] = [MUSSAU, SANTA_CRUZ, VANUATU, NEW_CALEDONIA, FIJI_WEST, FIJI_EAST];

// Micronesia, island group by island group, drawn loose over the sea. the Marianas run
// from Guam north to Agrihan; the Carolines ring takes Chuuk, Pohnpei and Kosrae and the
// atolls between
const MARIANAS: Pt[] = [
  [144.3, 13.0],
  [145.2, 12.9],
  [146.1, 14.5],
  [146.2, 17.5],
  [146.1, 20.7],
  [145.2, 20.8],
  [144.9, 17.5],
  [144.4, 14.6],
];
const PALAU: Pt[] = [
  [133.9, 6.7],
  [134.6, 6.6],
  [135.0, 7.0],
  [135.0, 7.8],
  [134.8, 8.3],
  [134.3, 8.3],
  [133.9, 7.9],
  [133.8, 7.2],
];
const YAP: Pt[] = [
  [137.7, 9.1],
  [138.2, 9.0],
  [138.5, 9.3],
  [138.5, 9.7],
  [138.3, 10.0],
  [137.9, 10.0],
  [137.6, 9.7],
  [137.6, 9.3],
];
const CAROLINES: Pt[] = [
  [151.2, 7.0],
  [155.0, 6.3],
  [158.0, 6.3],
  [162.6, 4.9],
  [163.4, 5.0],
  [163.3, 5.7],
  [158.5, 7.3],
  [151.4, 7.8],
];
const MARSHALLS: Pt[] = [
  [165.5, 4.8],
  [169.0, 4.8],
  [172.3, 6.2],
  [172.2, 8.0],
  [170.0, 11.8],
  [166.6, 12.0],
  [165.0, 9.5],
  [165.2, 7.0],
];
// the Gilberts, the western islands of modern Kiribati
const GILBERTS: Pt[] = [
  [172.4, 3.6],
  [173.6, 3.6],
  [176.0, -1.0],
  [177.1, -2.4],
  [176.6, -2.9],
  [175.6, -2.8],
  [173.8, -0.5],
  [172.3, 1.0],
];

export const polities: WorldPolity[] = [
  {
    id: 'olmec',
    name: 'the Olmec',
    family: 'americas',
    kind: 'peoples',
    rank: 2,
    summary:
      "The Olmec built the first great centres of Mesoamerica in the wet lowlands of the Gulf coast, first at San Lorenzo and then, from about 900 BCE, at La Venta. We don't know what they called themselves: 'Olmec' is a Nahuatl name for the people of the rubber country, which archaeologists borrowed about a century ago. The seventeen colossal stone heads they left are most likely portraits of their rulers.",
    sources: [
      'Michael D. Coe and Richard A. Diehl, In the Land of the Olmec (1980)',
      "Richard A. Diehl, The Olmecs: America's First Civilization (2004)",
      'Christopher A. Pool, Olmec Archaeology and Early Mesoamerica (2007)',
    ],
    phases: [
      {
        from: -1000,
        to: -401,
        note: 'San Lorenzo fades, and from about 900 BCE La Venta leads from its island in the Tonalá marshes',
        rings: [OLMEC],
      },
    ],
  },
  {
    id: 'epi-olmec',
    name: 'the Epi-Olmec',
    family: 'americas',
    kind: 'peoples',
    rank: 3,
    summary:
      'When La Venta was abandoned around 400 BCE, life went on in the western part of the old Olmec country, round Tres Zapotes and the Tuxtla mountains, and archaeologists call this later culture Epi-Olmec. Its people wrote in a script we call Isthmian. The longest text, on a stela found in a river at La Mojarra in 1986, carries dates in 143 and 156 CE, and specialists still argue over whether anyone can read it.',
    sources: [
      'Christopher A. Pool, Olmec Archaeology and Early Mesoamerica (2007)',
      'John S. Justeson and Terrence Kaufman, "A Decipherment of Epi-Olmec Hieroglyphic Writing" (Science, 1993)',
      'Stephen D. Houston and Michael D. Coe, "Has Isthmian Writing Been Deciphered?" (Mexicon, 2003)',
    ],
    phases: [
      {
        from: -400,
        to: 300,
        note: 'Tres Zapotes leads the western Olmec country, while the east round La Venta lies almost empty',
        rings: [EPI_OLMEC],
      },
    ],
  },
  {
    // the Middle Preclassic gets its own soft polity: villages and ceremonial centres, with
    // no kings or city-states we can see, and a 'city-states' kind can't be set per phase
    id: 'early-maya',
    name: 'the early Maya',
    family: 'americas',
    kind: 'peoples',
    rank: 2,
    summary:
      "In the Middle Preclassic, the centuries before about 350 BCE, the Maya lowlands were a country of farming villages, and some of them joined to build very large ceremonial platforms and plazas. At Aguada Fénix in Tabasco, people raised a platform about 1.4 kilometres long between roughly 1000 and 800 BCE, Ceibal had its own plaza by about 950 BCE, and Nakbe's pyramids followed over the next few centuries. Kings are hard to find in all this, a carving or two at Nakbe at most, and the city-states and their rulers belong to the Late Preclassic that follows.",
    sources: [
      'Takeshi Inomata et al., "Early Ceremonial Constructions at Ceibal, Guatemala, and the Origins of Lowland Maya Civilization" (Science, 2013)',
      'Takeshi Inomata et al., "Monumental Architecture at Aguada Fénix and the Rise of Maya Civilization" (Nature, 2020)',
      'Robert J. Sharer and Loa P. Traxler, The Ancient Maya (6th ed., 2006)',
      'Francisco Estrada-Belli, The First Maya Civilization: Ritual and Power Before the Classic Period (2011)',
    ],
    phases: [
      {
        from: -1000,
        to: -351,
        note: 'Farming villages spread through the lowlands, and the first big ceremonial plazas go up at Ceibal and Nakbe',
        rings: [MAYA],
      },
    ],
  },
  {
    id: 'maya',
    name: 'the Maya city-states',
    family: 'americas',
    kind: 'city-states',
    rank: 1,
    summary:
      "The Maya were never one state. What you see here is a land of many small kingdoms in the forests of Yucatán and the highlands to the south, most of them ruling a single city and the farms within a day or two's walk. Some Preclassic centres were enormous, El Mirador above all, and from the 3rd century CE kings at Tikal, Calakmul, Copán and dozens of other cities recorded their reigns in a script we can now read for the most part.",
    sources: [
      'Robert J. Sharer and Loa P. Traxler, The Ancient Maya (6th ed., 2006)',
      'Simon Martin and Nikolai Grube, Chronicle of the Maya Kings and Queens (2nd ed., 2008)',
      'William A. Saturno, David Stuart and Boris Beltrán, "Early Maya Writing at San Bartolo, Guatemala" (Science, 2006)',
      'David Stuart, "The Arrival of Strangers: Teotihuacan and Tollan in Classic Maya History" (2000)',
    ],
    phases: [
      {
        from: -350,
        to: 249,
        note: 'The Late Preclassic: huge pyramids at El Mirador, until many great centres empty out in the 2nd century CE',
        rings: [MAYA],
      },
      {
        from: 250,
        to: 600,
        note: 'The Classic: kings put up dated monuments, and in 378 a lord tied to Teotihuacan arrives at Tikal and a new line takes the throne',
        rings: [MAYA],
      },
    ],
  },
  {
    id: 'zapotec',
    name: 'the Zapotec state',
    family: 'americas',
    kind: 'kingdom',
    rank: 2,
    summary:
      "Around 500 BCE the Zapotecs of the Valley of Oaxaca founded a new centre on a levelled mountaintop, Monte Albán, and over the next four centuries it grew into the capital of a state that ruled the whole valley and reached well beyond it. Its early rulers set up hundreds of carved slabs showing slain captives, nicknamed Danzantes, 'dancers', long before anyone understood what they showed. The Zapotecs also kept one of the oldest writing systems in the Americas.",
    sources: [
      'Joyce Marcus and Kent V. Flannery, Zapotec Civilization (1996)',
      'Richard E. Blanton, Monte Albán: Settlement Patterns at the Ancient Zapotec Capital (1978)',
      'Charles S. Spencer, "Territorial Expansion and Primary State Formation" (PNAS, 2010)',
    ],
    phases: [
      {
        from: -500,
        to: -101,
        // Monte Albán I was a paramount centre among rival chiefdoms. Marcus and Flannery put
        // the state in Monte Albán II, Spencer and Redmond no earlier than Late I (after 300)
        name: 'the Zapotecs of Monte Albán',
        note: 'Monte Albán is founded and draws in the Valley of Oaxaca, though rivals such as Tilcajete hold out and there is no state yet',
        rings: [ZAP_VALLEY],
      },
      {
        from: -100,
        to: 199,
        note: 'Monte Albán II: the state reaches north into the Cuicatlán Cañada and south through the valleys towards the coast',
        rings: [[...ZAP_CANADA, ...ZAP_SOUTH]],
      },
      {
        from: 200,
        to: 600,
        note: 'The Cañada is given up; Monte Albán keeps the valley and its southern neighbours, and the city is at its biggest after 500',
        rings: [[[-96.95, 17.4], ...ZAP_SOUTH]],
      },
    ],
  },
  {
    id: 'teotihuacan',
    name: 'Teotihuacan',
    family: 'americas',
    kind: 'city-states',
    rank: 1,
    summary:
      "Teotihuacan grew from a few villages in a side valley of the Basin of Mexico into a planned city of perhaps 100,000 people, laid out on a grid round the avenue the Aztecs later called the Avenue of the Dead. Its reach was felt as far as the Maya kingdoms, and in 378 a lord with Teotihuacan connections arrived at Tikal and, a year later, set a new king on its throne. We don't know what its people called it or who ruled it, and after the temples along the avenue were burned around 550 the city never regained its power.",
    sources: [
      'George L. Cowgill, Ancient Teotihuacan: Early Urbanism in Central Mexico (2015)',
      'René Millon, Urbanization at Teotihuacán, Mexico, vol. 1 (1973)',
      'Saburo Sugiyama, Human Sacrifice, Militarism, and Rulership: Materialization of State Ideology at the Feathered Serpent Pyramid, Teotihuacan (2005)',
      'David Stuart, "The Arrival of Strangers: Teotihuacan and Tollan in Classic Maya History" (2000)',
    ],
    phases: [
      {
        from: -100,
        to: 149,
        note: 'A fast-growing city in the north-east of the Basin, while Cuicuilco still leads the south',
        rings: [TEO_EARLY],
      },
      {
        from: 150,
        to: 550,
        note: 'The whole Basin answers to the city, and its influence runs into Morelos, the Toluca valley and Hidalgo',
        rings: [TEO_CORE],
        outer: [TEO_SPHERE],
      },
    ],
  },
  {
    id: 'cuicuilco',
    name: 'Cuicuilco',
    family: 'americas',
    kind: 'city-states',
    rank: 3,
    summary:
      'Cuicuilco, near the southern shore of the lakes, was the leading town of the Basin of Mexico before Teotihuacan, with a great round platform at its heart. It faded in the 1st and 2nd centuries CE as Teotihuacan drew people north. Later the volcano Xitle buried much of it under lava, which you can still see in the south of Mexico City.',
    sources: [
      'William T. Sanders, Jeffrey R. Parsons and Robert S. Santley, The Basin of Mexico: Ecological Processes in the Evolution of a Civilization (1979)',
      'Claus Siebe, "Age and Archaeological Implications of Xitle Volcano, Southwestern Basin of Mexico-City" (Journal of Volcanology and Geothermal Research, 2000)',
    ],
    phases: [
      {
        from: -600,
        // ends the year before Teotihuacan takes the whole Basin, so the two never share a year
        to: 149,
        note: 'The leading town of the southern Basin, round its great circular platform',
        rings: [CUICUILCO],
      },
    ],
  },
  {
    id: 'adena',
    name: 'the Adena',
    family: 'americas',
    kind: 'peoples',
    rank: 3,
    summary:
      'The Adena people of the middle Ohio valley buried their honoured dead in log tombs under earth mounds, adding burials and layers over generations until some mounds stood nearly twenty metres high. They grew native plants such as squash, sunflower and goosefoot alongside their hunting and gathering, and they traded for copper from Lake Superior and shells from the Gulf coast. The name comes from Adena, the Ohio estate where one of their mounds was dug in 1901.',
    sources: [
      'William S. Webb and Charles E. Snow, The Adena People (1945)',
      'George R. Milner, The Moundbuilders: Ancient Peoples of Eastern North America (2004)',
      'William C. Mills, "Excavations of the Adena Mound" (Ohio Archaeological and Historical Quarterly, 1902)',
    ],
    phases: [
      {
        from: -800,
        to: -101,
        note: 'Mound-building peoples along the Ohio and its tributaries, from Indiana to West Virginia',
        rings: [ADENA],
      },
    ],
  },
  {
    id: 'hopewell',
    name: 'the Hopewell',
    family: 'americas',
    kind: 'peoples',
    rank: 2,
    summary:
      'From about 100 BCE, peoples across the Eastern Woodlands shared in a web of exchange and ceremony that archaeologists call Hopewell, after the Ohio farm where its richest mounds were dug. Its heart lay in the Illinois valley and above all in southern Ohio, where people built enormous geometric earthworks and buried their dead with obsidian from the Rockies, copper from Lake Superior, mica from the Appalachians and shark teeth from the Gulf. Most of them lived in small, scattered farmsteads, and as far as we can tell they had no towns and no kings.',
    sources: [
      "N'omi B. Greber and Katharine C. Ruhl, The Hopewell Site: A Contemporary Analysis Based on the Work of Charles C. Willoughby (1989)",
      'Bradley T. Lepper, Ohio Archaeology (2005)',
      'George R. Milner, The Moundbuilders: Ancient Peoples of Eastern North America (2004)',
      'Ray Hively and Robert Horn, "Geometry and Astronomy in Prehistoric Ohio" (Archaeoastronomy, 1982)',
    ],
    phases: [
      {
        from: -100,
        to: 399,
        note: 'Great earthworks in southern Ohio and burial mounds along the Illinois valley, with exchange across half the continent',
        rings: [HOPEWELL_OHIO, HOPEWELL_ILLINOIS],
      },
      {
        from: 400,
        to: 500,
        note: 'The earthwork building stops and the long-distance exchange dies away',
        rings: [HOPEWELL_OHIO, HOPEWELL_ILLINOIS],
      },
    ],
  },
  {
    id: 'ancestral-puebloans',
    name: 'the Ancestral Puebloans',
    family: 'americas',
    kind: 'peoples',
    rank: 3,
    summary:
      "Round the Four Corners on the Colorado Plateau, maize farmers lived in pithouses and stored their harvests in slab-lined pits, and archaeologists call these early phases Basketmaker, after the fine baskets kept in their dry caves. They were the ancestors of today's Hopi, Zuni and Rio Grande Pueblo peoples. The great stone villages of Chaco Canyon and Mesa Verde came later, after about 850 CE.",
    sources: [
      'Linda S. Cordell and Maxine E. McBrinn, Archaeology of the Southwest (3rd ed., 2012)',
      'R. G. Matson, The Origins of Southwestern Agriculture (1991)',
      'Stephen H. Lekson, A History of the Ancient Southwest (2008)',
    ],
    phases: [
      {
        from: -500,
        to: 499,
        note: 'Basketmaker II: maize farmers in pithouses, hunting with the spear-thrower',
        rings: [PUEBLO],
      },
      {
        from: 500,
        to: 600,
        note: 'Basketmaker III: pottery, beans and the bow, and the first small villages',
        rings: [PUEBLO],
      },
    ],
  },
  {
    id: 'hohokam',
    name: 'the Hohokam',
    family: 'americas',
    kind: 'peoples',
    rank: 3,
    summary:
      'Along the Gila and Salt rivers in the Sonoran Desert, the way of life archaeologists call Hohokam took shape from around 450 CE, in villages that grew maize, beans, squash and cotton with water led in by canals. Over the following centuries they dug the largest canal system in North America before modern times, hundreds of kilometres of it round what is now Phoenix. Canal farming in this desert is much older still: at Las Capas, near Tucson, there are irrigation ditches from about 1200 BCE.',
    sources: [
      'Emil W. Haury, The Hohokam: Desert Farmers and Craftsmen (1976)',
      'Suzanne K. Fish and Paul R. Fish (eds.), The Hohokam Millennium (2007)',
      'Linda S. Cordell and Maxine E. McBrinn, Archaeology of the Southwest (3rd ed., 2012)',
    ],
    phases: [
      {
        from: 450,
        to: 600,
        note: 'Canal-watered villages along the Gila and Salt and in the Tucson basin',
        rings: [HOHOKAM],
      },
    ],
  },
  {
    id: 'dorset',
    name: 'the Dorset',
    family: 'americas',
    kind: 'peoples',
    rank: 3,
    summary:
      'The Dorset lived along the coasts of the eastern Canadian Arctic, and until about 200 CE in West Greenland too, hunting seals, walrus and caribou, apparently without dogs or bows for most of their history, and they carved small, lively figures in ivory. Their name comes from Cape Dorset on Baffin Island, now Kinngait, where the tools were found that Diamond Jenness recognised in 1925 as the work of a culture of their own. Inuit tradition remembers them as the Tuniit, a strong and shy people who were in the land before the Inuit came.',
    sources: [
      'Diamond Jenness, "A New Eskimo Culture in Hudson Bay" (Geographical Review, 1925)',
      'Moreau S. Maxwell, Prehistory of the Eastern Arctic (1985)',
      'Robert McGhee, Ancient People of the Arctic (1996)',
      'Bjarne Grønnow and Mikkel Sørensen, "Palaeo-Eskimo Migrations into Greenland: The Canadian Connection" (2006)',
    ],
    phases: [
      {
        from: -500,
        to: -1,
        note: 'Early Dorset camps round Foxe Basin, Hudson Strait and northern Labrador, and on the west coast of Greenland',
        rings: [[...DORSET_NORTH, [-60.0, 56.5], ...DORSET_WEST], DORSET_GREENLAND],
      },
      {
        from: 1,
        to: 200,
        note: 'The Dorset reach southern Labrador and Newfoundland',
        rings: [[...DORSET_NORTH, ...DORSET_SOUTH, ...DORSET_WEST], DORSET_GREENLAND],
      },
      {
        from: 201,
        to: 600,
        note: 'The Dorset camps in West Greenland come to an end, and for centuries nobody seems to live there',
        rings: [[...DORSET_NORTH, ...DORSET_SOUTH, ...DORSET_WEST]],
      },
    ],
  },
  {
    id: 'saladoid',
    name: 'the Saladoid peoples',
    family: 'americas',
    kind: 'peoples',
    rank: 3,
    summary:
      'The Saladoid peoples take their name from Saladero, a site on the lower Orinoco in Venezuela, and their fine white-on-red pottery marks their trail through the islands. Around 500 BCE they began crossing from the mainland into the islands, as far as Puerto Rico, and oddly their oldest villages lie at the northern end of the chain, as though the first canoes went straight past the Windward Islands. They were the first farmers on most of these islands, growing manioc and building their houses round open plazas, and their descendants include the Taíno whom Columbus met in 1492.',
    sources: [
      'Irving Rouse, The Tainos: Rise and Decline of the People Who Greeted Columbus (1992)',
      'William F. Keegan and Corinne L. Hofman, The Caribbean before Columbus (2017)',
    ],
    phases: [
      {
        from: -500,
        to: -101,
        note: 'The first villages, in Puerto Rico, the Virgin Islands and the islands from Guadeloupe north',
        rings: [LEEWARDS, PUERTO_RICO],
      },
      {
        // Trinidad's Cedros villages and Vivé on Martinique go back to about the 2nd and 1st
        // centuries BCE; some of the other Windward islands may have waited longer
        from: -100,
        to: 600,
        note: 'Over the next few centuries Trinidad, the Windward Islands and Barbados are settled too',
        rings: [TRINIDAD, LESSER_ANTILLES, PUERTO_RICO],
      },
    ],
  },
  {
    id: 'cupisnique',
    name: 'the Cupisnique culture',
    family: 'americas',
    kind: 'peoples',
    rank: 2,
    summary:
      "Around 1000 BCE the biggest temples in the Andes stood on the north coast of Peru and in the highlands behind it, built by people archaeologists call Cupisnique, after the dry gorge whose graves Rafael Larco Hoyle published in 1941. At Caballo Muerto in the Moche valley, the courts of Huaca de los Reyes are lined with great clay friezes of fanged faces, and up the Jequetepeque, Kuntur Wasi was begun around 950 BCE and later held burials with gold crowns. Much of what we call the Chavín style seems to have started here, and many of the coastal temples were already being left by about 500 BCE.",
    sources: [
      'Richard L. Burger, Chavín and the Origins of Andean Civilization (1992)',
      'Rafael Larco Hoyle, Los Cupisniques (1941)',
      'Yoshio Onuki (ed.), Kuntur Wasi y Cerro Blanco: dos sitios del Formativo en el norte del Perú (1995)',
    ],
    phases: [
      {
        from: -1000,
        to: -401,
        note: 'Temple centres from the Jequetepeque to the Virú, with Huacaloma and Kuntur Wasi in the highlands',
        rings: [CUPISNIQUE],
      },
    ],
  },
  {
    id: 'chavin',
    name: 'Chavín',
    family: 'americas',
    kind: 'peoples',
    rank: 2,
    summary:
      "Chavín de Huántar, high in the Andes of north-central Peru, was a temple that drew pilgrims from far away, and the fanged gods carved on its stones turn up across much of Peru, on gold, pottery and painted cloth. Most scholars see it as a religious centre, perhaps a famous oracle, whose influence travelled with pilgrims and traders, so the area shown here is where that influence ran strongest. Richard Burger dates its widest reach to about 400 to 200 BCE; John Rick's more recent excavations suggest the temple's great days were already over by 500 BCE.",
    sources: [
      'Richard L. Burger, Chavín and the Origins of Andean Civilization (1992)',
      'John W. Rick, "Context, Construction, and Ritual in the Development of Authority at Chavín de Huántar" (in Chavín: Art, Architecture and Culture, 2008)',
      'Julio C. Tello, Chavín: cultura matriz de la civilización andina (1960)',
    ],
    phases: [
      {
        from: -1000,
        to: -401,
        note: 'The temple at Chavín de Huántar grows, with its stone galleries and the Lanzón',
        rings: [CHAVIN_CORE],
      },
      {
        from: -400,
        to: -200,
        note: "Burger's Janabarriu phase: the Chavín style spreads from Cajamarca to Huánuco and down to the coast",
        rings: [CHAVIN_WIDE],
      },
    ],
  },
  {
    id: 'paracas',
    name: 'the Paracas culture',
    family: 'americas',
    kind: 'peoples',
    rank: 3,
    summary:
      'On the desert south coast of Peru, round the Paracas peninsula and the Ica and Pisco valleys, the Paracas people buried their dead wrapped in layer upon layer of cloth. In 1927 Julio Tello found 429 of these mummy bundles in the necropolis of Wari Kayan, and the embroidered mantles inside, worked with rows of tiny figures, are among the finest textiles anyone has ever made. They also drew the first big figures on the desert near Palpa, before the Nasca lines.',
    sources: [
      'Julio C. Tello and Toribio Mejía Xesspe, Paracas, segunda parte: Cavernas y Necrópolis (1979)',
      'Anne Paul, Paracas Ritual Attire: Symbols of Authority in Ancient Peru (1990)',
      'Helaine Silverman and Donald A. Proulx, The Nasca (2002)',
    ],
    phases: [
      {
        from: -800,
        to: -101,
        note: 'Farming and fishing peoples from Cañete to the Río Grande de Nazca',
        rings: [PARACAS],
      },
    ],
  },
  {
    id: 'nazca',
    name: 'the Nasca',
    family: 'americas',
    kind: 'peoples',
    rank: 2,
    summary:
      'The Nasca grew out of the Paracas tradition in the same valleys of the south coast of Peru. They are best known for the lines and great figures, a hummingbird and a monkey among them, that they made on the desert plain by clearing away the dark surface stones. Their ceremonial centre at Cahuachi seems to have been a place where people came for festivals and offerings, with few living there all year, and their pottery, painted in many colours before firing, is some of the finest in the Andes.',
    sources: [
      'Helaine Silverman, Cahuachi in the Ancient Nasca World (1993)',
      'Helaine Silverman and Donald A. Proulx, The Nasca (2002)',
      'Anthony F. Aveni (ed.), The Lines of Nazca (1990)',
    ],
    phases: [
      {
        from: -100,
        to: 600,
        note: 'From the Ica valley south to Acarí, with Cahuachi as the ceremonial centre until about 450',
        rings: [NAZCA],
      },
    ],
  },
  {
    id: 'moche',
    name: 'the Moche',
    family: 'americas',
    kind: 'city-states',
    rank: 2,
    summary:
      'The Moche ruled the irrigated river valleys of the north coast of Peru, between the desert and the sea, and raised enormous adobe platforms such as the Huaca del Sol, built from something like 140 million mud bricks. Their potters left us a whole world in clay, from portraits of individual people to scenes of war, sacrifice and fishing. Many scholars now think the northern and southern valleys were separate kingdoms, and the royal tombs Walter Alva found at Sipán in 1987 belong to the north.',
    sources: [
      'Garth Bawden, The Moche (1996)',
      'Christopher B. Donnan, Moche Portraits from Ancient Peru (2004)',
      'Walter Alva and Christopher B. Donnan, Royal Tombs of Sipán (1993)',
    ],
    phases: [
      {
        from: 100,
        to: 299,
        note: 'Moche lords in the valleys from Lambayeque to the Moche river',
        rings: [[...MOCHE_NORTH, [-78.85, -8.2], [-79.15, -8.35]]],
      },
      {
        from: 300,
        to: 600,
        note: 'The southern Moche push down the coast through Virú and Santa as far as Nepeña',
        rings: [[...MOCHE_NORTH, ...MOCHE_SOUTH]],
      },
    ],
  },
  {
    id: 'lima-culture',
    name: 'the Lima culture',
    family: 'americas',
    kind: 'peoples',
    rank: 3,
    summary:
      "On the central coast of Peru, in the Chancay, Chillón, Rímac and Lurín valleys, the people of the Lima culture built their temple mounds from small handmade adobes set on end, like books on a shelf. One of them, Huaca Pucllana, still rises among the apartment blocks of Miraflores in Lima, and the first shrine at Pachacamac, later the most famous oracle on the coast, goes back to these centuries.",
    sources: ['Max Uhle, Pachacamac (1903)', 'Michael E. Moseley, The Incas and Their Ancestors (rev. ed., 2001)'],
    phases: [
      {
        from: 100,
        to: 600,
        note: 'Temple mounds and canals in the valleys round modern Lima',
        rings: [LIMA],
      },
    ],
  },
  {
    id: 'pucara',
    name: 'Pukara',
    family: 'americas',
    kind: 'peoples',
    rank: 3,
    summary:
      'Pukara, on the plains north of Lake Titicaca, was one of the first great centres of the high Andean plateau, with sunken courts, carved stone stelae and fine painted pottery. Its people farmed potatoes and quinoa and herded llamas and alpacas at nearly four thousand metres. Its art left a mark on Tiwanaku, which grew up later at the southern end of the lake.',
    sources: [
      'Charles Stanish, Ancient Titicaca: The Evolution of Complex Society in Southern Peru and Northern Bolivia (2003)',
      'Alfred Kidder II, Some Early Sites in the Northern Lake Titicaca Basin (1943)',
    ],
    phases: [
      {
        from: -500,
        to: 200,
        note: 'A great ceremonial town and its farmland on the plains north of the lake',
        rings: [PUKARA],
      },
    ],
  },
  {
    // between Pukara's height and Tiwanaku's, so the southern basin isn't left empty. soft,
    // because it was several rival centres, not one polity
    id: 'titicaca-late-formative',
    name: 'the Late Formative peoples of the Titicaca basin',
    family: 'americas',
    kind: 'peoples',
    rank: 3,
    summary:
      "South of Lake Titicaca, in the centuries archaeologists call the Late Formative, the people of the Taraco peninsula and the Tiwanaku and Machaca valleys gathered at several rival ceremonial centres, each with its sunken court and carved stone stelae. Khonkho Wankane, in the Machaca hills, was among the largest. Tiwanaku itself was founded in the 2nd century CE and was at first one centre among several, before it outgrew them all.",
    sources: [
      'John Wayne Janusek, Ancient Tiwanaku (2008)',
      'Charles Stanish, Ancient Titicaca: The Evolution of Complex Society in Southern Peru and Northern Bolivia (2003)',
      'John Wayne Janusek (ed.), Khonkho Wankane: Archaeological Investigations in Jesus de Machaca, Bolivia (2018)',
    ],
    phases: [
      {
        from: -200,
        to: 499,
        note: 'Rival ceremonial centres round the southern lake, Khonkho Wankane and later Tiwanaku among them',
        rings: [TIWANAKU],
      },
    ],
  },
  {
    id: 'tiwanaku',
    name: 'Tiwanaku',
    family: 'americas',
    kind: 'city-states',
    rank: 2,
    summary:
      'Tiwanaku grew from a modest settlement near the southern shore of Lake Titicaca into a city of stone temples and courts, and by about 500 CE it was the leading power of the lake basin. Its fields were raised platforms in the lakeside marshes, with channels of water between them that kept the frost off the crops. In the following centuries its colonies and influence reached the Moquegua valley near the Pacific and the warm valleys of Cochabamba.',
    sources: [
      'Alan L. Kolata, The Tiwanaku: Portrait of an Andean Civilization (1993)',
      'John Wayne Janusek, Ancient Tiwanaku (2008)',
    ],
    phases: [
      {
        from: 500,
        to: 600,
        note: 'Tiwanaku leads the southern lake basin',
        rings: [TIWANAKU],
      },
    ],
  },
  {
    id: 'recuay',
    name: 'the Recuay',
    family: 'americas',
    kind: 'peoples',
    rank: 3,
    summary:
      'In the Callejón de Huaylas and the valleys round the snowy Cordillera Blanca, the Recuay lived in fortified hilltop villages, honoured their ancestors in stone tombs and carved warriors and women on stone slabs. Their potters worked a fine white kaolin clay, and many vessels show a chief among his llamas and attendants. Their largest known stronghold, Yayno, sits on a ridge more than 4,000 metres up.',
    sources: [
      'George F. Lau, Andean Expressions: Art and Archaeology of the Recuay Culture (2011)',
      'Wendell C. Bennett, The North Highlands of Peru (1944)',
    ],
    phases: [
      {
        from: 1,
        to: 600,
        note: 'Chiefdoms in the highlands of Áncash, either side of the Cordillera Blanca',
        rings: [RECUAY],
      },
    ],
  },
  {
    id: 'aboriginal-australians',
    name: 'Aboriginal Australians',
    family: 'oceanic',
    kind: 'peoples',
    rank: 2,
    summary:
      'By 1000 BCE people had lived in Australia for at least fifty thousand years, and the continent was home to hundreds of nations, each with its own language and country. They shaped the land with fire, caught fish in stone traps and weirs, and in western Victoria the Gunditjmara had been trapping and keeping eels for thousands of years, in channels and ponds they built in an old lava flow. Tasmania had been an island since rising seas flooded Bass Strait long before, and its people lived apart from the mainland from then on.',
    sources: [
      'D. J. Mulvaney and Johan Kamminga, Prehistory of Australia (1999)',
      'Peter Hiscock, Archaeology of Ancient Australia (2008)',
      'Josephine Flood, Archaeology of the Dreamtime (rev. ed., 1995)',
    ],
    phases: [
      {
        from: -1000,
        to: 600,
        note: 'The whole continent and Tasmania, home to hundreds of nations',
        rings: [AUSTRALIA, TASMANIA],
        // the automatic pick lands in south-west Queensland; the middle of the continent reads better
        label: [134.0, -25.0],
      },
    ],
  },
  {
    id: 'lapita',
    name: 'the Lapita people',
    family: 'oceanic',
    kind: 'peoples',
    rank: 2,
    summary:
      'The Lapita people, named after a beach site in New Caledonia, made pottery stamped with fine toothed patterns and sometimes faces, and from the Bismarck Archipelago they set out in sailing canoes into the empty Pacific. They were the first humans ever to reach Vanuatu, New Caledonia, Fiji, Tonga and Samoa, crossing open sea out of sight of land, and Tonga was settled around 890 BCE. Ancient DNA from the cemetery at Teouma in Vanuatu shows these first settlers had their roots in East Asia, by way of Taiwan and the Philippines.',
    sources: [
      'Patrick V. Kirch, The Lapita Peoples: Ancestors of the Oceanic World (1997)',
      'Patrick V. Kirch, On the Road of the Winds (2nd ed., 2017)',
      'David V. Burley et al., "High Precision U/Th Dating of First Polynesian Settlement" (PLoS ONE, 2012)',
      'Pontus Skoglund et al., "Genomic Insights into the Peopling of the Southwest Pacific" (Nature, 2016)',
    ],
    phases: [
      {
        from: -1000,
        to: -891,
        note: 'Lapita villages from the Bismarck Archipelago to Vanuatu, New Caledonia and Fiji',
        rings: LAPITA_WEST,
      },
      {
        from: -890,
        to: -801,
        note: 'Voyagers reach Tonga, the first people in what will become Polynesia',
        rings: [...LAPITA_WEST, TONGA],
      },
      {
        from: -800,
        to: -501,
        note: 'Samoa, Futuna and Wallis are settled too, around 800 BCE',
        rings: [...LAPITA_WEST, TONGA, SAMOA, FUTUNA, UVEA],
      },
    ],
  },
  {
    id: 'polynesians',
    name: 'the Polynesians',
    family: 'oceanic',
    kind: 'peoples',
    rank: 2,
    summary:
      'In Tonga and Samoa the descendants of the Lapita settlers became, over the first millennium BCE, the people we call Polynesians, and scholars call this first homeland Ancestral Polynesia. After that, for well over a thousand years, nobody seems to have sailed any further east, a gap archaeologists call the Long Pause. The great voyages to Tahiti, Hawaii, Rapa Nui and Aotearoa New Zealand began only after about 1000 CE, long after the period shown here.',
    sources: [
      'Patrick V. Kirch and Roger C. Green, Hawaiki, Ancestral Polynesia: An Essay in Historical Anthropology (2001)',
      'Janet M. Wilmshurst et al., "High-Precision Radiocarbon Dating Shows Recent and Rapid Initial Human Colonization of East Polynesia" (PNAS, 2011)',
      'Patrick V. Kirch, On the Road of the Winds (2nd ed., 2017)',
    ],
    phases: [
      {
        from: -500,
        to: 600,
        note: 'Ancestral Polynesia: Tonga, Samoa, Futuna and Wallis',
        rings: [TONGA, SAMOA, FUTUNA, UVEA],
      },
    ],
  },
  {
    id: 'melanesians',
    name: 'the peoples of Melanesia',
    family: 'oceanic',
    kind: 'peoples',
    rank: 2,
    summary:
      "New Guinea and the nearby islands out to the Solomons have been home to people for tens of thousands of years, and in the New Guinea highlands farming was invented independently, with taro and bananas grown at Kuk swamp nearly seven thousand years ago. The region holds well over a thousand languages, more than anywhere else of its size, and the name Melanesia is only a label the French navigator Dumont d'Urville gave it in 1832. Ancient DNA shows that around 500 BCE newcomers from the Bismarck Archipelago settled among the Lapita voyagers' descendants in Vanuatu, while the languages the Lapita people brought lived on.",
    sources: [
      'Tim P. Denham et al., "Origins of Agriculture at Kuk Swamp in the Highlands of New Guinea" (Science, 2003)',
      'Matthew Spriggs, The Island Melanesians (1997)',
      'Cosimo Posth et al., "Language Continuity despite Population Replacement in Remote Oceania" (Nature Ecology & Evolution, 2018)',
    ],
    phases: [
      {
        from: -1000,
        to: -501,
        note: 'New Guinea, the Bismarck Archipelago and the Solomon Islands',
        rings: [NEAR_OCEANIA],
      },
      {
        from: -500,
        to: 600,
        note: 'Lapita pottery gives way to local styles, and newcomers from the Bismarcks settle in Vanuatu',
        rings: [NEAR_OCEANIA, ...LAPITA_WEST],
      },
    ],
  },
  {
    id: 'micronesians',
    name: 'the peoples of Micronesia',
    family: 'oceanic',
    kind: 'peoples',
    rank: 3,
    summary:
      "The Mariana Islands were settled by about 1500 BCE, by people who seem to have sailed from the Philippines across more than 2,000 kilometres of open sea, perhaps the longest voyage anyone had made by then, and their red-slipped pottery with stamped, lime-filled patterns looks much like Philippine wares. Palau was settled by about 1000 BCE. Chuuk, Pohnpei, Kosrae, the Marshalls and the Gilberts, further east, were reached later, around the turn of the era, by people whose languages seem closest to those of the south-east Solomons and Vanuatu.",
    sources: [
      'Hsiao-chun Hung et al., "The First Settlement of Remote Oceania: The Philippines to the Marianas" (Antiquity, 2011)',
      'Mike T. Carson, First Settlement of Remote Oceania: Earliest Sites in the Mariana Islands (2014)',
      'Paul Rainbird, The Archaeology of Micronesia (2004)',
      'Patrick V. Kirch, On the Road of the Winds (2nd ed., 2017)',
    ],
    phases: [
      {
        from: -1000,
        to: -1,
        note: 'The Marianas and Palau, the western islands',
        rings: [MARIANAS, PALAU],
      },
      {
        // pollen cores hint at people on Yap earlier, but the first sure sites are about 2,000 years old
        from: 1,
        to: 600,
        note: 'Settlers reach Yap and, from the south, Chuuk, Pohnpei, Kosrae, the Marshalls and the Gilberts',
        rings: [MARIANAS, PALAU, YAP, CAROLINES, MARSHALLS, GILBERTS],
      },
    ],
  },
];

// modern names throughout. we know a few ancient ones (Mutal for Tikal), but only from
// late inscriptions, so they go in the notes instead of the label
export const places: WorldPlace[] = [
  {
    id: 'san-lorenzo',
    at: [-94.75, 17.75],
    names: [{ name: 'San Lorenzo' }],
    spans: [
      [-1000, -800],
      [-600, -400],
    ],
    rank: 2,
    kind: 'city',
    modern: 'San Lorenzo Tenochtitlán, Veracruz, Mexico',
    note: 'The first great Olmec centre, at its height between about 1200 and 1000 BCE; ten of the colossal heads come from here.',
  },
  {
    id: 'la-venta',
    at: [-94.04, 18.1],
    names: [{ name: 'La Venta' }],
    spans: [[-1000, -400]],
    rank: 1,
    kind: 'city',
    modern: 'La Venta, Tabasco, Mexico',
    note: 'The great Olmec centre after San Lorenzo, on an island in the marshes, with a clay pyramid about 30 metres high and tons of serpentine blocks buried in deep pits as offerings.',
  },
  {
    id: 'tres-zapotes',
    at: [-95.44, 18.47],
    names: [{ name: 'Tres Zapotes' }],
    rank: 2,
    kind: 'city',
    modern: 'Tres Zapotes, Veracruz, Mexico',
    note: 'Its Stela C carries a Long Count date of 32 BCE, which Matthew Stirling read from the bottom half in 1939; the top half, found in 1969, proved him right.',
  },
  {
    id: 'el-mirador',
    at: [-89.92, 17.75],
    names: [{ name: 'El Mirador' }],
    spans: [[-600, 150]],
    rank: 1,
    kind: 'city',
    modern: 'El Mirador, Petén, Guatemala',
    note: 'The greatest of the Preclassic Maya cities, joined to its neighbours by raised causeways; its La Danta pyramid rises some 70 metres above the forest floor.',
  },
  {
    id: 'tikal',
    at: [-89.62, 17.22],
    names: [{ name: 'Tikal' }],
    spans: [[-800, null]],
    rank: 1,
    kind: 'city',
    modern: 'Tikal, Petén, Guatemala',
    note: 'Its kings called their kingdom Mutal, and their earliest dated monument here, Stela 29, was set up in 292 CE.',
  },
  {
    id: 'kaminaljuyu',
    at: [-90.55, 14.63],
    names: [{ name: 'Kaminaljuyú' }],
    rank: 2,
    kind: 'city',
    modern: 'Guatemala City, Guatemala',
    note: "A great highland Maya city, now mostly under Guatemala City, whose 5th-century builders copied Teotihuacan's style, though how far Teotihuacan actually ruled here is still argued.",
  },
  {
    id: 'copan',
    at: [-89.14, 14.84],
    names: [{ name: 'Copán' }],
    // the valley was thinly settled in the Late Preclassic; the town at the acropolis grows
    // from the Bijac phase, about 100 CE
    spans: [[100, null]],
    rank: 2,
    kind: 'city',
    modern: 'Copán Ruinas, Honduras',
    note: "In 426 a lord called K'inich Yax K'uk' Mo' founded the dynasty that ruled here for nearly four centuries; isotopes in his bones suggest he grew up in the central Petén.",
  },
  {
    id: 'teotihuacan',
    at: [-98.84, 19.69],
    names: [{ name: 'Teotihuacan' }],
    spans: [[-100, null]],
    rank: 1,
    kind: 'city',
    modern: 'San Juan Teotihuacán, Mexico',
    note: "At its height perhaps 100,000 people lived here in walled apartment compounds; the name is the Aztecs', 'where the gods were made', and its own is lost.",
  },
  {
    id: 'cuicuilco',
    at: [-99.18, 19.3],
    names: [{ name: 'Cuicuilco' }],
    spans: [[-800, 150]],
    rank: 2,
    kind: 'city',
    modern: 'Tlalpan, Mexico City',
    note: 'Its round platform, more than 100 metres across, still stands where the lava of Xitle flowed round it.',
  },
  {
    id: 'monte-alban',
    at: [-96.77, 17.04],
    names: [{ name: 'Monte Albán' }],
    spans: [[-500, null]],
    rank: 1,
    kind: 'city',
    modern: 'Monte Albán, Oaxaca, Mexico',
    note: 'The Zapotec capital, built on a levelled mountaintop some 400 metres above the Valley of Oaxaca; at its largest perhaps 25,000 people lived here.',
  },
  {
    id: 'newark-earthworks',
    at: [-82.44, 40.05],
    names: [{ name: 'Newark Earthworks' }],
    spans: [[1, 500]],
    rank: 2,
    kind: 'sanctuary',
    modern: 'Newark, Ohio, United States',
    note: 'The largest set of geometric earthworks in the world, with an Octagon lined up on the 18.6-year cycle of the rising and setting moon.',
  },
  {
    id: 'chavin-de-huantar',
    at: [-77.18, -9.59],
    names: [{ name: 'Chavín de Huántar' }],
    spans: [[-1000, -200]],
    rank: 2,
    kind: 'sanctuary',
    modern: 'Chavín de Huántar, Áncash, Peru',
    note: 'Inside the temple, dark stone galleries lead to the Lanzón, a carved granite shaft of a fanged god about 4.5 metres tall that few people would ever have seen.',
  },
  {
    id: 'cahuachi',
    at: [-75.12, -14.82],
    names: [{ name: 'Cahuachi' }],
    spans: [[-100, 450]],
    rank: 2,
    kind: 'sanctuary',
    modern: 'near Nazca, Ica, Peru',
    note: 'Some forty adobe mounds on the Nazca river where people gathered for festivals and offerings; Helaine Silverman found few signs of anyone living here all year.',
  },
  {
    id: 'huacas-de-moche',
    at: [-78.99, -8.13],
    names: [{ name: 'Huacas de Moche' }],
    spans: [[100, null]],
    rank: 1,
    kind: 'city',
    modern: 'Moche, near Trujillo, Peru',
    note: 'The Huaca del Sol and the Huaca de la Luna, with a town of potters and craftsmen between them; in 1602 Spanish treasure seekers turned the river against the Huaca del Sol and washed much of it away.',
  },
  {
    id: 'sipan',
    at: [-79.6, -6.8],
    names: [{ name: 'Sipán' }],
    spans: [[100, null]],
    rank: 2,
    kind: 'site',
    modern: 'Huaca Rajada, Lambayeque, Peru',
    note: 'In 1987 Walter Alva excavated the untouched tomb of a Moche lord here, buried around 250 CE in gold and silver with attendants, llamas and a dog.',
  },
  {
    id: 'tiwanaku',
    at: [-68.67, -16.55],
    names: [{ name: 'Tiwanaku' }],
    // Marsh's Bayesian models of the radiocarbon dates put the founding in the 2nd century
    // CE (about 110 in 2012, about 180 in 2023), later than the older guess of a few
    // centuries BCE
    spans: [[150, null]],
    rank: 1,
    kind: 'city',
    modern: 'Tiahuanaco, La Paz, Bolivia',
    note: 'At 3,850 metres, near Lake Titicaca, with the Kalasasaya platform and a sunken court whose walls are set with carved stone heads.',
  },
  {
    id: 'teouma',
    at: [168.4, -17.77],
    names: [{ name: 'Teouma' }],
    spans: [[-1000, -800]],
    rank: 3,
    kind: 'site',
    modern: 'Teouma Bay, Efate, Vanuatu',
    note: 'The oldest cemetery in the remote Pacific, found in 2003, where many of the dead had their skulls taken away after burial and one skull was laid in a Lapita pot.',
  },
  {
    id: 'mulifanua',
    at: [-172.03, -13.83],
    names: [{ name: 'Mulifanua' }],
    spans: [[-800, -500]],
    rank: 3,
    kind: 'site',
    modern: 'Mulifanua, Upolu, Samoa',
    note: "Samoa's only known Lapita village, found in 1973 when a ferry berth was dredged; the land has sunk since, and the site now lies under the lagoon.",
  },
  {
    id: 'kuk-swamp',
    at: [144.33, -5.78],
    names: [{ name: 'Kuk Swamp' }],
    rank: 3,
    kind: 'site',
    modern: 'near Mount Hagen, Papua New Guinea',
    note: 'People were growing taro and bananas on planting mounds here nearly 7,000 years ago, and later dug ditches to drain the swamp; it is one of the few places on Earth where farming began on its own.',
  },
  {
    id: 'budj-bim',
    at: [141.85, -38.07],
    names: [{ name: 'Budj Bim' }],
    rank: 3,
    kind: 'site',
    modern: 'Lake Condah, Victoria, Australia',
    note: 'The Gunditjmara built stone channels, weirs and ponds in the lava flows here to trap and keep eels; parts of the system are about 6,600 years old.',
  },
];

export const checks: WorldCheck[] = [
  { year: -900, at: [-94.04, 18.1], expect: 'olmec', why: 'La Venta, the leading Olmec centre after San Lorenzo' },
  { year: -300, at: [-94.04, 18.1], expect: null, why: 'La Venta after its abandonment, when the eastern Olmec country lay nearly empty' },
  { year: -200, at: [-51.1, 69.2], expect: 'dorset', why: 'the Disko Bay coast by Ilulissat, where Early Dorset sites in Greenland are thickest' },
  { year: 400, at: [-89.62, 17.22], expect: 'maya', why: "Tikal a generation after Siyaj K'ak' arrived" },
  { year: -50, at: [-99.18, 19.3], expect: 'cuicuilco', why: 'Cuicuilco while Teotihuacan was still growing' },
  { year: 300, at: [-57.39, 50.72], expect: 'dorset', why: "Phillip's Garden at Port au Choix, the largest Dorset site in Newfoundland" },
  { year: 300, at: [-99.18, 19.3], expect: 'teotihuacan', why: 'the southern Basin after Cuicuilco faded' },
  { year: 50, at: [-96.96, 17.8], expect: 'zapotec', why: 'Cuicatlán, in the Cañada that Monte Albán held in period II' },
  { year: -300, at: [-77.18, -9.59], expect: 'chavin', why: "Chavín de Huántar in Burger's Janabarriu phase" },
  { year: 450, at: [-78.99, -8.13], expect: 'moche', why: 'the Huacas de Moche, seat of the southern Moche' },
  { year: -300, at: [-61.06, 14.83], expect: null, why: 'Vivé on Martinique, before Saladoid villages reached the Windward Islands' },
  { year: 550, at: [-68.67, -16.55], expect: 'tiwanaku', why: 'Tiwanaku as it became the power of the lake basin' },
  { year: 200, at: [-82.44, 40.05], expect: 'hopewell', why: 'the Newark Earthworks, built by Ohio Hopewell communities' },
  { year: -850, at: [-175.2, -21.15], expect: 'lapita', why: 'Tongatapu, settled around 890 BCE' },
  { year: 200, at: [168.4, -17.77], expect: 'melanesians', why: 'Efate after the Lapita era' },
  { year: -600, at: [-90.06, 16.51], expect: 'early-maya', why: 'Ceibal in the Middle Preclassic, before there were Maya kings to see' },
  { year: -300, at: [-89.92, 17.75], expect: 'maya', why: 'El Mirador in the Late Preclassic' },
  { year: -900, at: [-78.92, -8.03], expect: 'cupisnique', why: 'Caballo Muerto and Huaca de los Reyes in the Moche valley' },
  { year: 260, at: [-68.67, -16.55], expect: 'titicaca-late-formative', why: 'Tiwanaku while it was still one Late Formative centre among several' },
  { year: -500, at: [144.79, 13.45], expect: 'micronesians', why: 'Guam, settled with the rest of the Marianas by about 1500 BCE' },
  { year: -300, at: [158.22, 6.88], expect: null, why: 'Pohnpei before its first settlers' },
  { year: 400, at: [158.22, 6.88], expect: 'micronesians', why: 'Pohnpei after its settlement around the turn of the era' },
];
