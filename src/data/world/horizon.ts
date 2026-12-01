// how far the Mediterranean world could see, zone by zone, and from when. rules in
// docs/content/WORLD.md. zones may overlap; what counts is the union of the zones known
// in a given year. the never-known zones at the end only make sure every point has a name

import type { HorizonZone } from './types';

export const zones: HorizonZone[] = [
  // the Mediterranean and the Near East
  {
    id: "oikoumene-core",
    name: "the Oikoumene",
    gloss: "the Aegean, Anatolia, the Levant, Egypt and Mesopotamia",
    knownFrom: -1000,
    how: "This was home ground: Greek, Phoenician and Egyptian sailors, merchants and armies had moved through these lands for centuries before anyone wrote a geography of them. Mesopotamia belongs here because the cities of the Levant had traded with it, and been invaded from it, since the Bronze Age.",
    source: "Homer, Iliad and Odyssey",
    rings: [
      [
        [19.3, 40.35], [20, 40.2], [20.7, 40.5], [21.4, 40.9], [22.4, 41.1], [23.3, 41.25],
        [24.4, 41.3], [25.4, 41.2], [26.3, 41.05], [27.2, 41.15], [28.2, 41.3], [29.05, 41.25],
        [29.4, 41.05], [30.5, 40.9], [31.5, 41], [32.5, 41.2], [33.5, 41.35], [34.5, 41.4],
        [35.5, 41.15], [36.5, 40.95], [37.5, 40.75], [38.5, 40.6], [39.5, 40.55], [40.5, 40.7],
        [41.4, 41.1], [41.3, 39.6], [41, 38.6], [41.4, 38.35], [42.5, 38.1], [43.5, 37.85],
        [44.4, 37.3], [45, 36.95], [45.4, 36.3], [46, 35.8], [46.8, 35.65], [47.35, 35.35],
        [47.75, 34.9], [48.1, 34.2], [47.9, 33.4], [47.3, 33.15], [46.9, 32.5], [47.4, 31.65],
        [47.9, 30.9], [48.45, 30.25], [48.75, 29.75], [48.3, 28.3], [47.7, 29], [46.5, 29.5],
        [45, 30.2], [43, 30.6], [41, 31.2], [39, 31.5], [37.6, 30.6], [36.4, 29.8], [35.6, 29.6],
        [35.9, 28.6], [35.9, 27.6], [35, 27.5], [34, 27.3], [33.3, 27.2], [33.6, 26], [34.3, 25],
        [34.7, 24], [33.5, 24], [32.5, 24], [31, 23.7], [29.5, 23.5], [28, 24.5], [26, 26.5],
        [25.2, 28], [24.2, 29.5], [23.4, 31.2], [23.25, 32.15], [23.3, 33.1], [21.5, 33.35],
        [19, 33.2], [19, 36], [19.2, 38.5],
      ],
    ],
  },
  {
    id: "ararat",
    name: "Ararat",
    gloss: "the Armenian highlands, from Lake Van to Lake Sevan and Karabakh",
    knownFrom: -681,
    how: "Assyrian kings fought the kingdom of Urartu for two centuries, and their annals are full of it, but the first word of it on the Mediterranean side is the Bible's: in 681 BCE the sons who murdered Sennacherib fled to the land of Ararat.",
    source: "2 Kings 19:37; Isaiah 37:38",
    rings: [
      [
        [41.4, 41.1], [42.5, 41.15], [43.5, 41.05], [44.5, 41], [45.5, 40.85], [46.4, 40.3],
        [47.4, 39.6], [47.4, 39.4], [47.1, 39.2], [46.5, 38.9], [46.0, 38.85], [45.6, 38.95],
        [45.3, 39.2], [45.6, 38.25], [45.8, 37.6], [45.6, 37.15], [45, 36.95], [44.4, 37.3],
        [43.5, 37.85], [42.5, 38.1], [41.4, 38.35], [41, 38.6], [41.3, 39.6],
      ],
    ],
  },
  {
    id: "minni",
    name: "Minni",
    gloss: "Azerbaijan south of the Araxes, around Tabriz and Lake Urmia",
    knownFrom: -594,
    how: "Assyrian kings fought and courted the Mannaeans around Lake Urmia for two centuries, and Sargon II campaigned here in 716 BCE. On the Mediterranean side the first to name them is Jeremiah, who about 594 calls on the kingdoms of Ararat, Minni and Ashkenaz to rise against Babylon. The book itself dates the oracle to Zedekiah's fourth year. Many scholars think chapters 50 and 51 were written nearer 550, because they name the Medes as Babylon's destroyers. The zone keeps the book's date, so read it as the earliest the name could have reached the west.",
    source: "Jeremiah 51:27 and 51:59-64",
    rings: [
      [
        [47.4, 39.6], [48.95, 38.8], [48.6, 38.4], [48.9, 37.6], [49.6, 36.95], [49.4, 36.75],
        [48.5, 37.05], [47.75, 37.3], [47.6, 36.6], [47.4, 36.05], [46.5, 36], [46, 35.8],
        [45.4, 36.3], [45, 36.95], [45.6, 37.15], [45.8, 37.6], [45.6, 38.25], [45.3, 39.2],
        [45.6, 38.95], [46.0, 38.85], [46.5, 38.9], [47.1, 39.2], [47.4, 39.4],
      ],
    ],
  },
  {
    id: "media",
    name: "Media",
    gloss: "the central Zagros from Hamadan to Rayy, and the Alborz",
    knownFrom: -716,
    how: "Assyrian armies raided the Medes from the 830s, but word of them reached the Mediterranean side only after 716 BCE, when Sargon II annexed the Median border towns of Harhar and Kishesim and settled deported Israelites in the cities of the Medes, as the Bible remembers.",
    source: "2 Kings 17:6 and 18:11; the annals of Sargon II",
    rings: [
      [
        [49.6, 36.95], [50.6, 36.6], [51.6, 36.3], [52.4, 36.1], [53.5, 36.4], [53.6, 35.5],
        [54, 34.8], [52.4, 34.6], [51.5, 33.6], [50.4, 33], [49.8, 33], [49.3, 33.4], [48.6, 33.55],
        [47.9, 33.4], [48.1, 34.2], [47.75, 34.9], [47.35, 35.35], [46.8, 35.65], [46, 35.8],
        [46.5, 36], [47.4, 36.05], [47.6, 36.6], [47.75, 37.3], [48.5, 37.05], [49.4, 36.75],
      ],
    ],
  },
  {
    id: "elam",
    name: "Elam",
    gloss: "Khuzestan, the valleys behind Susa and the head of the Gulf",
    knownFrom: -701,
    how: "Elam was Babylon's ancient neighbour, so Mesopotamia always knew it. The first word of it from the Mediterranean side comes from Isaiah, writing of the crisis of 701 BCE, who counts the archers of Elam among the armies that threatened Jerusalem. The water off its coast is dated with it: in 694 Sennacherib sent ships built by Syrian craftsmen down to the Gulf, crewed by captive sailors from Tyre, Sidon and Ionia, and they crossed to Nagitu on the Elamite shore.",
    source: "Isaiah 22:6; the annals of Sennacherib",
    rings: [
      [
        [47.9, 33.4], [48.6, 33.55], [49.3, 33.4], [49.8, 33], [50.4, 32], [50.8, 30.8], [51, 29.8],
        [50.6, 29], [50.4, 29.2], [48.6, 29.2], [48.75, 29.75], [48.45, 30.25], [47.9, 30.9],
        [47.4, 31.65], [46.9, 32.5], [47.3, 33.15],
      ],
    ],
  },
  {
    id: "persis",
    name: "Persis",
    gloss: "Fars and the central Iranian plateau",
    knownFrom: -550,
    how: "Cyrus the Persian overthrew the Medes in 550 BCE and took Sardis a few years later, and from then on every Greek in Asia knew where the Persians came from.",
    source: "Herodotus, Histories 1.125-130",
    rings: [
      [
        [54, 34.8], [54, 33.5], [54.8, 32], [55.4, 30.5], [55.8, 29], [56.1, 27.8], [56.35, 27.15],
        [54.5, 26.5], [52, 27.3], [50.6, 28.6], [50.6, 29], [51, 29.8], [50.8, 30.8], [50.4, 32],
        [49.8, 33], [50.4, 33], [51.5, 33.6], [52.4, 34.6],
      ],
    ],
  },
  {
    id: "sinus-persicus",
    name: "the Sinus Persicus",
    gloss: "the Persian Gulf beyond its head",
    knownFrom: -324,
    how: "Nearchus brought Alexander's fleet up the Persian shore of the Gulf to the mouth of the Euphrates early in 324 BCE. Alexander then sent ships down the other side: Archias reached Tylos, Bahrain, and Androsthenes of Thasos sailed on down the Arabian shore.",
    source: "Arrian, Indica 37-42, and Anabasis 7.20.7-8; Androsthenes, via Theophrastus and Strabo 16.3",
    rings: [
      [
        [56.35, 27.15], [56.6, 26.55], [56.35, 26.2], [55.9, 25.5], [55, 24.6], [53.5, 24],
        [52, 24.1], [51.2, 24.5], [50.7, 24.8], [50.3, 25.6], [49.8, 26.4], [49, 27.4], [48.3, 28.3],
        [48.75, 29.75], [48.9, 30], [49.2, 30.35], [49.7, 30.2], [50.15, 30.05], [50.5, 29.6],
        [50.6, 29], [50.6, 28.6], [52, 27.3], [54.5, 26.5],
      ],
    ],
  },
  {
    id: "hesperia",
    name: "Hesperia",
    gloss: "Italy, Sicily, Sardinia and the seas between them",
    knownFrom: -1000,
    how: "Mycenaean traders had already reached Sicily and southern Italy, and Phoenician ships were calling at Sardinia by the ninth century. Greeks gave the region its name, the Western Land.",
    source: "Homer, Odyssey",
    rings: [
      [
        [19.3, 40.35], [19.2, 41], [19.1, 41.8], [18.4, 42.3], [17.4, 42.75], [16.4, 43.25],
        [15.6, 43.6], [14.9, 44.2], [14.3, 44.6], [13.6, 44.9], [13.45, 45.3], [13.6, 45.75],
        [13.3, 46.15], [12.4, 46.05], [11.5, 45.85], [10.7, 45.65], [10, 45.75], [9.2, 45.85],
        [8.4, 45.85], [7.6, 45.45], [7.25, 44.9], [7.5, 44.35], [7.65, 43.95], [7.55, 43.78],
        [7.8, 42.8], [8, 41.6], [7.8, 40.2], [7.9, 38.7], [8.75, 36.95], [9.8, 37.6], [11.2, 37.4],
        [11.4, 36.4], [11.4, 35.5], [11.6, 34.6], [11.9, 33.7], [14.5, 33.5], [19, 33.2], [19, 36],
        [19.2, 38.5],
      ],
    ],
  },
  {
    id: "africa",
    name: "Africa",
    gloss: "Tunisia, from Cape Bon to the Gulf of Gab\u00e8s",
    knownFrom: -900,
    how: "Roman writers put the founding of Utica around 1100 BCE, but the earliest finds there are from about 900, and that is most likely when Phoenicians from Tyre settled it. They founded Carthage nearby, in 814 by the usual reckoning, and through Carthage this became one of the best-known shores of the sea.",
    source: "L\u00f3pez Castro, Ferjaoui, Mederos Mart\u00edn et al., Trabajos de Prehistoria 73 (2016), for Utica; Pliny, Natural History 16.216, and Velleius Paterculus 1.2.3, for the traditional date; Timaeus, via Dionysius of Halicarnassus 1.74, for Carthage",
    rings: [
      [
        [8.75, 36.95], [8.45, 36.3], [8.3, 35.4], [8.15, 34.5], [8, 33.9], [9, 33.6], [10.2, 33.05],
        [11.25, 32.35], [11.55, 33.15], [11.9, 33.7], [11.6, 34.6], [11.4, 35.5], [11.4, 36.4],
        [11.2, 37.4], [9.8, 37.6],
      ],
    ],
  },
  {
    id: "sinus-arabicus",
    name: "the Sinus Arabicus",
    gloss: "the Red Sea",
    knownFrom: -1000,
    how: "Egyptian fleets had sailed it to the land of Punt for a thousand years, and Hebrew tradition remembers Phoenician crews sailing for Solomon from its northern tip. Greeks later learned it through Egypt and called it the Arabian Gulf.",
    source: "Herodotus, Histories 2.11",
    rings: [
      [
        [35.9, 27.6], [35, 27.5], [34, 27.3], [33.3, 27.2], [33.6, 26], [34.3, 25], [34.7, 24],
        [35.4, 22.6], [36, 21], [36.7, 19], [37.2, 17.2], [38.6, 15.6], [39.4, 15], [40.4, 14],
        [41.5, 13], [43.1, 12.3], [43.45, 12.65], [43.55, 12.85], [43.4, 13.8], [43.1, 14.8],
        [42.7, 16], [42.1, 17.4], [41.4, 18.8], [40.6, 20.2], [39.9, 21.6], [39.4, 22.8],
        [38.5, 24.2], [37.5, 25.2], [36.6, 26.5],
      ],
    ],
  },
  {
    id: "aethiopia",
    name: "Aethiopia",
    gloss: "Nubia and the middle Nile in Sudan",
    knownFrom: -1000,
    how: "Egypt had traded with and ruled the kingdom of Kush for centuries, and Greeks heard of its people, the Aethiopians or \"burnt faces\", through Egypt.",
    source: "Homer, then Herodotus, Histories book 2",
    rings: [
      [
        [29.5, 23.5], [29.5, 19], [31, 15.2], [33, 14.6], [34.5, 14.2], [35.8, 14.3], [36.5, 15.5],
        [37.2, 17.2], [36.7, 19], [36, 21], [35.4, 22.6], [34.7, 24], [33.5, 24], [32.5, 24],
        [31, 23.7],
      ],
    ],
  },
  {
    id: "tartessos",
    name: "Tartessos",
    gloss: "southern Spain and the coast of Algeria",
    knownFrom: -900,
    how: "Phoenicians from Tyre came for the silver of southern Spain and founded Gadir (C\u00e1diz) on the way. Greeks heard of the rich kingdom of Tartessos from them, and later from a Samian captain blown there by a storm.",
    source: "Herodotus, Histories 1.163 and 4.152",
    rings: [
      [
        [-9.35, 38.7], [-9, 37.95], [-8.97, 37], [-7.5, 36.95], [-6.4, 36.6], [-6, 36],
        [-6.15, 35.45], [-6.85, 34.05], [-6.35, 34.4], [-5.8, 35.1], [-5.3, 34.95], [-4.3, 34.75],
        [-3, 34.7], [-1.9, 34.7], [-0.5, 35.3], [0.9, 35.75], [2.3, 36.15], [3.6, 36.3], [5, 36.25],
        [6.3, 36.45], [7.5, 36.45], [8.75, 36.95], [7.9, 38.7], [6, 38.55], [3, 38.3], [0.5, 38],
        [-0.75, 37.6], [-1.1, 37.95], [-1.8, 38.15], [-2.6, 38.35], [-3.8, 38.35], [-5.2, 38.2],
        [-6.3, 38.05], [-7.3, 38.05], [-8.2, 38.45], [-8.9, 38.75],
      ],
    ],
  },
  {
    id: "ocean-beyond-gades",
    name: "the Ocean beyond the Pillars",
    gloss: "the Atlantic off the Strait of Gibraltar",
    knownFrom: -900,
    how: "Phoenician ships based at Gadir worked the Atlantic coasts of Spain and Morocco for fish, silver and trade, so the Ocean just past the Pillars of Heracles was known water to them.",
    source: "Herodotus, Histories 4.152",
    rings: [
      [
        [-9.35, 38.7], [-11.5, 38.75], [-12.5, 37], [-12, 34.5], [-9, 34], [-6.85, 34.05],
        [-6.15, 35.45], [-6, 36], [-6.4, 36.6], [-7.5, 36.95], [-8.97, 37], [-9, 37.95],
      ],
    ],
  },
  {
    id: "cyrenaica-syrtes",
    name: "Cyrenaica and the Syrtes",
    gloss: "eastern Libya and the Gulf of Sidra",
    knownFrom: -631,
    how: "Settlers from the island of Thera founded Cyrene around 631 BCE, and from there Greeks came to know the coast and its shoals, the dreaded Syrtes.",
    source: "Herodotus, Histories book 4",
    rings: [
      [
        [11.25, 32.35], [11.55, 33.15], [11.9, 33.7], [14.5, 33.5], [19, 33.2], [21.5, 33.35],
        [23.3, 33.1], [23.25, 32.15], [23.4, 31.2], [22, 30.6], [20.5, 30], [19, 30.1], [17, 30.6],
        [15.5, 31], [14, 31.4], [12.5, 31.7],
      ],
    ],
  },
  {
    id: "contestania",
    name: "Contestania",
    gloss: "the coast of Alicante and the mouth of the Segura",
    knownFrom: -750,
    how: "Phoenician traders founded a port town at La Fonteta, at the mouth of the Segura, in the later eighth century BCE, and traded with the Iberians up the valley for silver and other metals.",
    source: "Gonz\u00e1lez Prats (ed.), La Fonteta: excavaciones de 1996-2002 en la colonia fenicia de la actual desembocadura del r\u00edo Segura (2011, 2014); Aubet, The Phoenicians and the West",
    rings: [
      [
        [-0.75, 37.6], [-1.1, 37.95], [-1, 38.4], [-0.6, 38.9], [0.1, 39], [0.6, 38.75], [0.5, 38],
      ],
    ],
  },
  {
    id: "pityussae",
    name: "the Pityussae",
    gloss: "Ibiza and Formentera",
    knownFrom: -654,
    how: "Phoenicians settled Ebusus on Ibiza around 650 BCE. Diodorus puts it in 654, a hundred and sixty years after Carthage, though archaeologists think the first settlers came from the Phoenician towns of southern Spain.",
    source: "Diodorus Siculus 5.16",
    rings: [
      [
        [0.9, 39.25], [1.75, 39.25], [1.8, 38.55], [1.2, 38.55],
      ],
    ],
  },
  {
    id: "iberia",
    name: "Iberia",
    gloss: "the Catalan and Valencian coast, Majorca and Minorca",
    knownFrom: -600,
    how: "Greeks from Phocaea, sailing out of their new colony at Massalia, traded down this coast and founded Emporion soon after 600 BCE.",
    source: "Hecataeus, Periegesis, via Stephanus of Byzantium",
    rings: [
      [
        [2.4, 42.45], [2.9, 42.45], [3.17, 42.44], [5.5, 42], [8, 41.6], [7.8, 40.2], [7.9, 38.7],
        [6, 38.55], [3, 38.3], [0.5, 38], [-0.75, 37.6], [-1.1, 37.95], [-1, 38.4], [-0.6, 38.9],
        [-0.5, 39.6], [-0.1, 40.3], [0.5, 40.9], [1.4, 41.5], [2.3, 41.9],
      ],
    ],
  },
  {
    id: "celtica",
    name: "Keltike",
    gloss: "Provence and the Gulf of Lion",
    knownFrom: -600,
    how: "Phocaean Greeks founded Massalia (Marseille) around 600 BCE, and through it Greeks first met the Celts and Ligurians of the Rh\u00f4ne country.",
    source: "Hecataeus, Periegesis, via Stephanus of Byzantium",
    rings: [
      [
        [7.55, 43.78], [6.9, 43.75], [6.2, 43.85], [5.8, 44.3], [5.6, 44.9], [5.7, 45.4],
        [5.9, 45.85], [5.2, 46], [4.6, 46.05], [4.1, 45.7], [3.9, 45], [3.5, 44.4], [3, 43.9],
        [2.2, 43.5], [1.8, 43.05], [1.9, 42.6], [2.4, 42.45], [2.9, 42.45], [3.17, 42.44], [5.5, 42],
        [8, 41.6], [7.8, 42.8],
      ],
    ],
  },

  // Europe
  {
    id: "thrace-illyria",
    name: "Thrace and Illyria",
    gloss: "the Balkans, from the Adriatic to the Black Sea",
    knownFrom: -700,
    how: "Greek colonies ringed the coasts by the early seventh century, Corcyra and Epidamnus on the Adriatic and Thasos and its mainland outposts in the north Aegean, trading inland for timber, slaves and gold. The zone gives the whole interior the coast's date, which is generous for the high country of the Lim valley and Pljevlja: their people, the Autariatae, only come into the record in the fourth century.",
    source: "Homer, Iliad; Archilochus",
    rings: [
      [
        [19.3, 40.35], [19.2, 41], [19.1, 41.8], [18.4, 42.3], [17.4, 42.75], [16.4, 43.25],
        [15.6, 43.6], [14.9, 44.2], [14.3, 44.6], [13.6, 44.9], [13.45, 45.3], [13.6, 45.75],
        [14, 45.55], [14.5, 45.75], [15, 45.4], [15.6, 45], [16.3, 44.6], [17.2, 44.2], [18, 43.8],
        [18.8, 43.4], [19.5, 43.45], [20.3, 43.4], [20.2, 43.2], [20.3, 42.75], [20.6, 42.6],
        [21.5, 42.4], [22, 43], [22.2, 43.9], [22.6, 44.5], [23, 43.95], [24, 43.7], [25.3, 43.6],
        [26, 43.85], [27.25, 44.1], [27.95, 44.4], [27.95, 44.9], [28.2, 45.45], [28.8, 45.35],
        [29.75, 45.3], [29.4, 44.6], [28.9, 44], [28.6, 43.2], [28.05, 42.6], [28, 42], [28.5, 41.5],
        [29.05, 41.25], [28.2, 41.3], [27.2, 41.15], [26.3, 41.05], [25.4, 41.2], [24.4, 41.3],
        [23.3, 41.25], [22.4, 41.1], [21.4, 40.9], [20.7, 40.5], [20, 40.2],
      ],
    ],
  },
  {
    id: "triballian-plain",
    name: "the Triballian plain",
    gloss: "the Morava valley in Serbia",
    knownFrom: -440,
    how: "Herodotus knew of the Angros, a river that runs north out of Illyria into the Triballian plain and on into the Brongos, which flows into the Danube. The Brongos is most likely the Morava.",
    source: "Herodotus, Histories 4.49",
    rings: [
      [
        [21.2, 44.8], [22.6, 44.5], [22.2, 43.9], [22, 43], [21.3, 43.35], [20.6, 43.4], [21, 44.3],
      ],
    ],
  },
  {
    id: "dardania",
    name: "Dardania",
    gloss: "Kosovo, the Skopje basin and the upper Ibar and Toplica",
    knownFrom: -279,
    how: "In 279 BCE, with the Gauls coming south, a king of the Dardani offered Ptolemy Keraunos of Macedon 20,000 men, and Ptolemy turned him down. Pompeius Trogus told the story and Justin kept it. From the 230s Polybius follows the Dardani raiding Macedon from their upland basins.",
    source: "Justin, Epitome of Trogus 24.4; Polybius, Histories 2.6 and 4.66; Livy 31.28",
    rings: [
      [
        [20.2, 43.2], [20.15, 42.75], [20.35, 42.4], [20.6, 42.1], [21, 42.05], [21.6, 41.9],
        [21.9, 42.3], [22, 43], [21.3, 43.35], [20.6, 43.4], [20.3, 43.4],
      ],
    ],
  },
  {
    id: "scordisci",
    name: "the land of the Scordisci",
    gloss: "the lower Sava, Belgrade and the \u0160umadija hills",
    knownFrom: -179,
    how: "In 179 BCE Philip V of Macedon planned to send the Bastarnae through the country of the Scordisci, where the Sava meets the Danube, against the Dardani. Livy tells it from Polybius, and it's our first sight of the Celts settled there.",
    source: "Livy 40.57-58, following Polybius",
    rings: [
      [
        [19.4, 45.15], [20.3, 45.25], [21.2, 44.8], [21, 44.3], [20.6, 43.4], [20.3, 43.4],
        [19.5, 43.45], [19.4, 43.8], [19.3, 44.3], [19.2, 44.6],
      ],
    ],
  },
  {
    id: "pontus-euxinus",
    name: "the Pontus Euxinus",
    gloss: "the Black Sea",
    knownFrom: -700,
    how: "Milesian colonists settled Sinope, Istros and other harbors around the sea in the seventh century, turning a sea of sailors' legends into a busy Greek trading lake.",
    source: "Herodotus, Histories book 4",
    rings: [
      [
        [29.05, 41.25], [29.4, 41.05], [30.5, 40.9], [31.5, 41], [32.5, 41.2], [33.5, 41.35],
        [34.5, 41.4], [35.5, 41.15], [36.5, 40.95], [37.5, 40.75], [38.5, 40.6], [39.5, 40.55],
        [40.5, 40.7], [41.4, 41.1], [41.55, 41.55], [41.45, 42.1], [41, 42.75], [40, 43.4], [39, 44],
        [38, 44.55], [37.3, 44.85], [36.6, 45.1], [36.6, 45.4], [37.4, 45.35], [38, 45.7],
        [38.2, 46.05], [38.4, 46.1], [38.6, 46.75], [39.4, 47.15], [38.5, 47], [37.5, 46.95],
        [36, 46.6], [35.3, 46.25], [35.4, 45.35], [35.3, 44.95], [34.4, 44.45], [33.5, 44.35],
        [32.4, 45.3], [31.5, 46.4], [30.8, 46.4], [30.2, 45.85], [29.75, 45.3], [29.4, 44.6],
        [28.9, 44], [28.6, 43.2], [28.05, 42.6], [28, 42], [28.5, 41.5],
      ],
    ],
  },
  {
    id: "cimmerian-bosporus",
    name: "the Cimmerian Bosporus",
    gloss: "the Taman peninsula and the Sindic harbour, on the Asian side of the Kerch strait",
    knownFrom: -580,
    how: "Greek settlers founded Kepoi and Hermonassa on the Taman side of the strait in the 580s and 570s BCE, and Teos founded Phanagoria about 543. Later in the century Greeks settled at the Sindic harbour, Anapa, which became Gorgippia. The sea around it was sailed earlier, but the land is dated from the first of those towns.",
    source: "Pseudo-Scymnus 886; Strabo, Geography 11.2.10",
    rings: [
      [
        [36.6, 45.1], [37, 44.96], [37.3, 44.85], [37.45, 44.85], [37.6, 45.05], [37.55, 45.3],
        [37.4, 45.35], [36.6, 45.4],
      ],
    ],
  },
  {
    id: "colchis",
    name: "Colchis",
    gloss: "Georgia, Armenia and the Caucasus",
    knownFrom: -750,
    how: "Greeks knew Colchis early as the goal of Jason's Argo, and the Assyrian wars against Urartu made the Armenian highlands known across the Near East in the eighth century. Milesian traders at Phasis later saw it for themselves.",
    source: "Hesiod, Theogony (the Phasis); Herodotus, Histories books 1 and 2",
    rings: [
      [
        [41.4, 41.1], [41.55, 41.55], [41.45, 42.1], [41, 42.75], [40, 43.4], [39, 44], [38, 44.55],
        [37.3, 44.85], [38.2, 44.95], [39, 44.6], [40.5, 44.4], [42, 43.9], [43.5, 43.6], [45, 43.4],
        [46.5, 43.1], [47.55, 43], [48.2, 42.1], [48.9, 41.4], [49.6, 40.7], [50.4, 40.4],
        [49.5, 40], [49.3, 39.3], [48.95, 38.8], [47.4, 39.6], [46.4, 40.3], [45.5, 40.85],
        [44.5, 41], [43.5, 41.05], [42.5, 41.15],
      ],
    ],
  },
  {
    id: "scythia",
    name: "Scythia",
    gloss: "the Ukrainian steppe north of the Black Sea",
    knownFrom: -650,
    how: "Milesian Greeks settled at Berezan and Olbia, near the mouths of the Dnieper and Bug, in the mid-seventh century and traded grain and goods with the Scythian horsemen of the steppe.",
    source: "Hesiod (via Strabo); Herodotus, Histories book 4",
    rings: [
      [
        [29.75, 45.3], [30.2, 45.85], [30.8, 46.4], [31.5, 46.4], [32.4, 45.3], [33.5, 44.35],
        [34.4, 44.45], [35.3, 44.95], [35.4, 45.35], [35.3, 46.25], [36, 46.6], [37.5, 46.95],
        [38.5, 47], [39.4, 47.15], [40.5, 47.4], [41.2, 48], [41, 49.9], [38.5, 49.8], [36, 49.3],
        [33.5, 48.8], [31, 48.3], [29.5, 47.6], [29.3, 47], [28.9, 46.4], [28.5, 45.9],
        [28.2, 45.45], [28.8, 45.35],
      ],
    ],
  },
  {
    id: "alpes",
    name: "the Alpes",
    gloss: "the Alps and the lands just north of them",
    knownFrom: -500,
    how: "Etruscan and Massaliot traders carried wine and bronze over the passes to the Celts, so the Greeks heard of the mountains secondhand. Herodotus garbled them into a river called Alpis.",
    source: "Herodotus, Histories 4.49; Polybius, Histories book 3",
    rings: [
      [
        [13.6, 45.75], [13.3, 46.15], [12.4, 46.05], [11.5, 45.85], [10.7, 45.65], [10, 45.75],
        [9.2, 45.85], [8.4, 45.85], [7.6, 45.45], [7.25, 44.9], [7.5, 44.35], [7.65, 43.95],
        [7.55, 43.78], [6.9, 43.75], [6.2, 43.85], [5.8, 44.3], [5.6, 44.9], [5.7, 45.4],
        [5.9, 45.85], [6.2, 46.2], [6.85, 46.45], [7.5, 46.75], [8.3, 46.95], [9, 47.2],
        [9.5, 47.55], [10.3, 47.6], [11, 47.65], [12.2, 47.8], [12.9, 48], [13.45, 48.55],
        [14.3, 48.35], [15.6, 48.4], [16, 48.3], [16.6, 48.15], [16.3, 47.8], [16.1, 47.2],
        [15.6, 46.6], [15, 46.25], [14.5, 45.75], [14, 45.55],
      ],
    ],
  },
  {
    id: "dacia",
    name: "Dacia",
    gloss: "Romania and the lower Danube plain",
    knownFrom: -440,
    how: "Greek cities on the Black Sea coast traded with the Getae, and Darius's march across the Danube in 513 BCE brought more reports. Herodotus gathered them and named the Danube's northern tributaries.",
    source: "Herodotus, Histories book 4",
    rings: [
      [
        [22.6, 49.05], [23.5, 48.8], [24.8, 48.3], [26, 48.3], [27.5, 48.4], [28.7, 48],
        [29.5, 47.6], [29.3, 47], [28.9, 46.4], [28.5, 45.9], [28.2, 45.45], [27.95, 44.9],
        [27.95, 44.4], [27.25, 44.1], [26, 43.85], [25.3, 43.6], [24, 43.7], [23, 43.95],
        [22.6, 44.5], [21.2, 44.8], [20.3, 45.25], [20.15, 46.3], [20.2, 47.1], [20.6, 47.6],
        [21.4, 48.1], [22.3, 48.25],
      ],
    ],
  },
  {
    id: "sindike",
    name: "Sindike",
    gloss: "the Kuban valley, behind the Taman peninsula",
    knownFrom: -440,
    how: "Greeks on the Taman peninsula traded up the Kuban with the Sindi and the Maeotians from the sixth century BCE, but the first writer we can read who names the country is Herodotus. He knows the Sindi, and he measures the breadth of the Black Sea from Sindike across to Themiscyra.",
    source: "Herodotus, Histories 4.28 and 4.86",
    rings: [
      [
        [37.45, 44.85], [37.6, 45.05], [37.55, 45.3], [37.4, 45.35], [38, 45.7], [38.2, 46.05],
        [38.4, 46.1], [38.5, 45.5], [39.2, 45.45], [39.5, 45.1], [39.3, 44.75], [39, 44.6],
        [38.2, 44.95],
      ],
    ],
  },
  {
    id: "sarmatia",
    name: "Sarmatia",
    gloss: "the steppe from the Don to the Urals",
    knownFrom: -440,
    how: "Herodotus collected traders' accounts of a route running east past the Don, through the Sauromatae and Budini to the bald Argippaei at the foot of high mountains.",
    source: "Herodotus, Histories book 4",
    rings: [
      [
        [24, 54.4], [30, 54.6], [36, 54.5], [42, 54.4], [48, 54.5], [54, 54.5], [59, 54.5],
        [59.5, 52], [58.6, 51.2], [55.1, 51.6], [51.6, 51.1], [51.5, 49.5], [51.8, 48],
        [51.9, 47.05], [51, 46.75], [49.5, 46.4], [48.5, 46], [47.6, 45.3], [47.4, 44.4],
        [47.55, 43], [46.5, 43.1], [45, 43.4], [43.5, 43.6], [42, 43.9], [40.5, 44.4], [39, 44.6],
        [38.2, 44.95], [37.3, 44.85], [38, 45.15], [38.5, 45.5], [38.4, 46.1], [38.6, 46.75],
        [39.4, 47.15], [40.5, 47.4], [41.2, 48], [41, 49.9], [38.5, 49.8], [36, 49.3], [33.5, 48.8],
        [31, 48.3], [29.5, 47.6], [28.7, 48], [27.5, 48.4], [26, 48.3], [24.8, 48.3], [23.5, 48.8],
        [22.6, 49.05], [23.5, 50], [24, 51], [23.6, 52.1], [23.6, 53.4],
      ],
    ],
  },
  {
    id: "caspian",
    name: "the Mare Caspium",
    gloss: "the Caspian Sea",
    knownFrom: -440,
    how: "Herodotus learned that the Caspian was a sea of its own, closed on every side. Later Greeks after Alexander forgot this and made it a gulf of the northern Ocean.",
    source: "Herodotus, Histories 1.202-203",
    rings: [
      [
        [51.9, 47.05], [51, 46.75], [49.5, 46.4], [48.5, 46], [47.6, 45.3], [47.4, 44.4],
        [47.55, 43], [48.2, 42.1], [48.9, 41.4], [49.6, 40.7], [50.4, 40.4], [49.5, 40],
        [49.3, 39.3], [48.95, 38.8], [48.6, 38.4], [48.9, 37.6], [49.6, 36.95], [50.6, 36.6],
        [51.6, 36.3], [52.4, 36.1], [53.5, 36.4], [54, 36.95], [53.85, 37.3], [53.7, 38],
        [53.2, 39.2], [52.5, 39.9], [52.6, 40.6], [52.9, 41.3], [52.6, 41.8], [51.3, 43.1],
        [50.8, 43.8], [50.2, 44.6], [51, 45.1], [52.4, 45.4], [53, 46.5], [52.5, 46.75],
      ],
    ],
  },
  {
    id: "britannia",
    name: "Britannia",
    gloss: "Great Britain",
    knownFrom: -325,
    how: "Pytheas of Massalia sailed around Britain around 325 BCE, measured the sun's height along the way, and described the tin trade of Cornwall.",
    source: "Pytheas, via Strabo, Diodorus and Pliny",
    rings: [
      [
        [-5.8, 49.85], [-4, 50.15], [-1.5, 50.5], [0.8, 50.65], [1.55, 51.15], [1.9, 52.6],
        [0.8, 53.2], [0, 53.8], [-1, 54.8], [-1.8, 56], [-2, 57.2], [-1.6, 57.7], [-2.3, 58.7],
        [-2.6, 59.45], [-3.4, 59.45], [-4.5, 58.7], [-6.5, 58.6], [-7.8, 57.6], [-7.8, 56.7],
        [-6.8, 55.8], [-5.85, 55.3], [-5.3, 54.4], [-5.2, 53.5], [-5, 52.2], [-5.5, 51.6], [-6, 50],
      ],
    ],
  },
  {
    id: "hibernia",
    name: "Hibernia",
    gloss: "Ireland",
    knownFrom: -325,
    how: "Pytheas probably heard of Ierne on his voyage around Britain, and Greek and Roman writers repeated what little he reported.",
    source: "Pytheas, via Strabo",
    rings: [
      [
        [-10.8, 51.3], [-10.6, 52.2], [-10.4, 53.5], [-10.2, 54.4], [-8.8, 55.5], [-7.2, 55.5],
        [-6, 55.35], [-5.4, 54.4], [-5.3, 53.5], [-5.1, 52.2], [-6.3, 51.9], [-8.2, 51.3],
        [-9.8, 51.2],
      ],
    ],
  },
  {
    id: "thule",
    name: "Thule",
    gloss: "the far North Atlantic: Shetland, the Faroes, Iceland or Norway",
    knownFrom: -325,
    how: "Pytheas was told of Thule, six days' sail north of Britain, where the summer night almost vanished. Scholars still argue whether he meant Iceland or the Norwegian coast.",
    source: "Pytheas, via Strabo and Pliny",
    rings: [
      [
        [4.5, 58.5], [4.5, 61.8], [-5, 63.8], [-12, 67.6], [-26, 67.6], [-26, 62.5], [-18, 61.6],
        [-10, 59.6], [-4, 59], [0.5, 59],
      ],
    ],
  },
  {
    id: "oceanus-britannicus",
    name: "the Oceanus Britannicus",
    gloss: "the Bay of Biscay, the Channel and the North Sea",
    knownFrom: -325,
    how: "Pytheas sailed these waters from Brittany to Britain and on toward the amber coasts, the first Greek to see the Atlantic tides for himself.",
    source: "Pytheas, via Strabo and Pliny",
    rings: [
      [
        [-9.35, 38.7], [-9.65, 38.8], [-9.5, 39.4], [-9, 40.3], [-8.95, 41.2], [-9, 41.9],
        [-9.45, 42.9], [-8.6, 43.55], [-7.8, 43.9], [-6, 43.7], [-4.5, 43.6], [-3, 43.55],
        [-1.78, 43.4], [-1.8, 44], [-1.45, 44.7], [-1.35, 45.6], [-1.6, 46.2], [-2.5, 47],
        [-3.3, 47.35], [-4.6, 47.7], [-5, 48.1], [-5.3, 48.55], [-4, 48.9], [-2.8, 48.75],
        [-1.9, 48.85], [-1.75, 49.8], [-0.5, 49.5], [0, 49.6], [1.2, 50.1], [1.5, 50.9],
        [2.3, 51.15], [3.3, 51.5], [4.1, 51.98], [4.55, 52.6], [4.7, 53.15], [5.9, 53.6],
        [7.3, 53.85], [8.55, 53.95], [8.4, 54.6], [8, 55.5], [8, 56.5], [8.4, 57.2], [9.9, 57.75],
        [8.2, 57.9], [7, 58], [4.5, 58.5], [0.5, 59], [-4, 59], [-8.5, 57.5], [-11.5, 54.5],
        [-12, 51], [-11.5, 47], [-12, 43.5], [-11.5, 38.75],
      ],
    ],
  },
  {
    id: "celtiberia",
    name: "Celtiberia",
    gloss: "the high Meseta of inland Spain",
    knownFrom: -220,
    how: "Hannibal campaigned against the Vaccaei and Carpetani on the Meseta in 220 BCE, and the Roman armies that followed him into Spain soon came to know the interior painfully well.",
    source: "Polybius, Histories book 3",
    rings: [
      [
        [-1.6, 43.05], [-0.8, 42.85], [0, 42.75], [0.9, 42.65], [1.9, 42.6], [2.4, 42.45],
        [2.3, 41.9], [1.4, 41.5], [0.5, 40.9], [-0.1, 40.3], [-0.5, 39.6], [-0.6, 38.9], [-1, 38.4],
        [-1.1, 37.95], [-1.8, 38.15], [-2.6, 38.35], [-3.8, 38.35], [-5.2, 38.2], [-6.3, 38.05],
        [-7.3, 38.05], [-8.2, 38.45], [-8.9, 38.75], [-9.35, 38.7], [-8.6, 39.2], [-7.8, 40],
        [-7, 40.6], [-6.5, 41.5], [-6.3, 42.3], [-5.5, 42.75], [-4.5, 42.95], [-3.5, 43],
        [-2.5, 42.95],
      ],
    ],
  },
  {
    id: "gallaecia",
    name: "Gallaecia",
    gloss: "Galicia and northern Portugal",
    knownFrom: -137,
    how: "Decimus Junius Brutus marched north to the Lima River in 137 BCE. His soldiers feared it was the river of forgetfulness and wouldn't cross until he went first.",
    source: "Appian, Iberica; Strabo, Geography book 3",
    rings: [
      [
        [-9.35, 38.7], [-9.65, 38.8], [-9.5, 39.4], [-9, 40.3], [-8.95, 41.2], [-9, 41.9],
        [-9.45, 42.9], [-8.6, 43.55], [-7.8, 43.9], [-6, 43.7], [-4.5, 43.6], [-3, 43.55],
        [-1.78, 43.4], [-1.6, 43.05], [-2.5, 42.95], [-3.5, 43], [-4.5, 42.95], [-5.5, 42.75],
        [-6.3, 42.3], [-6.5, 41.5], [-7, 40.6], [-7.8, 40], [-8.6, 39.2],
      ],
    ],
  },
  {
    id: "armorica",
    name: "Armorica",
    gloss: "Brittany and the lower Loire",
    knownFrom: -325,
    how: "Pytheas sailed round Brittany about 325 BCE and named its western cape Kabaion, the people there the Ostimii, and the island of Ouxisame, Ushant. Polybius knew of Corbilo, a trading town on the Loire whose merchants Scipio once questioned about Britain.",
    source: "Pytheas, via Strabo 1.4.5 and 4.4.1; Polybius, via Strabo 4.2.1",
    rings: [
      [
        [-2.5, 47], [-3.3, 47.35], [-4.6, 47.7], [-5, 48.1], [-5.3, 48.55], [-4, 48.9],
        [-2.8, 48.75], [-1.9, 48.85], [-1.5, 48.5], [-1.2, 48], [-1, 47.45], [-1.3, 47], [-2, 46.9],
      ],
    ],
  },
  {
    id: "gallia-comata",
    name: "Gallia Comata",
    gloss: "France beyond the Roman province",
    knownFrom: -121,
    how: "Rome's victory over the Arverni and Allobroges in 121 BCE opened the Rh\u00f4ne valley to Roman traders, and Posidonius traveled among the Gauls a generation later.",
    source: "Posidonius, via Strabo and Diodorus; Caesar, Gallic War",
    rings: [
      [
        [1.9, 42.6], [0.9, 42.65], [0, 42.75], [-0.8, 42.85], [-1.6, 43.05], [-1.78, 43.4],
        [-1.8, 44], [-1.45, 44.7], [-1.35, 45.6], [-1.6, 46.2], [-2.5, 47], [-3.3, 47.35],
        [-4.6, 47.7], [-5, 48.1], [-5.3, 48.55], [-4, 48.9], [-2.8, 48.75], [-1.9, 48.85],
        [-1.75, 49.8], [-0.5, 49.5], [0, 49.6], [1.2, 50.1], [1.5, 50.9], [2.3, 51.15], [3.3, 51.5],
        [4.1, 51.98], [5, 51.88], [5.9, 51.85], [6.6, 51.66], [6.77, 51.25], [7, 50.9], [7.6, 50.36],
        [8.2, 49.98], [8.4, 49.4], [8.2, 48.9], [7.75, 48.55], [7.55, 47.95], [7.6, 47.55],
        [8.6, 47.65], [9.5, 47.55], [9, 47.2], [8.3, 46.95], [7.5, 46.75], [6.85, 46.45],
        [6.2, 46.2], [5.9, 45.85], [5.2, 46], [4.6, 46.05], [4.1, 45.7], [3.9, 45], [3.5, 44.4],
        [3, 43.9], [2.2, 43.5], [1.8, 43.05],
      ],
    ],
  },
  {
    id: "pannonia",
    name: "Pannonia",
    gloss: "Croatia, western Hungary and the middle Danube",
    knownFrom: -119,
    how: "Roman armies pushed inland from the Adriatic against the Segestani around 119 BCE, the first of many campaigns up the Sava toward the Danube.",
    source: "Appian, Illyrica",
    rings: [
      [
        [16.6, 48.15], [17.2, 48.7], [17.8, 49.2], [18.8, 49.45], [19.8, 49.3], [21, 49.4],
        [22, 49.1], [22.6, 49.05], [22.3, 48.25], [21.4, 48.1], [20.6, 47.6], [20.2, 47.1],
        [20.15, 46.3], [20.3, 45.25], [19.4, 45.15], [19.2, 44.6], [19.3, 44.3], [19.4, 43.8],
        [19.5, 43.45], [19.6, 43.1], [18.8, 43.4], [18, 43.8], [17.2, 44.2], [16.3, 44.6],
        [15.6, 45], [15, 45.4], [14.5, 45.75], [15, 46.25], [15.6, 46.6], [16.1, 47.2], [16.3, 47.8],
      ],
    ],
  },
  {
    id: "germania",
    name: "Germania",
    gloss: "western and southern Germany",
    knownFrom: -55,
    how: "Caesar bridged the Rhine in 55 BCE and spent eighteen days on the far side. His account of the Germans drew on that crossing and on what Gauls and traders told him.",
    source: "Caesar, Gallic War books 4 and 6",
    rings: [
      [
        [4.1, 51.98], [4.55, 52.6], [4.7, 53.15], [5.9, 53.6], [7.3, 53.85], [8.55, 53.95],
        [9.4, 53.6], [10, 53.5], [11, 53.25], [11.75, 52.95], [11.9, 52.4], [11.65, 52.1],
        [12.2, 51.85], [13, 51.55], [13.6, 51.15], [14.15, 50.9], [15, 50.9], [15.6, 50.7],
        [16.4, 50.25], [15.9, 49.6], [15.5, 48.9], [15.6, 48.4], [14.3, 48.35], [13.45, 48.55],
        [12.9, 48], [12.2, 47.8], [11, 47.65], [10.3, 47.6], [9.5, 47.55], [8.6, 47.65],
        [7.6, 47.55], [7.55, 47.95], [7.75, 48.55], [8.2, 48.9], [8.4, 49.4], [8.2, 49.98],
        [7.6, 50.36], [7, 50.9], [6.77, 51.25], [6.6, 51.66], [5.9, 51.85], [5, 51.88],
      ],
    ],
  },
  {
    id: "germania-elbe",
    name: "Germania Magna",
    gloss: "northern Germany to the Elbe and Jutland",
    knownFrom: 5,
    how: "In 5 CE Tiberius led an army to the Elbe while a Roman fleet sailed around the North Sea coast and up the river to meet him.",
    source: "Velleius Paterculus, History 2.106; Augustus, Res Gestae 26",
    rings: [
      [
        [8.55, 53.95], [8.4, 54.6], [8, 55.5], [8, 56.5], [8.4, 57.2], [9.9, 57.75], [10.7, 57.6],
        [10.6, 57.3], [10.45, 56.6], [10.95, 56.4], [10.3, 55.95], [9.8, 55.5], [9.75, 55],
        [10.3, 54.45], [11, 54.2], [12, 54.25], [13, 54.55], [13.7, 54.25], [14.3, 53.95],
        [14.3, 53.3], [14.4, 52.6], [14.7, 52.3], [15, 51.5], [15, 50.9], [14.15, 50.9],
        [13.6, 51.15], [13, 51.55], [12.2, 51.85], [11.65, 52.1], [11.9, 52.4], [11.75, 52.95],
        [11, 53.25], [10, 53.5], [9.4, 53.6],
      ],
    ],
  },
  {
    id: "maroboduus",
    name: "the valley of the Marus",
    gloss: "the Morava valley and the Weinviertel",
    knownFrom: 6,
    how: "In 6 CE Tiberius led an army north from Carnuntum through this country toward Bohemia, where Maroboduus, king of the Marcomanni, had his kingdom, until the great revolt in Illyricum called him back. Velleius Paterculus served on that campaign. The Quadi held this land later.",
    source: "Velleius Paterculus, History 2.108-110; Strabo, Geography 7.1.3; Tacitus, Annals 2.45-46; Tacitus, Annals 2.63, and Pliny, Natural History 4.81, for the Marus",
    rings: [
      [
        [15.6, 48.4], [16, 48.3], [16.6, 48.15], [17.2, 48.7], [17.8, 49.2], [17.6, 49.6],
        [16.6, 49.75], [15.9, 49.6], [15.5, 48.9],
      ],
    ],
  },
  {
    id: "codanus-sinus",
    name: "the Codanus Sinus",
    gloss: "the Kattegat and the western Baltic",
    knownFrom: 5,
    how: "In 5 CE a Roman fleet sailed up the North Sea coast to the tip of Jutland, the Cimbric promontory, and looked out over the waters beyond. Augustus boasted that no Roman had been there before.",
    source: "Augustus, Res Gestae 26; Pomponius Mela, Chorographia book 3",
    rings: [
      [
        [9.9, 57.75], [10.7, 57.6], [10.6, 57.3], [10.45, 56.6], [10.95, 56.4], [10.3, 55.95],
        [9.8, 55.5], [9.75, 55], [10.3, 54.45], [11, 54.2], [12, 54.25], [13, 54.55], [13.7, 54.25],
        [14.3, 53.95], [14.8, 54.5], [15.8, 55.4], [15.6, 56.1], [15.3, 55.95], [14.3, 55.35],
        [13, 55.3], [12.5, 55.65], [12.5, 56.1], [12.25, 56.6], [11.75, 57.4], [11.15, 58.2],
        [10.95, 58.95], [10.6, 58.95], [9.6, 58.7], [8.6, 58.2], [7, 58], [8.2, 57.9],
      ],
    ],
  },
  {
    id: "scandia",
    name: "Scandia",
    gloss: "southern Sweden",
    knownFrom: 43,
    how: "By the 40s CE word of a great island in the Codanus Sinus had reached Rome from the North Sea traders, and Pomponius Mela wrote it down.",
    source: "Pomponius Mela, Chorographia book 3; Pliny, Natural History book 4",
    rings: [
      [
        [10.95, 58.95], [11.15, 58.2], [11.75, 57.4], [12.25, 56.6], [12.5, 56.1], [12.5, 55.65],
        [13, 55.3], [14.3, 55.35], [15.3, 55.95], [15.6, 56.1], [16.7, 56.6], [17, 57.5],
        [17.4, 58.3], [19.2, 59.5], [18.6, 60.4], [17.4, 60.75], [14, 60.85], [12.5, 60.3],
        [12, 59.5], [11.6, 59.1],
      ],
    ],
  },
  {
    id: "venedic-gulf",
    name: "the Sinus Venedicus",
    gloss: "Poland and the Baltic amber coast",
    knownFrom: 60,
    how: "Under Nero a Roman knight traveled from Carnuntum on the Danube to the Baltic shore and came back with so much amber that it decorated a whole gladiatorial show.",
    source: "Pliny, Natural History 37.45; Ptolemy, Geography",
    rings: [
      [
        [14.3, 53.95], [14.8, 54.5], [15.8, 55.4], [15.6, 56.1], [16.7, 56.6], [17, 57.5],
        [17.4, 58.3], [19.5, 58.1], [22, 57.75], [24.3, 57.4], [27, 57], [27, 56.3], [26, 55.2],
        [24, 54.4], [23.6, 53.4], [23.6, 52.1], [24, 51], [23.5, 50], [22.6, 49.05], [22, 49.1],
        [21, 49.4], [19.8, 49.3], [18.8, 49.45], [17.8, 49.2], [17.2, 48.7], [16.6, 48.15],
        [16, 48.3], [15.6, 48.4], [15.5, 48.9], [15.9, 49.6], [16.4, 50.25], [15.6, 50.7],
        [15, 50.9], [15, 51.5], [14.7, 52.3], [14.4, 52.6], [14.3, 53.3],
      ],
    ],
  },

  // Africa and Arabia
  {
    id: "arabia-felix",
    name: "Arabia Felix",
    gloss: "the Arabian peninsula, especially Yemen",
    knownFrom: -733,
    how: "Assyrian kings fought and taxed the Arab queens and the Sabaeans from 733 BCE, and the incense caravans from Yemen brought frankincense and myrrh to the Mediterranean ports.",
    source: "Annals of Tiglath-pileser III; Herodotus, Histories book 3",
    rings: [
      [
        [35.9, 27.6], [36.6, 26.5], [37.5, 25.2], [38.5, 24.2], [39.4, 22.8], [39.9, 21.6],
        [40.6, 20.2], [41.4, 18.8], [42.1, 17.4], [42.7, 16], [43.1, 14.8], [43.4, 13.8],
        [43.55, 12.85], [43.5, 12.55], [44.5, 12.5], [45.5, 12.65], [46.8, 13.2], [48, 13.75],
        [49.2, 14.3], [50.4, 14.75], [51.6, 15], [52.5, 15.4], [53.5, 16.5], [54.6, 16.75],
        [55.6, 17.6], [56.6, 17.75], [57.6, 18.6], [58.3, 19.7], [59.2, 20.2], [59.9, 21.4],
        [60, 22.6], [58.9, 23.75], [57.6, 24.15], [56.8, 24.6], [56.55, 25.3], [56.5, 25.9],
        [56.35, 26.2], [55.9, 25.5], [55, 24.6], [53.5, 24], [52, 24.1], [51.2, 24.5], [50.7, 24.8],
        [50.3, 25.6], [49.8, 26.4], [49, 27.4], [48.3, 28.3], [47.7, 29], [46.5, 29.5], [45, 30.2],
        [43, 30.6], [41, 31.2], [39, 31.5], [37.6, 30.6], [36.4, 29.8], [35.6, 29.6], [35.9, 28.6],
      ],
    ],
  },
  {
    id: "atlantic-libya",
    name: "the Atlantic coast of Libya",
    gloss: "the Moroccan coast from Rabat to Essaouira",
    knownFrom: -650,
    how: "Sailors from Gadir worked this coast long before Hanno. By about 650 BCE they had a station on the island of Mogador, the farthest Phoenician outpost yet found, where their pottery and scratched names still turn up.",
    source: "Jodin, Mogador, comptoir ph\u00e9nicien du Maroc atlantique (1966); L\u00f3pez Pardo and Mederos Mart\u00edn, La factor\u00eda fenicia de la isla de Mogador (2008)",
    rings: [
      [
        [-6.85, 34.05], [-12, 34.5], [-10.6, 31.3], [-9.6, 30.6], [-8.6, 31.2], [-7.6, 33],
      ],
    ],
  },
  {
    id: "kerne",
    name: "Kerne",
    gloss: "Atlantic Morocco and the Saharan coast toward Senegal",
    knownFrom: -500,
    how: "Around 500 BCE the Carthaginian Hanno sailed down the African Atlantic coast and founded a trading post at Kerne. A Greek version of his report survives.",
    source: "The Periplus of Hanno",
    rings: [
      [
        [-6.85, 34.05], [-7.3, 33.4], [-8.3, 32.6], [-9, 31.6], [-9.3, 30.6], [-9.4, 29.8],
        [-9.6, 29.3], [-10.8, 28.9], [-12.3, 27.7], [-13.9, 26.3], [-15, 24.5], [-16.2, 22.5],
        [-16.4, 20.8], [-15.5, 19], [-15.6, 17.5], [-16, 16], [-16.6, 14.6], [-17.8, 14.4],
        [-17, 16], [-16.6, 18], [-16.9, 19.5], [-17.6, 20.8], [-17, 22], [-16.6, 23.5],
        [-15.2, 25.4], [-13.6, 27], [-12.6, 27.95], [-11.4, 28.6], [-10.5, 29.4], [-10.3, 30.4],
        [-10.4, 31.5], [-9.7, 32.4], [-8.9, 33.2], [-7.8, 33.85],
      ],
      [
        [-11.5, 28], [-8.5, 28], [-8.5, 34.5], [-11.5, 34.5],
      ],
    ],
  },
  {
    id: "numidia",
    name: "Numidia and Mauretania",
    gloss: "inland Algeria and Morocco",
    knownFrom: -440,
    how: "Carthage traded and fought with the Libyan peoples west of its territory, and Herodotus, drawing on Carthaginian informants, described tribes as far as the Atlas.",
    source: "Herodotus, Histories book 4",
    rings: [
      [
        [-6.85, 34.05], [-6.35, 34.4], [-5.8, 35.1], [-5.3, 34.95], [-4.3, 34.75], [-3, 34.7],
        [-1.9, 34.7], [-0.5, 35.3], [0.9, 35.75], [2.3, 36.15], [3.6, 36.3], [5, 36.25],
        [6.3, 36.45], [7.5, 36.45], [8.75, 36.95], [8.45, 36.3], [8.3, 35.4], [8.15, 34.5],
        [8, 33.9], [6.5, 34.2], [5, 34.5], [3, 33.8], [1, 33.2], [-1, 32.4], [-3, 31.7], [-5, 31],
        [-7, 30.4], [-8.5, 29.8], [-9.6, 29.3], [-9.4, 29.8], [-9.3, 30.6], [-9, 31.6], [-8.3, 32.6],
        [-7.3, 33.4],
      ],
      [
        [0, 31.5], [9, 31.5], [9, 34], [0, 34],
      ],
    ],
  },
  {
    id: "phazania",
    name: "Phazania",
    gloss: "the Fezzan and the Libyan Sahara",
    knownFrom: -440,
    how: "Herodotus heard of the Garamantes, who drove four-horse chariots across the desert, from traders on the caravan route inland from the coast.",
    source: "Herodotus, Histories 4.183; Pliny, Natural History book 5",
    rings: [
      [
        [8, 33.9], [9, 33.6], [10.2, 33.05], [11.25, 32.35], [12.5, 31.7], [14, 31.4], [15.5, 31],
        [17, 30.6], [19, 30.1], [20.5, 30], [22, 30.6], [23.4, 31.2], [24.2, 29.5], [25.2, 28],
        [26, 26.5], [22, 25.5], [19.5, 25], [17, 24.8], [14, 24.6], [11, 24.6], [8.5, 26], [8, 28],
        [7.5, 30.5], [7.6, 32.5],
      ],
    ],
  },
  {
    id: "erythraean-sea",
    name: "the Erythraean Sea",
    gloss: "the coasts of the Arabian Sea and the Gulf of Aden",
    knownFrom: -515,
    how: "Darius sent Scylax of Caryanda down the Indus around 515 BCE, and he sailed west along the coasts of Iran and Arabia to the Red Sea, taking some thirty months. Nearchus brought Alexander's fleet along the same Iranian shore in 325, and both kept within sight of land.",
    source: "Scylax, via Herodotus, Histories 4.44; Arrian, Indica 20-43",
    rings: [
      [
        [56.35, 27.15], [56.6, 26.55], [56.35, 26.2], [56.5, 25.9], [56.55, 25.3], [56.8, 24.6],
        [57.6, 24.15], [58.9, 23.75], [60, 22.6], [59.9, 21.4], [59.2, 20.2], [58.3, 19.7],
        [57.6, 18.6], [56.6, 17.75], [55.6, 17.6], [54.6, 16.75], [53.5, 16.5], [52.5, 15.4],
        [51.6, 15], [50.4, 14.75], [49.2, 14.3], [48, 13.75], [46.8, 13.2], [45.5, 12.65],
        [44.5, 12.5], [43.5, 12.55], [43.55, 12.85], [43.45, 12.65], [43.1, 12.3], [43.6, 12.15],
        [44.5, 11.25], [45.5, 10.85], [47, 11.35], [48.5, 11.6], [50, 11.75], [51, 12.1],
        [51.6, 12.2], [53, 13.1], [55, 13.2], [56.5, 12], [58, 14], [60.5, 18], [61.5, 22],
        [64.5, 24], [67, 23], [68.3, 22.2], [68.3, 23.3], [67.3, 23.9], [66.8, 24.5], [66.4, 25.1],
        [64.6, 24.95], [62.3, 24.85], [60.6, 25.05], [59, 25.15], [57.6, 25.4], [56.9, 26.6],
      ],
    ],
  },
  {
    id: "open-erythraean",
    name: "the open Erythraean Sea",
    gloss: "the open Arabian Sea, out of sight of land",
    knownFrom: -118,
    how: "Eudoxus of Cyzicus sailed from Egypt to India around 118 BCE, guided by a shipwrecked Indian, very likely on the monsoon. The Periplus credits a Hippalus with finding the monsoon route, but Eudoxus's is the first voyage to India we can date, so the open sea counts as known from his.",
    source: "Posidonius, via Strabo 2.3.4; Periplus Maris Erythraei 57",
    rings: [
      [
        [56.5, 12], [57, 8], [65, 8], [72.3, 18.5], [71, 19.9], [69.4, 20.9], [68.3, 22.2], [67, 23],
        [64.5, 24], [61.5, 22], [60.5, 18], [58, 14],
      ],
    ],
  },
  {
    id: "limyrike",
    name: "the sea of Limyrike",
    gloss: "the Arabian Sea off the Konkan and Malabar coasts",
    knownFrom: 50,
    how: "By the middle of the first century CE, ships from Egypt ran before the monsoon straight to Muziris and the other pepper ports of Limyrike, the Malabar coast. We don't know where Eudoxus made his landfall, and the Periplus is the first to describe this water.",
    source: "Periplus Maris Erythraei 53-57; Pliny, Natural History 6.101-106",
    rings: [
      [
        [65, 8], [77.3, 7.6], [75.8, 8.6], [74.9, 10.5], [74, 12.5], [73.4, 14.5], [72.8, 16.5],
        [72.3, 18.5],
      ],
    ],
  },
  {
    id: "cinnamon-country",
    name: "the Cinnamon-bearing Land",
    gloss: "the northern coast of Somalia",
    knownFrom: -240,
    how: "Ptolemaic elephant hunters and traders pushed past the mouth of the Red Sea in the third century BCE to the ports where cinnamon, really brought from farther east, changed hands.",
    source: "Eratosthenes, via Strabo, Geography book 16",
    rings: [
      [
        [43.1, 12.3], [43.6, 12.15], [44.5, 11.25], [45.5, 10.85], [47, 11.35], [48.5, 11.6],
        [50, 11.75], [51, 12.1], [51.6, 12.2], [51.4, 11.6], [50.9, 11], [50, 10.3], [48, 10.1],
        [46, 9.5], [44.5, 9.7], [43, 10.6], [42.6, 11.4],
      ],
    ],
  },
  {
    id: "fortunate-isles",
    name: "the Fortunate Isles",
    gloss: "the Canary Islands and Madeira",
    knownFrom: -80,
    how: "Around 80 BCE the Roman rebel Sertorius met sailors in Spain who had just returned from two mild Atlantic islands, and he was tempted to retire there. King Juba of Mauretania later sent an expedition.",
    source: "Plutarch, Life of Sertorius; Pliny, Natural History book 6",
    rings: [
      [
        [-17.6, 32.3], [-15.9, 32.3], [-15.9, 33.4], [-17.6, 33.4],
      ],
      [
        [-18.5, 27.4], [-15, 27.5], [-13.8, 27.95], [-13.25, 28.6], [-13.2, 29.6], [-15, 29.7],
        [-18.5, 29],
      ],
    ],
  },
  {
    id: "axomis",
    name: "Axomis",
    gloss: "the highlands of Eritrea and Ethiopia",
    knownFrom: 50,
    how: "Greek merchants from Egypt traded ivory at Adulis on the Red Sea coast and knew the inland city of the Axumites, eight days' march up into the hills.",
    source: "Periplus Maris Erythraei",
    rings: [
      [
        [35.8, 14.3], [36.5, 15.5], [37.2, 17.2], [38.6, 15.6], [39.4, 15], [40.4, 14], [41.5, 13],
        [41.6, 11.5], [40, 10.5], [38, 10], [36, 10], [35.5, 11], [35.6, 12.8],
      ],
    ],
  },
  {
    id: "azania",
    name: "Azania",
    gloss: "the Somali and East African coast down to Tanzania",
    knownFrom: 50,
    how: "Greek and Arab merchants used the monsoon to sail down the African coast as far as Rhapta, buying ivory and tortoiseshell.",
    source: "Periplus Maris Erythraei",
    rings: [
      [
        [51.6, 12.2], [53, 13.1], [55, 13.2], [56.5, 12], [57, 8], [53, 3], [48, -2], [43, -6],
        [41, -9], [39.6, -8.9], [38.8, -8.5], [38.6, -6], [39, -4.6], [39.4, -3], [40.4, -1.8],
        [41.6, -0.5], [43.6, 1.3], [45.6, 2.6], [47.4, 4.6], [48.5, 6.5], [49.6, 8.5], [50.3, 10],
        [50, 10.3], [50.9, 11], [51.4, 11.6],
      ],
    ],
  },
  {
    id: "nile-marshes",
    name: "the marshes of the Upper Nile",
    gloss: "the Sudd swamps of South Sudan",
    knownFrom: 62,
    how: "Around 62 CE Nero sent two centurions up the Nile to find its source. They reached vast marshes choked with vegetation and could go no farther.",
    source: "Seneca, Natural Questions 6.8; Pliny, Natural History book 6",
    rings: [
      [
        [31, 15.2], [33, 14.6], [34.5, 14.2], [35.8, 14.3], [35.6, 12.8], [35.5, 11], [36, 10],
        [34.5, 8.5], [33.5, 6.5], [32.5, 4.6], [31, 4.3], [30, 5.5], [29.3, 7.5], [29.5, 9.5],
        [30.6, 11.5],
      ],
    ],
  },
  {
    id: "agisymba",
    name: "Agisymba",
    gloss: "the Sahel around Lake Chad and the A\u00efr",
    knownFrom: 90,
    how: "Around 90 CE a Roman named Julius Maternus traveled south with the king of the Garamantes for four months and reached Agisymba, a land where rhinoceroses gathered.",
    source: "Marinus of Tyre, via Ptolemy, Geography 1.8",
    rings: [
      [
        [8.5, 26], [11, 24.6], [14, 24.6], [17, 24.8], [19.5, 25], [19.5, 21], [18.5, 17.5],
        [16.5, 14], [15, 12], [13, 11.8], [11.5, 13], [9.5, 15], [7.5, 17], [5.5, 19.5], [4.5, 22],
        [5, 24], [6.5, 25.5],
      ],
    ],
  },

  // Asia
  {
    id: "hyrcania",
    name: "Hyrcania",
    gloss: "northeastern Iran, Turkmenistan and Khwarazm",
    knownFrom: -520,
    how: "Darius's inscription at Behistun, cut around 520 BCE, lists Parthia and Chorasmia among his provinces and tells how his father Hystaspes put down the revolt of Parthia and Hyrcania in 521. Hecataeus, about 500, knew that the Chorasmians lived east of the Parthians, and Herodotus lists their tribute. Cyrus had brought these lands into the empire before he died fighting the Massagetae around 530.",
    source: "Darius, Behistun inscription; Hecataeus, via Stephanus of Byzantium, s.v. Chorasmioi; Herodotus, Histories 3.93 and 3.117",
    rings: [
      [
        [53.5, 36.4], [54, 36.95], [53.85, 37.3], [53.7, 38], [53.2, 39.2], [52.5, 39.9],
        [52.6, 40.6], [52.9, 41.3], [52.6, 41.8], [52.5, 42.5], [56, 42.5], [59, 43.4], [61, 43.4],
        [63.5, 42.3], [66, 41.6], [64.5, 41], [64, 40], [64.8, 39], [65.5, 38.2], [65.2, 37.8],
        [64.8, 36.9], [64.5, 36], [63, 35.8], [61.5, 35.6], [60, 35.4], [57, 35], [54, 34.8],
        [53.6, 35.5],
      ],
    ],
  },
  {
    id: "massagetae-plain",
    name: "the plain of the Massagetae",
    gloss: "the Ustyurt, the Aral Sea and the Kyzylkum",
    knownFrom: -440,
    how: "Herodotus heard that east of the Caspian lay a plain without end, home of the Massagetae, the nomads who had killed Cyrus. That's the first Greek report of this country, though no classical writer clearly describes the Aral Sea itself.",
    source: "Herodotus, Histories 1.201-216",
    rings: [
      [
        [52.6, 41.8], [51.3, 43.1], [50.8, 43.8], [50.2, 44.6], [51, 45.1], [52.4, 45.4], [53, 46.5],
        [55, 46.4], [58, 46.6], [61, 46.9], [63.5, 46.3], [65.5, 45.4], [67, 44.3], [68.5, 42.8],
        [67.5, 42.2], [66, 41.6], [63.5, 42.3], [61, 43.4], [59, 43.4], [56, 42.5], [52.5, 42.5],
      ],
    ],
  },
  {
    id: "ariana",
    name: "Ariana",
    gloss: "eastern Iran, Afghanistan and Baluchistan",
    knownFrom: -520,
    how: "Darius listed Aria, Arachosia and Drangiana among his provinces around 520 BCE, and Greeks in his service learned their names and tribute.",
    source: "Darius, Behistun inscription; Herodotus, Histories book 3",
    rings: [
      [
        [54, 34.8], [57, 35], [60, 35.4], [61.5, 35.6], [63, 35.8], [64.5, 36], [66, 35.4],
        [67.5, 35], [68.8, 35.3], [70.6, 35.6], [70.9, 34.9], [71.1, 34.1], [70.6, 33.6], [70, 32.5],
        [69.8, 31], [69, 29.5], [68.2, 28.5], [67.8, 27], [67.2, 25.6], [66.4, 25.1], [64.6, 24.95],
        [62.3, 24.85], [60.6, 25.05], [59, 25.15], [57.6, 25.4], [56.9, 26.6], [56.35, 27.15],
        [56.1, 27.8], [55.8, 29], [55.4, 30.5], [54.8, 32], [54, 33.5],
      ],
    ],
  },
  {
    id: "bactria",
    name: "Bactria",
    gloss: "northern Afghanistan",
    knownFrom: -520,
    how: "Bactria was a Persian province by Darius's day, and Greeks deported or employed in the empire knew it well. Some were resettled there.",
    source: "Darius, Behistun inscription; Herodotus, Histories books 3 and 6",
    rings: [
      [
        [64.5, 36], [64.8, 36.9], [65.2, 37.8], [65.5, 38.2], [66.2, 38.3], [67, 38.3], [68, 38.7],
        [69.5, 38.9], [70.8, 38.8], [71.4, 38.3], [71.6, 37.6], [72.5, 37], [71.6, 36.6], [71, 36],
        [70.6, 35.6], [68.8, 35.3], [67.5, 35], [66, 35.4],
      ],
    ],
  },
  {
    id: "sogdiana",
    name: "Sogdiana",
    gloss: "Uzbekistan and Tajikistan between the Oxus and Jaxartes",
    knownFrom: -520,
    how: "Sogdiana was the Persian empire's northeastern frontier by about 520 BCE, and its name reached Greek ears through the satrapy lists.",
    source: "Darius, Behistun inscription; Herodotus, Histories book 3",
    rings: [
      [
        [65.5, 38.2], [64.8, 39], [64, 40], [64.5, 41], [66, 41.6], [67.5, 42.2], [68.5, 42.8],
        [69.5, 42.9], [70.5, 42], [70.3, 41], [70.2, 40.3], [70.3, 39.5], [70.8, 38.8], [69.5, 38.9],
        [68, 38.7], [67, 38.3], [66.2, 38.3],
      ],
    ],
  },
  {
    id: "india",
    name: "India",
    gloss: "the Indus valley and Gandhara",
    knownFrom: -515,
    how: "Darius conquered the Indus country and sent Scylax of Caryanda down the river around 515 BCE. Hecataeus and Herodotus drew on what came back.",
    source: "Scylax, via Herodotus, Histories 4.44; Hecataeus",
    rings: [
      [
        [66.4, 25.1], [67.2, 25.6], [67.8, 27], [68.2, 28.5], [69, 29.5], [69.8, 31], [70, 32.5],
        [70.6, 33.6], [71.1, 34.1], [70.9, 34.9], [70.6, 35.6], [71, 36], [71.6, 36.6], [72.5, 37],
        [73.3, 36], [73.5, 34.4], [73.7, 33], [72.2, 31.2], [71.1, 29.4], [70.4, 28.8], [69.9, 28.1],
        [69.6, 27.3], [69.5, 26.3], [69.6, 25.3], [69.5, 24], [68.3, 23.3], [67.3, 23.9],
        [66.8, 24.5],
      ],
    ],
  },
  {
    id: "indian-desert",
    name: "the sand desert east of the Indians",
    gloss: "the Thar and Cholistan",
    knownFrom: -440,
    how: "Herodotus heard that east of the Indians nobody lived, because the land there was a desert of sand. He had no more than that, but it puts the desert in the right place, so the zone is dated by him. The first measure of it came in 326 BCE, when Phegeus, a king on the Hyphasis, told Alexander of a desert twelve days across beyond the river.",
    source: "Herodotus, Histories 3.98; Diodorus 17.93; Curtius 9.2.2-4",
    rings: [
      [
        [71.1, 29.4], [73, 30.1], [74.5, 30.9], [74.6, 30], [75.5, 29.5], [74.5, 28], [73.5, 26.8],
        [72.5, 25.5], [71, 24.6], [69.5, 24], [69.6, 25.3], [69.5, 26.3], [69.6, 27.3], [69.9, 28.1],
        [70.4, 28.8],
      ],
    ],
  },
  {
    id: "hyphasis",
    name: "the Hyphasis",
    gloss: "the Punjab east of the Jhelum, to the Beas",
    knownFrom: -326,
    how: "In 326 BCE Alexander crossed the Hydaspes, beat Porus, and marched east until his army refused to go past the Hyphasis, the Beas. He came back down the rivers to the Indus, and his officers' accounts gave Greeks their first picture of the Punjab.",
    source: "Arrian, Anabasis book 5; Strabo, Geography 15.1",
    rings: [
      [
        [73.5, 34.4], [74.2, 33.6], [75.3, 33], [75.8, 32.5], [75.9, 32], [75, 31.2], [74.5, 30.9],
        [73, 30.1], [71.1, 29.4], [72.2, 31.2], [73.7, 33],
      ],
    ],
  },
  {
    id: "kaspeiria",
    name: "Kaspeiria",
    gloss: "Kashmir and Gilgit",
    knownFrom: 150,
    how: "Megasthenes had heard of the Derdai of these mountains, but only as the people whose gold was dug by ants. The first map that shows the country is Ptolemy's, with Kaspeiria, the Kashmir valley, and the upper Indus.",
    source: "Ptolemy, Geography 7.1; Megasthenes, via Strabo 15.1.44",
    rings: [
      [
        [72.5, 37], [73.5, 36.6], [74.5, 36.6], [75.5, 35.2], [75.6, 34.3], [76, 33.4], [76.6, 32.8],
        [76.2, 32.6], [75.8, 32.5], [75.3, 33], [74.2, 33.6], [73.5, 34.4], [73.3, 36],
      ],
    ],
  },
  {
    id: "taprobane",
    name: "Taprobane",
    gloss: "Sri Lanka",
    knownFrom: -325,
    how: "Onesicritus, Alexander's chief helmsman, heard in India of a great island to the south and wrote about it, though no one in the expedition saw it.",
    source: "Onesicritus, via Strabo and Pliny",
    rings: [
      [
        [77.3, 7.6], [78.3, 7.9], [79, 8.6], [79.55, 9.35], [79.9, 9.95], [80.6, 10.4], [81.8, 9.6],
        [82.6, 7.8], [82.6, 6.2], [81.2, 5.4], [79.6, 5.6], [78.3, 6.8],
      ],
    ],
  },
  {
    id: "india-intra-gangem",
    name: "India intra Gangem",
    gloss: "the Ganges plain and the Indian peninsula",
    knownFrom: -300,
    how: "Megasthenes went as Seleucus's ambassador to Chandragupta's court at Pataliputra around 300 BCE and wrote the first Greek account of the Ganges and inner India. The royal road from the Hyphasis to the Ganges was measured stage by stage for Seleucus, and Pliny kept the distances.",
    source: "Megasthenes, via Strabo, Arrian's Indica and Diodorus; Pliny, Natural History 6.61-63",
    rings: [
      [
        [68.3, 23.3], [69.5, 24], [71, 24.6], [72.5, 25.5], [73.5, 26.8], [74.5, 28], [75.5, 29.5],
        [74.6, 30], [74.5, 30.9], [75, 31.2], [75.9, 32], [75.8, 32.5], [76.2, 32.6], [76.6, 32.55],
        [77.0, 32.45], [77.5, 32.3], [78, 33], [78.5, 31.6], [79.5, 30.6], [81, 29.6], [83, 28.9],
        [85, 28.3], [86.5, 27.9], [88, 27.8], [89.3, 27.2], [89.8, 26.1], [90.4, 25.5], [91.2, 24.9],
        [90.9, 24], [90.6, 23], [90.9, 22.2], [90.3, 21.7], [89.4, 21.4], [88.2, 21.2], [87.2, 20.7],
        [86.6, 19.8], [85, 18.9], [83.6, 17.4], [82.6, 16.3], [81, 15], [80.6, 13.2], [80.5, 11.5],
        [80.6, 10.4], [79.9, 9.95], [79.55, 9.35], [79, 8.6], [78.3, 7.9], [77.3, 7.6], [75.8, 8.6],
        [74.9, 10.5], [74, 12.5], [73.4, 14.5], [72.8, 16.5], [72.3, 18.5], [71, 19.9], [69.4, 20.9],
        [68.3, 22.2],
      ],
    ],
  },
  {
    id: "serica",
    name: "Serica",
    gloss: "the Tarim basin and the Gansu corridor",
    knownFrom: 100,
    how: "Silk reached Rome through Parthian middlemen, and by 30 BCE Virgil could write of the Seres who combed it from leaves, but nobody knew where they lived. The first report of this country comes around 100 CE, when the agents of Ma\u00ebs Titianus crossed it from the Stone Tower on their way to Sera, and Marinus of Tyre kept their route.",
    source: "Marinus of Tyre, via Ptolemy, Geography 1.11-12; Virgil, Georgics 2.121, for the name",
    rings: [
      [
        [75.5, 36.6], [75, 37.8], [74.8, 39], [75.2, 40], [76.5, 40.9], [78, 41.8], [80, 42.2],
        [82, 42.6], [84, 43], [86, 43.2], [88, 43.5], [90, 43.2], [92, 43], [95, 43], [97.5, 41.5],
        [100, 40], [102.5, 39.5], [104.5, 39.8], [105, 40.1], [105, 33.2], [103.5, 33], [103, 36.4],
        [102, 37.4], [100, 38.3], [98, 39], [96, 39.3], [94, 39.6], [92, 39], [90, 38.2], [88, 37.8],
        [86, 37.2], [84, 36.6], [82, 36.3], [80, 36.2], [78, 36],
      ],
    ],
  },
  {
    id: "sera",
    name: "Sera",
    gloss: "northern China and the Yellow River plain",
    knownFrom: 100,
    how: "Around 100 CE the agents of Ma\u00ebs Titianus went on past the Stone Tower to Sera, the capital of the Seres, seven months' journey further east, and Marinus kept their route. Before that Romans knew the Seres only as the people the silk came from.",
    source: "Marinus of Tyre, via Ptolemy, Geography 1.11-12",
    rings: [
      [
        [105, 40.1], [106.5, 41], [109, 41.3], [111, 41], [113.5, 41.2], [116, 41.3], [118.5, 40.6],
        [121, 40.5], [121, 38], [122.8, 37.5], [121.5, 36], [120.5, 35], [120, 34.3], [120.9, 33],
        [119.5, 33.2], [117.5, 33], [115.5, 32.6], [113, 32.8], [111, 33.3], [109, 33.4],
        [107, 33.6], [105, 33.2],
      ],
    ],
  },
  {
    id: "sinus-gangeticus",
    name: "the Sinus Gangeticus",
    gloss: "the Bay of Bengal",
    knownFrom: 50,
    how: "Merchants sailing the monsoon from Egypt pushed around southern India in the first century CE and learned of the Ganges ports and a land of gold, Chryse, beyond them.",
    source: "Periplus Maris Erythraei",
    rings: [
      [
        [80.6, 10.4], [80.5, 11.5], [80.6, 13.2], [81, 15], [82.6, 16.3], [83.6, 17.4], [85, 18.9],
        [86.6, 19.8], [87.2, 20.7], [88.2, 21.2], [89.4, 21.4], [90.3, 21.7], [90.9, 22.2],
        [91.6, 21.6], [92, 20.4], [92.9, 19.2], [93.6, 18.2], [94, 16.8], [94, 15.7], [93.5, 14.8],
        [92.3, 13], [92, 11], [92, 9], [92, 6], [88, 5.5], [82, 5.2], [82.6, 7.8], [81.8, 9.6],
      ],
    ],
  },
  {
    id: "stone-tower",
    name: "the Stone Tower",
    gloss: "the Pamirs and the passes into the Tarim basin",
    knownFrom: 100,
    how: "Around 100 CE agents of a Macedonian trader named Ma\u00ebs Titianus traveled the silk road to the Stone Tower, a waystation in the mountains, and their route was preserved by Marinus.",
    source: "Marinus of Tyre, via Ptolemy, Geography 1.11-12",
    rings: [
      [
        [72.5, 37], [71.6, 37.6], [71.4, 38.3], [70.8, 38.8], [70.3, 39.5], [70.2, 40.3], [70.3, 41],
        [70.5, 42], [72, 42.6], [74, 43], [76, 43], [78, 43], [80, 43], [82, 42.6], [80, 42.2],
        [78, 41.8], [76.5, 40.9], [75.2, 40], [74.8, 39], [75, 37.8], [75.5, 36.6], [75, 36.4],
        [74.5, 36.6], [73.5, 36.6],
      ],
    ],
  },
  {
    id: "scythia-intra-imaum",
    name: "Scythia intra Imaum",
    gloss: "the Kazakh steppe west of Lake Balkhash",
    knownFrom: 150,
    how: "Ptolemy gathered merchants' itineraries and lists of steppe peoples to map the land north of the Jaxartes up to the Imaus range, the first real attempt.",
    source: "Ptolemy, Geography book 6",
    rings: [
      [
        [59, 54.5], [59.5, 52], [58.6, 51.2], [55.1, 51.6], [51.6, 51.1], [51.5, 49.5], [51.8, 48],
        [51.9, 47.05], [52.5, 46.75], [53, 46.5], [55, 46.4], [58, 46.6], [61, 46.9], [63.5, 46.3],
        [65.5, 45.4], [67, 44.3], [68.5, 42.8], [69.5, 42.9], [70.5, 42], [72, 42.6], [74, 43],
        [74, 47], [72, 50], [70, 54], [66, 55],
      ],
    ],
  },
  {
    id: "india-extra-gangem",
    name: "India extra Gangem",
    gloss: "Myanmar, Thailand and the Indochinese mainland",
    knownFrom: 150,
    how: "Ptolemy drew on sea captains' reports, passed on by Marinus, to place ports and rivers on the coasts east of the Ganges.",
    source: "Ptolemy, Geography book 7",
    rings: [
      [
        [90.9, 22.2], [90.6, 23], [90.9, 24], [91.2, 24.9], [90.4, 25.5], [89.8, 26.1], [89.3, 27.2],
        [91.5, 26.8], [93, 27.9], [95, 28], [96.5, 28.3], [97.5, 28], [98, 26], [98.5, 24],
        [99.5, 22.2], [102, 22.5], [103, 21.5], [104, 20], [105, 18.5], [106, 17], [106.5, 15.5],
        [105, 14.4], [103, 14], [102.3, 12.6], [101.5, 12], [100, 10.8], [99.3, 10.3], [98.2, 10],
        [95, 9.4], [92, 9], [92, 11], [92.3, 13], [93.5, 14.8], [94, 15.7], [94, 16.8], [93.6, 18.2],
        [92.9, 19.2], [92, 20.4], [91.6, 21.6],
      ],
    ],
  },
  {
    id: "golden-chersonese",
    name: "the Golden Chersonese",
    gloss: "the Malay peninsula and Sumatra",
    knownFrom: 150,
    how: "A Greek captain named Alexander sailed east past the Bay of Bengal to the Golden Chersonese and beyond, and Marinus recorded his voyage.",
    source: "Marinus of Tyre, via Ptolemy, Geography books 1 and 7",
    rings: [
      [
        [92, 9], [92, 6], [94.2, 3.5], [96.5, 0.5], [100, -4], [104, -7], [108, -8.5], [114.8, -9],
        [115, -7.5], [112.5, -6], [108.5, -5], [106.8, -3], [106, 0.5], [105, 4], [103, 7.5],
        [101.5, 12], [100, 10.8], [99.3, 10.3], [98.2, 10], [95, 9.4],
      ],
    ],
  },
  {
    id: "sinae",
    name: "the Sinae",
    gloss: "southern China and Vietnam",
    knownFrom: 150,
    how: "A Greek captain named Alexander sailed on past the Golden Chersonese to Cattigara, the port of the Sinae, and Ptolemy put it on his map. Chinese records add that a party claiming to come from Rome reached the Han court in 166 CE.",
    source: "Ptolemy, Geography books 1 and 7",
    rings: [
      [
        [96.5, 28.3], [98.5, 28.5], [100, 29.5], [101.5, 30.5], [102.5, 31.8], [103.5, 33],
        [105, 33.2], [107, 33.6], [109, 33.4], [111, 33.3], [113, 32.8], [115.5, 32.6], [117.5, 33],
        [119.5, 33.2], [120.9, 33], [122.5, 31], [121.5, 28], [120.3, 26], [119, 23.5],
        [116.5, 21.8], [113.5, 20.5], [111.5, 17.5], [110.5, 15], [110, 12], [109.5, 10], [107, 7],
        [106, 0.5], [105, 4], [103, 7.5], [101.5, 12], [102.3, 12.6], [103, 14], [105, 14.4],
        [106.5, 15.5], [106, 17], [105, 18.5], [104, 20], [103, 21.5], [102, 22.5], [99.5, 22.2],
        [98.5, 24], [98, 26], [97.5, 28],
      ],
    ],
  },

  // never known in the app's range
  {
    id: "libya-interior",
    name: "West Africa",
    gloss: "the western Sahara, the Sahel and the Guinea coast",
    knownFrom: null,
    how: "No traveler from the Mediterranean is known to have crossed the western Sahara, and the camel caravans that later tied it to Ghana and Mali only grew busy after the eighth century.",
    rings: [
      [
        [-20, 4], [-20, 27.5], [-12, 28], [-9, 29.5], [-2, 32], [4, 33], [9, 32], [10, 26], [16, 22],
        [16, 4],
      ],
    ],
  },
  {
    id: "african-interior",
    name: "the African interior",
    gloss: "Central Africa, the Congo and the Great Lakes",
    knownFrom: null,
    how: "Ptolemy's Mountains of the Moon rested on one merchant's hearsay, and the Sudd turned back the only Roman party known to have tried the Nile route.",
    rings: [
      [
        [8, -10], [8, 4], [16, 4], [16, 22], [19.5, 25.5], [26, 26.5], [29.5, 23.5], [30.5, 15],
        [36, 9], [41.5, 11.5], [43.5, 11.5], [51.5, 11], [50.5, 9.5], [40, -2], [38.5, -9.5],
        [30, -10.5],
      ],
    ],
  },
  {
    id: "southern-africa",
    name: "southern Africa",
    gloss: "Africa south of the Zambezi",
    knownFrom: null,
    how: "Monsoon traders went no farther south than Rhapta, and Ptolemy simply imagined the land bending east to join Asia.",
    rings: [
      [
        [8, -10.5], [8, -38], [20, -40], [35, -36], [52, -27], [52, -10], [40, -8.5], [38.5, -9.5],
        [30, -10.5],
      ],
    ],
  },
  {
    id: "tibet",
    name: "Tibet",
    gloss: "the Tibetan plateau and the Himalaya",
    knownFrom: null,
    how: "The trade roads went around the plateau on the north and south, so its people never appeared in anything a Greek or Roman wrote down.",
    rings: [
      [
        [73, 32], [74.5, 36.6], [75.5, 36.6], [80, 36.2], [86, 37.2], [92, 39], [98, 39],
        [103, 36.4], [103.5, 33], [102.5, 31.8], [98.5, 28.5], [96.5, 28.3], [92.5, 27.2],
        [91.5, 26.8], [89.3, 27.2], [88, 27.8], [81, 29.6], [78, 32],
      ],
      [
        [88, 35], [104, 35], [104, 40.5], [88, 40.5],
      ],
      [
        [96, 27], [104, 27], [104, 33], [96, 33],
      ],
    ],
  },
  {
    id: "semirechye",
    name: "Semirechye",
    gloss: "the Ili valley, Lake Balkhash and the Dzungarian Gate",
    knownFrom: null,
    how: "Chinese envoys knew this as the country of the Wusun, but no word of it reached a Greek or Roman writer: the road Ptolemy knew ran south of the Tianshan, and beyond his Imaus he had only names.",
    rings: [
      [
        [74, 43], [76, 43], [78, 43], [80, 43], [82, 42.6], [85, 43], [83, 46], [78, 48], [74, 48],
        [74, 47],
      ],
    ],
  },
  {
    id: "kazakh-uplands",
    name: "the Kazakh uplands",
    gloss: "central and eastern Kazakhstan and the middle Irtysh",
    knownFrom: null,
    how: "Herodotus's Issedones and bald Argippaei may have lived out here, but his road to them is hearsay that nobody can place, and no later writer got further than Ptolemy's Scythia within Imaus.",
    rings: [
      [
        [78, 48], [83, 46], [84, 47], [85, 49], [84, 51], [80, 53], [74, 54.5], [66, 55], [70, 54],
        [72, 50], [74, 47], [74, 48],
      ],
    ],
  },
  {
    id: "siberia",
    name: "Siberia",
    gloss: "the forest and tundra of northern Asia",
    knownFrom: null,
    how: "Herodotus heard tales of people who slept six months of the year, and that faint echo is as near as any report came.",
    rings: [
      [
        [4.5, 58], [4.5, 72], [60, 72], [120, 72], [180, 72], [180, 62], [165, 58], [155, 50],
        [140, 48], [130, 42.5], [118, 42.5], [105, 40], [95, 41], [85, 43], [75, 47], [66, 52],
        [59, 54], [45, 54], [30, 54], [22, 55.5], [18, 58], [12, 58.5],
      ],
      [
        [108, 40], [122, 40], [122, 46], [108, 46],
      ],
    ],
  },
  {
    id: "far-east",
    name: "Manchuria, Korea and Japan",
    gloss: "northeast Asia and the Japanese islands",
    knownFrom: null,
    how: "China itself was only a distant rumor of silk to Rome, and the lands beyond it lay outside every classical map.",
    rings: [
      [
        [118, 42.5], [121, 40.5], [121, 38], [122.8, 37.5], [121.5, 36], [120.5, 35], [120, 34.3],
        [122.5, 31], [128, 29], [132, 30], [142, 34], [146, 44], [146, 46], [135, 48.5], [128, 46],
      ],
      [
        [135, 44], [146, 44], [146, 52], [135, 52],
      ],
    ],
  },
  {
    id: "eastern-islands",
    name: "maritime Southeast Asia",
    gloss: "Borneo, the Philippines, the Moluccas and New Guinea",
    knownFrom: null,
    how: "Cloves from the Moluccas did reach Roman tables through many hands, but no one in Rome knew where they grew.",
    rings: [
      [
        [108.5, -5], [106.8, -3], [106, 0.5], [107, 7], [116.5, 21.8], [122.5, 22], [127, 18],
        [128, 5], [135, 0], [141, -2], [152, -4], [155, -10], [141, -9.5], [127, -11], [115, -9],
        [115, -7.5], [112.5, -6],
      ],
    ],
  },
  {
    id: "australia",
    name: "Australia",
    gloss: "Australia and Tasmania",
    knownFrom: null,
    how: "Ptolemy guessed that an unknown southern land closed off the Indian Ocean, but nobody in the ancient Mediterranean had any notion of the real continent.",
    rings: [
      [
        [110, -8], [160, -8], [160, -47], [110, -47],
      ],
    ],
  },
  {
    id: "indian-ocean",
    name: "the southern Indian Ocean",
    gloss: "the Indian Ocean south of the monsoon routes",
    knownFrom: null,
    how: "Monsoon sailors kept to the northern runs between Africa, Arabia and India, and Ptolemy even drew this ocean as an enclosed sea.",
    rings: [
      [
        [35, -25], [39.6, -8.9], [41, -9], [43, -6], [48, -2], [53, 3], [57, 8], [65, 8],
        [77.3, 7.6], [78.3, 6.8], [79.6, 5.6], [81.2, 5.4], [82.6, 6.2], [88, 5.5], [92, 6],
        [94.2, 3.5], [96.5, 0.5], [100, -4], [104, -7], [108, -8.5], [114.8, -9], [115, -20],
        [115, -40], [40, -40],
      ],
    ],
  },
  {
    id: "open-atlantic",
    name: "the open Atlantic",
    gloss: "the Atlantic away from the European and African coasts",
    knownFrom: null,
    how: "Ancient ships kept close to shore, and past the Canaries and Thule the Atlantic was simply the edge of the world.",
    rings: [
      [
        [-60, 72], [-8, 72], [-12, 60], [-12, 40], [-20, 30], [-20, 10], [10, 4], [14, -10],
        [16, -40], [-60, -40], [-40, -20], [-35, -5], [-50, 5], [-60, 10], [-80, 25], [-70, 40],
        [-60, 48],
      ],
      [
        [-26, 26], [-11, 26], [-11, 38], [-26, 38],
      ],
      [
        [-17, 52], [-8, 52], [-8, 60], [-17, 60],
      ],
    ],
  },
  {
    id: "americas",
    name: "the Americas",
    gloss: "North and South America",
    knownFrom: null,
    how: "No ancient crossing is attested, and the first Europeans known to have landed were Norse sailors around 1000 CE, four centuries after this story ends.",
    rings: [
      [
        [-170, 72], [-60, 72], [-52, 48], [-65, 40], [-75, 30], [-80, 24], [-60, 15], [-50, 5],
        [-34, -6], [-40, -23], [-52, -38], [-65, -56], [-75, -56], [-80, -20], [-82, 0], [-95, 14],
        [-118, 30], [-125, 40], [-125, 50], [-140, 58], [-165, 55], [-170, 60],
      ],
      [
        [-83, 19], [-74, 19], [-74, 28], [-83, 28],
      ],
    ],
  },
  {
    id: "pacific",
    name: "the Pacific",
    gloss: "the Pacific Ocean and its islands",
    knownFrom: null,
    how: "Austronesian navigators were settling its islands in these same centuries, a whole world of voyaging the Mediterranean never heard of.",
    rings: [
      [
        [-180, 68], [-168, 68], [-165, 55], [-140, 58], [-125, 50], [-125, 40], [-118, 30],
        [-95, 14], [-82, 0], [-80, -20], [-75, -56], [-66, -60], [-180, -60],
      ],
      [
        [115, -40], [150, -45], [160, -30], [155, -10], [145, 0], [130, 5], [125, 20], [123, 28],
        [125, 35], [132, 33], [141, 36], [145, 44], [142, 50], [150, 57], [165, 60], [180, 65],
        [180, -60], [115, -60],
      ],
      [
        [110, -3], [150, -3], [150, 32], [110, 32],
      ],
    ],
  },
  {
    id: "arctic",
    name: "the Arctic",
    gloss: "the Arctic Ocean and the polar ice",
    knownFrom: null,
    how: "Pytheas reported a frozen sea a day's sail beyond Thule, but Polybius and Strabo dismissed his voyage as a traveller's tale, and no one from the Mediterranean followed him north to see it.",
    source: "Strabo, Geography 1.4.2-3 and 2.4.1-2 (citing Polybius)",
    rings: [
      [
        [-180, 90], [0, 90], [180, 90], [180, 70], [140, 72], [100, 73], [70, 70], [45, 68.5],
        [30, 70], [15, 69], [5, 66], [-10, 68], [-20, 60], [-45, 58], [-60, 66], [-80, 70],
        [-120, 70], [-170, 68], [-180, 68],
      ],
      [
        [-12, 61], [6, 61], [6, 68.5], [-12, 68.5],
      ],
      [
        [85, 70], [145, 70], [145, 76], [85, 76],
      ],
    ],
  },
  {
    id: "southern-ocean",
    name: "the Southern Ocean",
    gloss: "the seas around Antarctica",
    knownFrom: null,
    how: "Greek geographers reasoned that a round earth should have a southern temperate zone, but they believed the burning tropics made it impossible to reach.",
    rings: [
      [
        [-180, -35], [-90, -35], [0, -35], [90, -35], [180, -35], [180, -90], [90, -90], [0, -90],
        [-90, -90], [-180, -90],
      ],
    ],
  },
];
