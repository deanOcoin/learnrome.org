// the roads people built, each from the year it was opened. waypoints are the towns and stations
// in order; one that is a place of the world layer stands on that place's own coordinates.
// above each path, the stations it names. dates: where no ancient writer or stone gives one, the
// work is marked approx and its note says what the date rests on

import type { LineWork } from './types';

export const ROADS: LineWork[] = [
  // ------------------------------------------------------------ before Rome's roads

  {
    id: 'royal-road',
    kind: 'road',
    name: 'The Royal Road',
    by: 'Darius I of Persia',
    approx: true,
    rank: 1,
    course: 'Sardis to Susa',
    stretches: [
      {
        from: -500,
        // susa fell to alexander late in 331; the persian posts ended with the empire, in 330
        to: -330,
        // the northern line: sardis, kula, usak, afyon, amorium, pessinus, gordion,
        // ancyra, the halys, kerkenes, sivas, kangal, hekimhan, melitene, the euphrates, harput,
        // ergani, amida, hasankeyf, cizre, feshkhabur, eski mosul, nineveh, arbela, kirkuk, tuz,
        // the diyala at jalawla, mandali, badra, dehloran, susa
        path: [
          [28.04, 38.49], [28.65, 38.55], [29.4, 38.68], [30.54, 38.757], [31.29, 39.02], [31.58, 39.33],
          [31.98, 39.65], [32.87, 39.94], [33.52, 39.84], [35.07, 39.75], [37.02, 39.75], [37.39, 39.23],
          [37.93, 38.82], [38.36, 38.425], [38.75, 38.45], [39.25, 38.7], [39.76, 38.27], [40.23, 37.91],
          [41.41, 37.71], [42.19, 37.33], [42.38, 37.07], [42.73, 36.52], [43.15, 36.36], [44.01, 36.19],
          [44.39, 35.47], [44.63, 34.89], [45.17, 34.27], [45.55, 33.75], [45.95, 33.1], [47.27, 32.69],
          [48.26, 32.19],
        ],
      },
    ],
    note: "Herodotus counted 111 royal stations along it and ninety days for a man on foot, and said the king's mounted couriers were stopped by neither snow, rain, heat nor dark. Its line through Anatolia is disputed. This is the northern one, by Gordion and the Halys.",
    // calder argues the northern line drawn here, french the southern one
    sources: ['Herodotus 5.52-54', 'Herodotus 8.98', 'W. M. Calder, The Royal Road in Herodotus (Classical Review 39, 1925)', 'David French, Pre- and Early-Roman Roads of Asia Minor: The Persian Royal Road (Iran 36, 1998)'],
  },
  {
    id: 'mauryan-royal-road',
    kind: 'road',
    name: 'The Mauryan royal road',
    by: 'the Mauryan kings',
    approx: true,
    rank: 1,
    course: 'Pataliputra to Taxila and the Indus',
    stretches: [
      {
        from: -300,
        // pataliputra, buxar, varanasi, prayaga, kausambi, fatehpur, kanpur, kanyakubja, soron,
        // hastinapura, the yamuna near karnal, thanesar, the sutlej at ludhiana, the beas, sagala,
        // bucephala, manikyala, the margalla pass, (taxila lies on the line), hasan abdal, the indus
        // at hund, pushkalavati
        path: [
          [85.18, 25.6], [83.98, 25.57], [83.03, 25.33], [81.88, 25.43], [81.39, 25.34], [80.8, 25.93],
          [80.4, 26.43], [79.92, 27.06], [78.75, 27.88], [78.01, 29.17], [77.1, 29.7], [76.83, 29.97],
          [75.85, 30.9], [75.4, 31.4], [74.53, 32.49], [73.73, 32.93], [73.24, 33.45], [72.96, 33.68],
          [72.69, 33.82], [72.43, 34.01], [71.73, 34.17],
        ],
      },
    ],
    label: [79.92, 27.06],
    note: "Megasthenes, a Greek envoy at Chandragupta's court around 300 BCE, described a royal road from the northwest frontier to the capital at Pataliputra, with a pillar every ten stadia to mark the distances and the turnings. Strabo gives its length as 10,000 stadia.",
    sources: ['Strabo 15.1.11', 'Strabo 15.1.50', 'Pliny, Natural History 6.62-63'],
  },
  {
    id: 'qin-straight-road',
    kind: 'road',
    name: 'The Straight Road of Qin',
    by: 'the general Meng Tian, for the First Emperor of Qin',
    rank: 2,
    // sima qian (shiji 88): the road was not yet finished when meng tian fell, in 210
    made: 'Begun',
    course: 'Yunyang near Xianyang to Jiuyuan on the northern frontier',
    stretches: [
      {
        // the year the shiji gives for the order to build
        from: -212,
        // yunyang (chunhua), the shimen pass at xunyi, the ziwuling ridge by the diaoling pass,
        // huangling, fuxian, ganquan, zhidan, ansai, then the ordos by the hongqing river and
        // dongsheng to the yellow river and jiuyuan (baotou). the line north of ansai is debated
        path: [
          [108.55, 34.93], [108.48, 35.25], [108.6, 35.6], [108.72, 35.95], [108.85, 36.3], [108.85, 36.75],
          [108.95, 37.1], [109.2, 37.6], [109.4, 38.4], [109.6, 39.3], [109.9, 39.72], [110.0, 40.35],
          [109.95, 40.6],
        ],
      },
    ],
    note: 'Sima Qian says its builders cut through hills and filled valleys for 1,800 li, some 750 kilometers, from near the capital due north to the frontier at Jiuyuan, and that the work was not finished when Meng Tian fell. Its exact line across the Ordos is still argued over.',
    sources: ['Sima Qian, Shiji 6', 'Sima Qian, Shiji 88'],
  },

  // ------------------------------------------------------------ Italy

  {
    id: 'via-appia',
    kind: 'road',
    name: 'Via Appia',
    rome: true,
    by: 'the censor Appius Claudius Caecus',
    rank: 1,
    course: 'Rome to Brundisium',
    km: 540,
    stretches: [
      {
        from: -312,
        course: 'Rome to Capua',
        // rome, bovillae, aricia, tres tabernae, forum appii, ad medias, tarracina, fundi, itri,
        // formiae, scauri, minturnae, sinuessa, urbana, capua
        path: [
          [12.48, 41.89], [12.62, 41.76], [12.672, 41.72], [12.83, 41.59], [12.995, 41.465], [13.11, 41.37],
          [13.25, 41.29], [13.43, 41.36], [13.53, 41.29], [13.61, 41.26], [13.71, 41.26], [13.77, 41.24],
          [13.85, 41.15], [14.06, 41.13], [14.25, 41.08],
        ],
      },
      {
        // beneventum became a latin colony in 268; the road is not dated by any ancient writer
        from: -268,
        approx: true,
        course: 'Capua to Beneventum',
        // capua, calatia, ad novas, caudium, beneventum
        path: [[14.25, 41.08], [14.37, 41.04], [14.48, 41.03], [14.64, 41.06], [14.78, 41.13]],
      },
      {
        // the colony at brundisium, 244, the date most handbooks give for the last leg; some say 264
        from: -244,
        approx: true,
        course: 'Beneventum to Venusia, Tarentum and Brundisium',
        // beneventum, aeclanum, sub romula, the aufidus bridge, venusia, silvium, sublupatia,
        // canales, tarentum, the shore of the mar piccolo, mesochorum, uria, scamnum, brundisium
        path: [
          [14.78, 41.13], [15.01, 41.05], [15.33, 41.0], [15.55, 41.03], [15.815, 40.962], [16.42, 40.82],
          [16.76, 40.72], [17.0, 40.6], [17.24, 40.47], [17.36, 40.46], [17.43, 40.53], [17.64, 40.5],
          [17.81, 40.56], [17.94, 40.64],
        ],
      },
    ],
    note: "The first of Rome's great roads, laid out to carry armies to Capua in the Samnite wars. Nobody recorded when it was carried on. Its later stages are drawn from the colonies it reached: Beneventum in 268 BCE and Brundisium, the port for Greece, in 244.",
    sources: ['Livy 9.29', 'Diodorus 20.36', 'Strabo 6.3.7', 'Velleius Paterculus 1.14'],
    event: 'via-appia-312bce',
  },
  {
    id: 'via-latina',
    kind: 'road',
    name: 'Via Latina',
    rome: true,
    approx: true,
    rank: 2,
    course: 'Rome to Capua by the valleys of the Sacco and the Liri',
    stretches: [
      {
        // the colony at cales, 334, which the road served
        from: -334,
        // rome, ad decimum, the algidus pass, ad bivium, compitum anagninum, ferentinum, frusino,
        // fregellae, aquinum, casinum, ad flexum, rufrae, teanum, cales, capua
        path: [
          [12.48, 41.89], [12.62, 41.81], [12.79, 41.755], [12.94, 41.75], [13.1, 41.7], [13.255, 41.69],
          [13.34, 41.64], [13.54, 41.55], [13.7, 41.49], [13.83, 41.49], [13.96, 41.44], [14.08, 41.38],
          [14.06, 41.25], [14.13, 41.2], [14.25, 41.08],
        ],
      },
    ],
    note: 'The inland way to Campania, through the Algidus pass. Nobody recorded its building. It was probably in use by 334 BCE, when Rome planted a colony at Cales near its far end, and that would make it older than the Appia.',
    sources: ['Strabo 5.3.9', 'Livy 8.16', 'Ray Laurence, The Roads of Roman Italy'],
  },
  {
    id: 'via-salaria',
    kind: 'road',
    name: 'Via Salaria',
    rome: true,
    approx: true,
    rank: 2,
    course: 'Rome to Castrum Truentinum on the Adriatic',
    km: 242,
    stretches: [
      {
        // curius dentatus conquered the sabines in 290
        from: -290,
        course: 'Rome to Reate',
        // rome, eretum, vicus novus, reate
        path: [[12.48, 41.89], [12.72, 42.135], [12.85, 42.205], [12.86, 42.4]],
      },
      {
        // picenum was conquered in 268
        from: -268,
        course: 'Reate to the Adriatic',
        // reate, cutiliae, interocrium, posta, falacrinae, accumoli, arquata, ad aquas, asculum,
        // castrum truentinum
        path: [
          [12.86, 42.4], [13.0, 42.38], [13.08, 42.42], [13.1, 42.52], [13.16, 42.62], [13.25, 42.69],
          [13.3, 42.77], [13.41, 42.77], [13.58, 42.85], [13.91, 42.89],
        ],
      },
    ],
    note: 'The salt road. Pliny says it was named for the salt carried along it to the Sabines, and the track is older than Rome. No ancient writer dates the built road, so it is drawn from the conquest of the Sabines in 290 BCE, and on to the Adriatic from the conquest of Picenum in 268.',
    sources: ['Pliny, Natural History 31.89', 'Strabo 5.3.1', 'Ray Laurence, The Roads of Roman Italy'],
  },
  {
    id: 'via-aurelia',
    kind: 'road',
    name: 'Via Aurelia',
    rome: true,
    approx: true,
    rank: 2,
    course: 'Rome to Pisae along the coast of Etruria',
    stretches: [
      {
        // nothing north of cosa attests it before scaurus's milestone in the albegna valley
        // (fentress, pbsr 52): the first stage stops at the colony
        from: -241,
        course: 'Rome to Cosa',
        // rome, lorium, pyrgi, centumcellae, the coast below tarquinii, the marta, forum aurelii,
        // pescia romana, cosa
        path: [
          [12.48, 41.89], [12.28, 41.9], [11.96, 42.01], [11.795, 42.095], [11.755, 42.165],
          [11.66, 42.295], [11.62, 42.335], [11.5, 42.4], [11.287, 42.41],
        ],
      },
      {
        from: -109,
        course: 'Cosa to Pisae',
        // cosa, albinia, telamon, hasta, grosseto below rusellae, braccagni, scarlino, follonica,
        // venturina, san vincenzo, donoratico, cecina, vada volaterrana, collesalvetti, pisae
        path: [
          [11.287, 42.41], [11.21, 42.5], [11.17, 42.565],
          [11.1, 42.67], [11.11, 42.76], [11.07, 42.87], [10.83, 42.93], [10.76, 42.92], [10.61, 43.03],
          [10.545, 43.1], [10.59, 43.17], [10.52, 43.31], [10.47, 43.355], [10.475, 43.59], [10.4, 43.716],
        ],
      },
    ],
    note: 'The coast road north through Etruria. It is usually credited to Gaius Aurelius Cotta, censor in 241 BCE, though no ancient source names its builder and some scholars put it decades later. It is drawn to the colony at Cosa from 241, and on to Pisae from 109, when Scaurus carried the coast road north.',
    sources: ['Cicero, Philippics 12.22', 'T. P. Wiseman, Roman Republican Road-Building (1970)', 'Elizabeth Fentress, Via Aurelia, Via Aemilia (PBSR 52, 1984)'],
  },
  {
    id: 'via-flaminia',
    kind: 'road',
    name: 'Via Flaminia',
    rome: true,
    by: 'the censor Gaius Flaminius',
    rank: 1,
    course: 'Rome to Ariminum over the Apennines',
    stretches: [
      {
        from: -220,
        // rome, ad vicesimum, aqua viva, ocriculum, narnia, carsulae, vicus martis, mevania, forum
        // flaminii, nuceria, tadinum, helvillum, the scheggia pass, cales, the furlo gorge, forum
        // sempronii, fanum fortunae, pisaurum, cattolica, ariminum
        path: [
          [12.48, 41.89], [12.5, 42.15], [12.45, 42.26], [12.477, 42.41], [12.515, 42.52], [12.557, 42.64],
          [12.52, 42.77], [12.61, 42.93], [12.72, 42.98], [12.79, 43.11], [12.78, 43.23], [12.76, 43.3],
          [12.67, 43.4], [12.65, 43.545], [12.72, 43.645], [12.81, 43.69], [13.02, 43.84], [12.91, 43.91],
          [12.74, 43.96], [12.57, 44.06],
        ],
      },
    ],
    note: "The army's way north to the Adriatic and the Po valley. Three years after he built it, Flaminius died fighting Hannibal at Lake Trasimene.",
    sources: ['Livy, Periochae 20', 'Strabo 5.2.10', 'Ray Laurence, The Roads of Roman Italy'],
    event: 'roads-italy-220bce',
  },
  {
    id: 'via-aemilia',
    kind: 'road',
    name: 'Via Aemilia',
    rome: true,
    by: 'the consul Marcus Aemilius Lepidus',
    rank: 1,
    course: 'Ariminum to Placentia along the foot of the Apennines',
    stretches: [
      {
        from: -187,
        // ariminum, caesena, forum popilii, forum livii, faventia, forum cornelii, claterna,
        // bononia, forum gallorum, mutina, regium lepidi, tannetum, parma, fidentia, florentia,
        // placentia
        path: [
          [12.57, 44.06], [12.245, 44.14], [12.125, 44.19], [12.04, 44.22], [11.88, 44.285], [11.715, 44.355],
          [11.47, 44.44], [11.34, 44.49], [11.05, 44.595], [10.925, 44.647], [10.63, 44.698], [10.45, 44.76],
          [10.328, 44.8], [10.06, 44.865], [9.91, 44.93], [9.69, 45.05],
        ],
      },
    ],
    note: 'It carried the Flaminia on to the Po, nearly straight all the way. Colonies and market towns grew up along it, and the region is still called Emilia after it.',
    sources: ['Livy 39.2', 'Strabo 5.1.11'],
  },
  {
    id: 'via-cassia',
    kind: 'road',
    name: 'Via Cassia',
    rome: true,
    approx: true,
    rank: 2,
    course: 'Rome to Arretium through the middle of Etruria',
    stretches: [
      {
        // the censorship of gaius cassius longinus, the usual choice among three
        from: -154,
        // rome, baccanae, sutrium, forum cassii, viterbo, volsinii novi, acquapendente, clusium,
        // ad statuas, ad graecos, arretium
        path: [
          [12.48, 41.89], [12.36, 42.125], [12.22, 42.245], [12.06, 42.32], [12.08, 42.42], [11.985, 42.645],
          [11.865, 42.745], [11.95, 43.02], [11.83, 43.17], [11.82, 43.25], [11.88, 43.465],
        ],
      },
    ],
    note: "It ran by Sutrium and Clusium. A Cassius built it, but we don't know which. Gaius Cassius Longinus, consul in 171 BCE and censor in 154, is the usual choice, and Cassius Ravilla, consul in 127, has been proposed too. Cicero names it as the middle one of three roads north.",
    sources: ['Cicero, Philippics 12.22', 'T. P. Wiseman, Roman Republican Road-Building (1970)'],
  },
  {
    id: 'via-postumia',
    kind: 'road',
    name: 'Via Postumia',
    rome: true,
    by: 'the consul Spurius Postumius Albinus',
    rank: 2,
    course: 'Genua to Aquileia across northern Italy',
    stretches: [
      {
        from: -148,
        // genua, pontedecimo, the giovi pass, libarna, dertona, iria, clastidium, castel san
        // giovanni, placentia, cremona, bedriacum, goito, verona, vicetia, cittadella, postioma,
        // opitergium, concordia, the tagliamento, san giorgio di nogaro, aquileia
        path: [
          [8.93, 44.41], [8.9, 44.5], [8.935, 44.55], [8.87, 44.705], [8.865, 44.895], [9.01, 44.99],
          [9.125, 45.01], [9.435, 45.06], [9.69, 45.05], [10.02, 45.13], [10.44, 45.13], [10.67, 45.25],
          [10.993, 45.44], [11.545, 45.548], [11.78, 45.65], [12.14, 45.72], [12.49, 45.78], [12.845, 45.755],
          [13.0, 45.78], [13.21, 45.83], [13.37, 45.77],
        ],
      },
    ],
    note: "It ran from one sea to the head of the other, by Placentia, Cremona and Verona. A milestone carrying the consul's name survives.",
    sources: ['CIL 5.8045 (ILLRP 452)', 'Ray Laurence, The Roads of Roman Italy'],
  },
  {
    id: 'via-popilia',
    kind: 'road',
    name: 'Via Popilia',
    rome: true,
    approx: true,
    rank: 2,
    course: 'Capua to Rhegium',
    km: 475,
    stretches: [
      {
        // the consulship of popillius laenas
        from: -132,
        // capua, suessula, nola, nuceria, salernum, picentia, eburum, the sele, forum popilii
        // (polla), atina, padula, lagonegro, nerulum, muranum, interamnium, caprasia, consentia,
        // the savuto, lamezia, the angitola, vibo valentia, nicotera, rosarno, taurianum, the
        // heights above scyllaeum, rhegium
        path: [
          [14.25, 41.08], [14.42, 41.0], [14.527, 40.926], [14.64, 40.745], [14.76, 40.68], [14.87, 40.645],
          [15.055, 40.617], [15.2, 40.6], [15.495, 40.515], [15.555, 40.455], [15.66, 40.34], [15.765, 40.125],
          [15.98, 40.0], [16.135, 39.845], [16.2, 39.81], [16.275, 39.62], [16.255, 39.3], [16.32, 39.18],
          [16.31, 38.97], [16.23, 38.78], [16.1, 38.675], [15.94, 38.55], [15.975, 38.487], [15.85, 38.36],
          [15.84, 38.3], [15.77, 38.245], [15.69, 38.205], [15.65, 38.11],
        ],
      },
    ],
    note: 'A stone at Polla, its first line lost, has a magistrate boast that he built the road from Rhegium to Capua, 321 miles, with every bridge and milestone on it. Most scholars think he was Publius Popillius Laenas, consul in 132 BCE. Others say a Titus Annius, whose name is on a milestone of the road near Vibo.',
    sources: ['CIL 10.6950', 'T. P. Wiseman, Roman Republican Road-Building (1970)'],
  },
  {
    id: 'via-valeria',
    kind: 'road',
    name: 'Via Valeria',
    rome: true,
    approx: true,
    rank: 3,
    course: 'Tibur to the Adriatic at Aternum, by the Fucine Lake',
    stretches: [
      {
        // marcus valerius messalla, censor in 154; a censor of 307 has been argued for as well
        from: -154,
        course: 'Tibur to Cerfennia',
        // tibur (strabo 5.3.11: it began there; rome to tibur was the via tiburtina), varia, ad
        // lamnas, carsioli, monte bove, tagliacozzo, alba fucens, cerfennia
        path: [
          [12.8, 41.96], [12.9, 42.02], [12.96, 42.05], [13.09, 42.1], [13.16, 42.11],
          [13.25, 42.07], [13.41, 42.08], [13.63, 42.06],
        ],
      },
      {
        from: 48,
        // claudius's milestone
        approx: false,
        course: 'Cerfennia to Aternum',
        // cerfennia, the forca caruso pass, corfinium, interpromium, teate, ostia aterni
        path: [[13.63, 42.06], [13.7, 42.09], [13.84, 42.12], [13.93, 42.235], [14.165, 42.35], [14.215, 42.465]],
      },
    ],
    note: 'Strabo says it began at Tibur and led to the Marsi and to Corfinium. It is credited to a Valerius who was censor, most often Marcus Valerius Messalla in 154 BCE. In 48 and 49 CE Claudius carried it over the mountains from Cerfennia to the Adriatic, as his milestone says.',
    sources: ['Strabo 5.3.11', 'CIL 9.5973'],
  },
  {
    id: 'via-aemilia-scauri',
    kind: 'road',
    name: 'Via Aemilia Scauri',
    rome: true,
    by: 'the censor Marcus Aemilius Scaurus',
    rank: 2,
    course: 'Pisae to Vada Sabatia along the Ligurian coast, and inland to Dertona',
    stretches: [
      {
        from: -109,
        // pisae, fossae papirianae, taberna frigida, luna, boaceas, the bracco pass, segesta
        // tigulliorum, chiavari, rapallo, ricina, sori, genua, pegli, voltri, arenzano, ad navalia, alba docilia,
        // vada sabatia, canalicum, crixia,
        // aquae statiellae, dertona
        path: [
          [10.4, 43.716], [10.3, 43.87], [10.14, 44.03], [10.02, 44.065], [9.86, 44.17], [9.6, 44.25],
          [9.4, 44.28], [9.32, 44.325], [9.23, 44.355], [9.145, 44.365], [9.1, 44.385], [8.93, 44.41],
          [8.81, 44.435], [8.75, 44.44], [8.685, 44.41], [8.58, 44.365], [8.5, 44.33], [8.43, 44.27],
          [8.29, 44.358], [8.31, 44.49], [8.47, 44.675], [8.865, 44.895],
        ],
      },
    ],
    note: 'Strabo says Marcus Aemilius Scaurus built it through Pisae and Luna as far as Vada Sabatia and from there inland to Dertona, which joined the coast road to the roads of the Po valley. Scaurus was censor in 109 BCE, the year usually given for it.',
    sources: ['Strabo 5.1.11', 'De viris illustribus 72'],
  },
  {
    id: 'via-julia-augusta',
    kind: 'road',
    name: 'Via Julia Augusta',
    rome: true,
    by: 'the emperor Augustus',
    rank: 2,
    course: 'Vada Sabatia to the river Var along the Ligurian coast',
    stretches: [
      {
        from: -13,
        // vada sabatia, pollupice, pietra ligure, loano, ceriale, albingaunum, lucus bormani, costa balenae,
        // albintimilium, menton, la turbie, cemenelum, the var
        path: [
          [8.43, 44.27], [8.34, 44.17], [8.28, 44.15], [8.245, 44.13], [8.215, 44.095], [8.215, 44.05],
          [8.08, 43.915], [7.88, 43.84], [7.63, 43.79], [7.495, 43.79], [7.4, 43.745], [7.275, 43.72],
          [7.19, 43.67],
        ],
      },
    ],
    note: 'It followed the conquest of the peoples of the Maritime Alps and carried the older roads from Placentia on toward Gaul. At La Turbie it passes the trophy Augustus later raised to that conquest. Its milestones count their miles from Rome.',
    sources: ["Augustus's milestones along it, of 13 to 12 BCE (CIL 5)", 'Ray Laurence, The Roads of Roman Italy'],
  },
  {
    id: 'via-traiana',
    kind: 'road',
    name: 'Via Traiana',
    rome: true,
    by: 'the emperor Trajan',
    rank: 2,
    course: 'Beneventum to Brundisium by Canusium and Barium',
    stretches: [
      {
        from: 109,
        // beneventum, forum novum, aequum tuticum, aecae, herdoniae, canusium, rubi, butuntum,
        // barium, torre a mare, turres caesaris, monopoli, gnathia, behind torre canne, speluncae,
        // serranova, brundisium
        path: [
          [14.78, 41.13], [14.98, 41.22], [15.1, 41.24], [15.31, 41.36], [15.63, 41.315], [16.065, 41.22],
          [16.485, 41.115], [16.69, 41.11], [16.87, 41.125], [16.99, 41.075], [17.09, 41.06], [17.3, 40.95],
          [17.39, 40.888], [17.48, 40.82], [17.6, 40.765], [17.73, 40.72], [17.94, 40.64],
        ],
      },
    ],
    note: 'An easier way to Brundisium than the Appia through Tarentum. Trajan paved an older mule track across the Apulian plain, which Strabo already knew as a day shorter. The arch at Beneventum marks where it began.',
    sources: ['Strabo 6.3.7', 'CIL 9.6003'],
  },

  // ------------------------------------------------------------ the provinces

  {
    id: 'via-egnatia',
    kind: 'road',
    name: 'Via Egnatia',
    rome: true,
    by: 'the proconsul Gnaeus Egnatius',
    approx: true,
    rank: 1,
    course: 'Dyrrhachium and Apollonia to Thessalonica, and on to Byzantium',
    km: 1120,
    stretches: [
      {
        // some time between 146 and 120; egnatius governed macedonia in the 140s or 130s
        from: -140,
        course: 'Dyrrhachium to Cypsela on the Hebrus',
        // dyrrhachium, round the bay by kavaje, clodiana, scampa, the candavia pass, pons servilii,
        // the head of the lake, lychnidos, resen,
        // heraclea lyncestis, cellae, edessa, pella, thessalonica, apollonia in mygdonia, the
        // rentina pass, asprovalta, amphipolis, philippi, neapolis, acontisma, topeiros, maximianopolis,
        // traianopolis, cypsela
        path: [
          [19.45, 41.31], [19.56, 41.32], [19.56, 41.185], [19.75, 41.045], [20.08, 41.11], [20.43, 41.09],
          [20.68, 41.18], [20.74, 41.19], [20.8, 41.115],
          [21.01, 41.09], [21.34, 41.01], [21.68, 40.72], [22.05, 40.8], [22.52, 40.76], [22.94, 40.64],
          [23.44, 40.63], [23.63, 40.66], [23.7, 40.725], [23.84, 40.82], [24.29, 41.01], [24.405, 40.945],
          [24.51, 40.96], [24.78, 41.09], [25.33, 41.125], [26.03, 40.87], [26.38, 40.92],
        ],
      },
      {
        from: -140,
        course: 'Apollonia to Clodiana',
        // apollonia, lushnje, clodiana
        path: [[19.47, 40.72], [19.705, 40.94], [19.75, 41.045]],
      },
      {
        // thrace became a province in 46; no source dates this leg
        from: 46,
        course: 'Cypsela to Byzantium',
        // cypsela, syracellae, bisanthe, behind the marmara shore, perinthus, kinali, selymbria,
        // athyras, rhegion, byzantium
        path: [
          [26.38, 40.92], [26.9, 40.89], [27.51, 40.99], [27.74, 41.03], [27.87, 41.035], [27.955, 40.975],
          [27.96, 41.035], [28.1, 41.095], [28.25, 41.085], [28.33, 41.085], [28.46, 41.045], [28.58, 41.03],
          [28.78, 41.0], [28.98, 41.01],
        ],
      },
    ],
    label: [22.05, 40.8],
    note: "Rome's road across the Balkans from the Adriatic to the Aegean, built some time between 146 and 120 BCE. Polybius knew it measured and marked with milestones as far as Cypsela on the Hebrus. The last leg to Byzantium is drawn from 46 CE, when Thrace became a province.",
    sources: ['Strabo 7.7.4', 'CIL 1.2977', 'Cicero, De provinciis consularibus 4'],
  },
  {
    id: 'common-road',
    kind: 'road',
    name: 'The common road',
    rome: true,
    by: 'the proconsul Manius Aquillius',
    approx: true,
    rank: 1,
    course: 'Ephesus to the Euphrates at Melitene',
    stretches: [
      {
        from: -129,
        course: 'Ephesus to Apamea',
        // ephesus, magnesia on the maeander, tralles, nysa, antioch on the maeander, carura,
        // laodicea, colossae, cardak, dazkiri, apamea
        path: [
          [27.34, 37.94], [27.525, 37.855], [27.84, 37.86], [28.145, 37.9], [28.55, 37.875], [28.823, 37.94],
          [29.11, 37.84], [29.26, 37.79], [29.67, 37.825], [29.86, 37.92], [30.17, 38.07],
        ],
      },
      {
        // the road-building of caesennius gallus in galatia and cappadocia, 80 to 82
        from: 80,
        course: 'Apamea to Melitene',
        // apamea, holmi, philomelium, tyriaeum, laodicea catacecaumene, sultanhani, garsaura,
        // nevsehir, mazaca, comana, cocusus, arabissus, elbistan, arca, melitene
        path: [
          [30.17, 38.07], [31.03, 38.59], [31.42, 38.36], [31.915, 38.28], [32.375, 38.2], [33.55, 38.25],
          [34.03, 38.37], [34.71, 38.625], [35.49, 38.72], [36.33, 38.33], [36.5, 38.02], [36.92, 38.25],
          [37.19, 38.205], [37.97, 38.345], [38.36, 38.425],
        ],
      },
    ],
    note: 'Strabo, following Artemidorus, calls it the common road that everyone took from Ephesus to the east. Manius Aquillius set milestones in Latin and Greek along its first stretch between 129 and 126 BCE, counting from Ephesus. The leg through Cappadocia is drawn from the Flavian road-building of about 80 CE.',
    sources: ['Strabo 14.2.29', 'ILLRP 455-456', 'David French, Roman Roads and Milestones of Asia Minor'],
  },
  {
    id: 'via-domitia',
    kind: 'road',
    name: 'Via Domitia',
    rome: true,
    by: 'the proconsul Gnaeus Domitius Ahenobarbus',
    approx: true,
    rank: 1,
    course: 'The Montgenèvre pass to the Pyrenees by Nemausus and Narbo',
    stretches: [
      {
        from: -118,
        // mons matrona, brigantio, rama, eburodunum, caturigomagus, vapincum, alabons, segustero,
        // alaunium, catuiacia, apta julia, pont julien, cabellio, glanum, ernaginum, ugernum,
        // nemausus, ambrussum, sextantio, forum domitii, cessero, baeterrae, narbo, prat-de-cest, salsulae,
        // ruscino, illiberis, ad centuriones, summum pyrenaeum
        path: [
          [6.725, 44.93], [6.64, 44.9], [6.58, 44.75], [6.495, 44.565], [6.28, 44.545], [6.08, 44.56],
          [5.94, 44.39], [5.94, 44.195], [5.89, 43.97], [5.59, 43.855], [5.395, 43.875], [5.305, 43.86],
          [5.04, 43.835], [4.832, 43.774], [4.695, 43.77], [4.645, 43.808], [4.36, 43.84], [4.15, 43.72],
          [3.9, 43.635], [3.695, 43.515], [3.42, 43.395], [3.215, 43.345], [3, 43.18], [2.955, 43.09], [2.92, 42.835],
          [2.94, 42.705], [2.97, 42.6], [2.82, 42.5], [2.855, 42.46],
        ],
      },
    ],
    label: [4.36, 43.84],
    note: "The first Roman road in Gaul, built when the colony at Narbo was founded, to join Italy to Spain by land. It came over the Alps at the Montgenèvre pass and crossed the Pyrenees at the Col de Panissars. A milestone with the proconsul's name was found south of Narbo.",
    sources: ['ILLRP 460a', 'Polybius 3.39', 'Strabo 4.1.3'],
  },
  {
    id: 'via-agrippa',
    kind: 'road',
    name: 'Via Agrippa',
    rome: true,
    by: 'Marcus Agrippa',
    approx: true,
    rank: 1,
    course: 'Lugdunum to the Channel, the Rhine, the Atlantic and the Mediterranean',
    stretches: [
      {
        // his second stay in gaul, 20 to 19 (dio 54.11); 39 to 38, 22 to 21 and 16 to 13 are all argued for
        from: -20,
        course: 'Lugdunum to Gesoriacum on the Channel',
        // lugdunum, asa paulini, lunna, matisco, tinurtium, cabillonum, vidubia, dibio, tilena,
        // andemantunnum, segessera, corobilium, durocatalaunum, durocortorum, fismes, augusta
        // suessionum, noviomagus, rodium, samarobriva, duroicoregum, pontes, lintomagus, gesoriacum
        path: [
          [4.82, 45.76], [4.72, 45.935], [4.75, 46.11], [4.83, 46.305], [4.91, 46.565], [4.855, 46.78],
          [4.95, 47.14], [5.04, 47.32], [5.17, 47.515], [5.335, 47.865], [4.705, 48.23], [4.43, 48.575],
          [4.365, 48.955], [4.03, 49.25], [3.68, 49.31], [3.32, 49.38], [3.0, 49.58], [2.79, 49.7],
          [2.3, 49.895], [2.05, 50.11], [1.89, 50.31], [1.83, 50.445], [1.61, 50.73],
        ],
      },
      {
        from: -20,
        course: 'Andemantunnum to the Rhine at Cologne',
        // andemantunnum, mosa, solimariaca, tullum, scarponna, divodurum, caranusca, ricciacum,
        // augusta treverorum, beda, ausava, icorigium, marcomagus, tolbiacum, colonia agrippina
        path: [
          [5.335, 47.865], [5.53, 48.14], [5.735, 48.4], [5.89, 48.675], [6.07, 48.845], [6.18, 49.12],
          [6.17, 49.36], [6.26, 49.54], [6.64, 49.75], [6.525, 49.975], [6.55, 50.21], [6.58, 50.345],
          [6.58, 50.475], [6.65, 50.69], [6.96, 50.94],
        ],
      },
      {
        from: -20,
        course: 'Lugdunum to Mediolanum Santonum, near the Atlantic',
        // lugdunum, forum segusiavorum, noiretable, thiers, lezoux, (augustonemetum lies on the
        // line), the col de ceyssat, fines, acitodunum, praetorium, augustoritum, cassinomagus,
        // germanicomagus, mediolanum santonum
        path: [
          [4.82, 45.76], [4.225, 45.745], [3.77, 45.82], [3.55, 45.855], [3.38, 45.83], [2.96, 45.765],
          [2.54, 45.8], [2.045, 46.085], [1.575, 46.04], [1.26, 45.835], [0.77, 45.85], [0.01, 45.78],
          [-0.63, 45.745],
        ],
      },
      {
        from: -20,
        course: 'Lugdunum to Arelate, down the Rhone',
        // lugdunum, vienna, ursolis, tegna, valentia, acunum, arausio, avennio, arelate
        path: [
          [4.82, 45.76], [4.875, 45.525], [4.815, 45.18], [4.84, 45.07], [4.89, 44.93], [4.75, 44.56],
          [4.81, 44.14], [4.81, 43.95], [4.63, 43.68],
        ],
      },
    ],
    label: [4.855, 46.78],
    note: "Strabo says Agrippa made Lugdunum the center of Gaul's roads and cut four from it: to the Rhine, to the Channel, through the Cevennes to Aquitania, and south to Massalia. Scholars put the work in one of his two stays in Gaul, 39 to 38 BCE or about 20. It is drawn from the second, and the Channel road's line is disputed.",
    sources: ['Strabo 4.6.11', 'Cassius Dio 54.11', 'John Drinkwater, Roman Gaul'],
  },
  {
    id: 'rhine-road',
    kind: 'road',
    name: 'The Rhine road',
    rome: true,
    approx: true,
    rank: 2,
    course: 'Augusta Raurica to Noviomagus of the Batavians, down the left bank of the Rhine',
    stretches: [
      {
        // drusus's campaigns, 12 to 9; the oldest milestones on it are later
        from: -12,
        // augusta raurica, cambete, argentovaria, helvetum, argentorate, brocomagus, saletio,
        // tabernae, noviomagus (speyer), borbetomagus, buconica, mogontiacum, bingium, vosolvia,
        // bodobrica, confluentes, antunnacum, rigomagus, bonna, colonia agrippina, durnomagus,
        // novaesium, gelduba, asciburgium, vetera, burginatium, harenatium, noviomagus (nijmegen)
        path: [
          [7.72, 47.53], [7.505, 47.69], [7.395, 48.08], [7.6, 48.375], [7.75, 48.58], [7.71, 48.73],
          [8.105, 48.895], [8.28, 49.12], [8.44, 49.32], [8.36, 49.63], [8.34, 49.87], [8.27, 50],
          [7.9, 49.965], [7.73, 50.105], [7.59, 50.23], [7.595, 50.36], [7.4, 50.44], [7.23, 50.58],
          [7.1, 50.735], [6.96, 50.94], [6.84, 51.095], [6.69, 51.2], [6.68, 51.33], [6.67, 51.43],
          [6.47, 51.65], [6.29, 51.74], [6.13, 51.81], [5.865, 51.845],
        ],
      },
    ],
    label: [7.595, 50.36],
    note: "The army's road, tying together the legionary bases at Argentorate, Mogontiacum, Bonna, Novaesium and Vetera. It grew out of the forts Drusus planted along the river in his campaigns of 12 to 9 BCE. Florus puts them at more than fifty.",
    sources: ['Florus 2.30', 'Itinerarium Antonini', 'Tabula Peutingeriana'],
  },
  {
    id: 'via-augusta',
    kind: 'road',
    name: 'Via Augusta',
    rome: true,
    by: 'the emperor Augustus',
    approx: true,
    rank: 1,
    course: 'The Pyrenees to Gades by Tarraco, Valentia and Corduba',
    km: 1500,
    stretches: [
      {
        // his milestones run from 8 to 2 bce
        from: -8,
        // summum pyrenaeum, iuncaria, gerunda, aquae voconiae, seterrae, iluro, baetulo, barcino,
        // ad fines, antistiana, palfuriana, the arch of bera, tarraco, cambrils, oleastrum, sub saltu,
        // dertosa, intibili, ildum, sebelaci, saguntum, valentia, sucro, saetabis, ad statuas, ad
        // turres, ad palem, saltigi, parietinis, libisosa, mentesa, mariana, ad morum, castulo,
        // iliturgi, uciense, epora, corduba, ad aras, astigi, obulcula, carmo, hispalis, orippo,
        // ugia, hasta regia, portus gaditanus, puerto real, ad pontem, gades
        path: [
          [2.855, 42.46], [2.96, 42.265], [2.825, 41.985], [2.81, 41.835], [2.635, 41.745], [2.445, 41.54],
          [2.245, 41.45], [2.18, 41.38], [1.93, 41.475], [1.7, 41.345], [1.535, 41.22], [1.47, 41.17],
          [1.25, 41.12], [1.06, 41.08], [0.92, 41.0], [0.715, 40.875], [0.52, 40.81], [0.25, 40.52], [0.07, 40.23],
          [-0.07, 40.04], [-0.27, 39.68], [-0.38, 39.47], [-0.42, 39.2], [-0.52, 38.99], [-0.75, 38.87],
          [-0.88, 38.805], [-1.26, 38.71], [-1.72, 38.92], [-2.1, 38.9], [-2.355, 38.95], [-2.695, 38.695],
          [-2.93, 38.565], [-3.32, 38.185], [-3.625, 38.035], [-3.8, 37.97], [-4.17, 38.045], [-4.38, 38.02],
          [-4.78, 37.88], [-4.93, 37.675], [-5.08, 37.54], [-5.3, 37.52], [-5.645, 37.47], [-5.99, 37.39],
          [-5.97, 37.29], [-5.94, 36.98], [-6.17, 36.785], [-6.23, 36.6], [-6.18, 36.53], [-6.215, 36.455],
          [-6.29, 36.53],
        ],
      },
    ],
    label: [-0.38, 39.47],
    note: 'The longest Roman road in Spain. Between 8 and 2 BCE Augustus rebuilt an older track, known as the Way of Heracles, and his milestones gave it his name. From Saetabis to Castulo this is the old inland line. Strabo says the road of his day went round nearer the coast, by Carthago Nova.',
    sources: ['Strabo 3.4.9', 'CIL 2.4701', 'Pierre Sillieres, Les voies de communication de l\'Hispanie meridionale'],
  },
  {
    id: 'via-sebaste',
    kind: 'road',
    name: 'Via Sebaste',
    rome: true,
    by: 'the emperor Augustus, through his governor Cornutus Arruntius Aquila',
    rank: 3,
    course: 'Perge to Antioch of Pisidia, and on to Iconium and Lystra',
    stretches: [
      {
        from: -6,
        // perge, the climax pass, comama, burdur, conana, apollonia, tymandus, the head of lake
        // hoyran, antioch of pisidia, neapolis, kireli, pappa, iconium, lystra
        path: [
          [30.855, 36.96], [30.575, 37.135], [30.45, 37.333], [30.29, 37.72], [30.52, 37.955], [30.45, 38.085],
          [30.607, 38.104], [30.7, 38.2], [30.78, 38.32], [30.95, 38.34], [31.19, 38.3], [31.365, 38.08], [31.6, 37.93],
          [31.93, 37.9], [32.49, 37.875], [32.338, 37.602],
        ],
      },
    ],
    label: [31.19, 38.3],
    note: 'Sebaste is Greek for Augusta, so this is another Augustan road. It tied together the veteran colonies Augustus had planted among the hill peoples of Pisidia, and its milestones count from Antioch.',
    sources: ["Augustus's milestones along it, of 6 BCE", 'Stephen Mitchell, Anatolia: Land, Men and Gods in Asia Minor', 'David French, Roman Roads and Milestones of Asia Minor'],
  },
  {
    id: 'danube-road',
    kind: 'road',
    name: 'The Danube road',
    rome: true,
    approx: true,
    rank: 2,
    course: 'Singidunum to Durostorum, down the right bank of the Danube',
    stretches: [
      {
        // the inscriptions of tiberius's legions in the upper gorge, 33 to 34
        from: 34,
        approx: false,
        course: 'Singidunum to Taliata, in the gorge',
        // singidunum, tricornium, mons aureus, margum, viminacium, lederata, pincum, cuppae, novae
        // (cezava), smorna, taliata
        path: [
          [20.45, 44.82], [20.65, 44.74], [20.93, 44.665], [21.07, 44.71], [21.21, 44.73], [21.33, 44.81],
          [21.52, 44.765], [21.63, 44.655], [21.92, 44.63], [22.03, 44.53], [22.15, 44.465],
        ],
      },
      {
        // trajan's inscription in the lower gorge, 100; below the gorge no stone dates the road
        from: 100,
        course: 'Taliata to Durostorum',
        // taliata, trajan's inscription, transdierna, diana, egeta, aquae, dorticum, bononia,
        // ratiaria, almus, augustae, oescus, utus, dimum, novae, iatrus, trimammium, sexaginta
        // prista, appiaria, transmarisca,
        // durostorum
        path: [
          [22.15, 44.465], [22.305, 44.655], [22.41, 44.685], [22.545, 44.655], [22.45, 44.47], [22.585, 44.29],
          [22.73, 44.18], [22.87, 43.99],
          [22.91, 43.815], [23.235, 43.825], [23.83, 43.72], [24.465, 43.71], [24.77, 43.69], [25.125, 43.645],
          [25.39, 43.61], [25.58, 43.62], [25.76, 43.695], [25.95, 43.85], [26.25, 44.0], [26.61, 44.05], [27.26, 44.12],
        ],
      },
    ],
    label: [22.15, 44.465],
    note: "Tiberius's legions cut its first stretch through the gorge of the Iron Gates in 33 and 34 CE, part of it on beams let into the cliff above the water. Trajan's inscription of 100, still on the cliff, says he cut the mountain back and remade the road. Below the gorge its dates are a guess.",
    sources: ['CIL 3.1698', 'ILS 5863', 'Miroslava Mirkovic, Moesia Superior: Eine Provinz an der mittleren Donau'],
  },
  {
    id: 'via-claudia-augusta',
    kind: 'road',
    name: 'Via Claudia Augusta',
    rome: true,
    by: 'the emperor Claudius',
    rank: 2,
    course: 'The Po and Altinum to the Danube over the Reschen pass',
    stretches: [
      {
        // the milestone at rabland: from the po to the danube
        from: 46,
        course: 'Hostilia on the Po to the Danube',
        // hostilia, verona, the chiusa, ad palatium, sarni, tridentum, salurnis, endidae, pons
        // drusi, maia, rabland, schlanders, mals, the reschen pass, nauders, pfunds, prutz, landeck,
        // imst, the fern pass, lermoos, reutte, foetes, schongau, abodiacum, ad novas, augusta
        // vindelicum, submuntorium, the danube
        path: [
          [11.135, 45.07], [10.993, 45.44], [10.83, 45.58], [11.0, 45.76], [11.04, 45.89], [11.12, 46.07],
          [11.21, 46.24], [11.275, 46.315], [11.34, 46.495], [11.16, 46.67], [11.065, 46.67], [10.77, 46.625],
          [10.545, 46.69], [10.51, 46.835], [10.5, 46.89], [10.54, 46.97], [10.66, 47.08], [10.565, 47.14],
          [10.74, 47.24], [10.84, 47.365], [10.88, 47.4], [10.72, 47.49], [10.7, 47.57], [10.87, 47.82],
          [10.915, 47.91], [10.87, 48.05], [10.9, 48.37], [10.82, 48.665], [10.78, 48.72],
        ],
      },
      {
        // the milestone at cesiomaggiore: from altinum to the danube
        from: 47,
        course: 'Altinum to Tridentum',
        // altinum, treviso, montebelluna, quero, feltria, primolano, ausugum, pergine, tridentum
        path: [
          [12.4, 45.545], [12.245, 45.665], [12.045, 45.775], [11.93, 45.92], [11.91, 46.02], [11.7, 45.965],
          [11.455, 46.05], [11.24, 46.065], [11.12, 46.07],
        ],
      },
    ],
    label: [11.04, 45.89],
    note: 'Its two surviving milestones say that Drusus opened the way over the Alps in his war of 15 BCE and that his son Claudius built the road in 46 and 47 CE, from the Po and from Altinum to the Danube, 350 miles. It crossed the main ridge at the Reschen pass.',
    sources: ['CIL 5.8002', 'CIL 5.8003'],
  },
  {
    id: 'via-militaris',
    kind: 'road',
    name: 'Via Militaris',
    rome: true,
    approx: true,
    rank: 1,
    course: 'Singidunum to Byzantium by Naissus, Serdica and Hadrianopolis',
    stretches: [
      {
        // the inscription of nero's procurator in thrace
        from: 61,
        // singidunum, mons aureus, margum, viminacium, municipium, idimum, horreum margi,
        // praesidium pompei, naissus, remesiana, turres, dimitrovgrad, meldia, serdica, vakarel,
        // helice, the succi pass, bona mansio, bessapara, philippopolis, parembole, ranilum, arzus,
        // castra rubra, burdipta, hadrianopolis, ostudizo, burtudizon, bergule, drusipara,
        // tzurulum, perinthus, kinali, selymbria, athyras, rhegion, byzantium
        path: [
          [20.45, 44.82], [20.93, 44.665], [21.07, 44.71], [21.21, 44.73], [21.33, 44.45], [21.42, 44.02],
          [21.375, 43.93], [21.7, 43.54], [21.9, 43.32], [22.31, 43.22], [22.59, 43.155], [22.78, 43.015],
          [22.93, 42.92], [23.32, 42.7], [23.71, 42.55], [23.815, 42.435], [23.92, 42.355], [24.05, 42.28],
          [24.33, 42.19], [24.75, 42.15], [25.05, 42.19], [25.3, 42.13], [25.71, 42.07], [25.9, 41.93],
          [26.2, 41.765], [26.56, 41.68], [26.82, 41.55], [27.09, 41.43], [27.36, 41.405], [27.535, 41.3],
          [27.8, 41.16], [27.955, 40.975], [27.96, 41.035], [28.1, 41.095], [28.25, 41.085], [28.33, 41.085],
          [28.46, 41.045], [28.58, 41.03], [28.78, 41.0], [28.98, 41.01],
        ],
      },
    ],
    label: [23.32, 42.7],
    note: "The diagonal road across the Balkans, the army's land route from the Danube to the Bosporus. Its first dated trace is of 61 CE, when Nero's procurator in Thrace put up inns and lodgings along the military roads there.",
    sources: ['CIL 3.6123', 'Itinerarium Burdigalense', 'Itinerarium Antonini'],
  },
  {
    id: 'watling-street',
    kind: 'road',
    name: 'Watling Street',
    rome: true,
    approx: true,
    rank: 2,
    course: 'Rutupiae to Londinium, and on to Viroconium on the Severn',
    stretches: [
      {
        // the invasion
        from: 43,
        course: 'Rutupiae to Londinium',
        // rutupiae, durovernum, durolevum, sittingbourne, durobrivae, vagniacis, noviomagus,
        // shooter's hill, londinium
        path: [
          [1.33, 51.295], [1.08, 51.28], [0.87, 51.31], [0.735, 51.34], [0.505, 51.39], [0.32, 51.43],
          [0.18, 51.45], [0.07, 51.47], [-0.09, 51.51],
        ],
      },
      {
        from: 50,
        course: 'Londinium to Viroconium',
        // londinium, sulloniacis, verulamium, durocobrivis, magiovinium, lactodurum, bannaventa,
        // tripontium, venonis, manduessedum, letocetum, pennocrucium, uxacona, viroconium
        path: [
          [-0.09, 51.51], [-0.3, 51.635], [-0.36, 51.75], [-0.52, 51.885], [-0.715, 51.995], [-0.99, 52.13],
          [-1.1, 52.28], [-1.2, 52.4], [-1.305, 52.5], [-1.53, 52.57], [-1.855, 52.655], [-2.115, 52.69],
          [-2.4, 52.7], [-2.645, 52.67],
        ],
      },
    ],
    note: "The Saxons' name for the road the invading army laid from its landing place at Rutupiae to the Thames in 43 CE, and over the next years northwest to Viroconium on the Severn. No inscription dates it. Boudica's last battle, in 60 or 61, is thought to have been fought somewhere along it.",
    sources: ['Itinerarium Antonini (Iter Britanniarum 2)', 'Ivan Margary, Roman Roads in Britain'],
  },
  {
    id: 'fosse-way',
    kind: 'road',
    name: 'The Fosse Way',
    rome: true,
    approx: true,
    rank: 2,
    course: 'Isca of the Dumnonii to Lindum',
    stretches: [
      {
        from: 47,
        // isca, honiton, dinnington, lindinis, shepton mallet, aquae sulis, north wraxall,
        // corinium, bourton, dorn, halford, chesterton, venonis, ratae, vernemetum, margidunum, ad
        // pontem, crococalana, lindum
        path: [
          [-3.53, 50.72], [-3.19, 50.8], [-2.85, 50.91], [-2.68, 51.0], [-2.55, 51.19], [-2.36, 51.38],
          [-2.24, 51.48], [-1.97, 51.715], [-1.76, 51.885], [-1.7, 51.99], [-1.62, 52.11], [-1.48, 52.22],
          [-1.305, 52.5], [-1.14, 52.635], [-1.04, 52.82], [-0.96, 52.965], [-0.89, 53.04], [-0.74, 53.12],
          [-0.54, 53.235],
        ],
      },
    ],
    note: 'It runs from Exeter to Lincoln, and between Ilchester and Lincoln it is never more than six miles from a straight line. Many think it began around 47 CE as the road behind the first frontier of the new province, though no ancient writer mentions it. The name is medieval, from the ditch beside it.',
    sources: ['Ivan Margary, Roman Roads in Britain', 'Tacitus, Annals 12.31'],
  },
  {
    id: 'ermine-street',
    kind: 'road',
    name: 'Ermine Street',
    rome: true,
    approx: true,
    rank: 2,
    course: 'Londinium to Lindum, and on to Eboracum',
    stretches: [
      {
        from: 47,
        course: 'Londinium to Lindum',
        // londinium, enfield, ware, braughing, royston, durovigutum, durobrivae, great casterton,
        // colsterworth, causennae, lindum
        path: [
          [-0.09, 51.51], [-0.07, 51.66], [-0.03, 51.81], [0.02, 51.9], [-0.02, 52.05], [-0.175, 52.32],
          [-0.36, 52.565], [-0.515, 52.69], [-0.62, 52.81], [-0.535, 52.98], [-0.54, 53.235],
        ],
      },
      {
        // the ninth legion moved to eboracum in 71
        from: 71,
        course: 'Lindum to Eboracum',
        // lindum, owmby, the humber at winteringham, petuaria, shiptonthorpe, barmby moor, eboracum
        path: [
          [-0.54, 53.235], [-0.53, 53.38], [-0.595, 53.69], [-0.575, 53.73], [-0.7, 53.88], [-0.82, 53.93],
          [-1.08, 53.96],
        ],
      },
    ],
    note: 'The road north from London to Lincoln, laid by the army in the years after the invasion of 43 CE, and carried on over the Humber to York when the Ninth Legion moved there in 71. No inscription dates it, and the name is Saxon.',
    sources: ['Itinerarium Antonini (Iter Britanniarum 5)', 'Ivan Margary, Roman Roads in Britain'],
  },
  {
    id: 'dere-street',
    kind: 'road',
    name: 'Dere Street',
    rome: true,
    approx: true,
    rank: 3,
    course: 'Eboracum to the Forth',
    stretches: [
      {
        from: 80,
        // eboracum, isurium, cataractonium, scotch corner, morbium, vinovia, longovicium,
        // vindomora, corstopitum, habitancum, bremenium, chew green, cappuck, trimontium, oxton,
        // soutra, elginhaugh, inveresk
        path: [
          [-1.08, 53.96], [-1.38, 54.09], [-1.65, 54.375], [-1.67, 54.44], [-1.675, 54.535], [-1.675, 54.675],
          [-1.755, 54.82], [-1.84, 54.895], [-2.03, 54.975], [-2.17, 55.17], [-2.265, 55.28], [-2.33, 55.375],
          [-2.5, 55.47], [-2.69, 55.6], [-2.79, 55.78], [-2.87, 55.82], [-3.09, 55.89], [-3.05, 55.935],
        ],
      },
    ],
    note: "The road from York to the Forth, built as Agricola's army marched north around 80 CE. It crossed the line where Hadrian's Wall would later stand near Corbridge, went over the Cheviots at Chew Green, and stayed the main road into Scotland for centuries.",
    sources: ['Tacitus, Agricola 20-23', 'Ivan Margary, Roman Roads in Britain'],
  },
  {
    id: 'stanegate',
    kind: 'road',
    name: 'The Stanegate',
    rome: true,
    approx: true,
    rank: 3,
    course: 'Corstopitum to Luguvalium, between Tyne and Solway',
    km: 61,
    stretches: [
      {
        from: 80,
        // corstopitum, newbrough, vindolanda, magnis, nether denton, brampton old church, luguvalium
        path: [
          [-2.03, 54.975], [-2.2, 55.005], [-2.36, 54.99], [-2.52, 54.985], [-2.635, 54.97], [-2.765, 54.945],
          [-2.94, 54.895],
        ],
      },
    ],
    note: "The stone road, in the speech of the medieval north. It ran from Corbridge to Carlisle between Tyne and Solway, built in Agricola's time or soon after. Its forts, Vindolanda among them, were the frontier of Britain before Hadrian's Wall went up just to the north.",
    sources: ['Ivan Margary, Roman Roads in Britain', 'David Breeze and Brian Dobson, Hadrian\'s Wall'],
  },
  {
    id: 'via-nova-traiana',
    kind: 'road',
    name: 'Via Nova Traiana',
    rome: true,
    by: 'the emperor Trajan, through his governor Gaius Claudius Severus',
    rank: 2,
    course: 'Bostra to Aila on the Red Sea',
    stretches: [
      {
        from: 111,
        course: 'Philadelphia to Petra and Aila',
        // philadelphia, esbus, madaba, dibon, rabbathmoba, charachmoba, the wadi al-hasa, thana,
        // negla, petra, zadagatta, auara, praesidium, aila
        path: [
          [35.93, 31.95], [35.81, 31.8], [35.795, 31.715], [35.775, 31.5], [35.74, 31.27], [35.705, 31.18],
          [35.75, 30.98], [35.605, 30.84], [35.53, 30.53], [35.44, 30.33], [35.5, 30.16], [35.345, 29.95],
          [35.2, 29.72], [35, 29.53],
        ],
      },
      {
        from: 114,
        course: 'Bostra to Philadelphia',
        // bostra, hatita, philadelphia
        path: [[36.48, 32.52], [36.16, 32.18], [35.93, 31.95]],
      },
    ],
    label: [35.705, 31.18],
    note: 'It ran the length of the province Rome made of the Nabataean kingdom in 106 CE. Its milestones say the governor opened and paved it from the borders of Syria to the Red Sea. The dated ones run from 111, south of Philadelphia, to 114 on the leg to Bostra.',
    sources: ['ILS 5834', 'David Graf, The Via Nova Traiana in Arabia Petraea'],
  },
  {
    id: 'via-theveste',
    kind: 'road',
    name: 'The road from Carthage to Theveste',
    rome: true,
    by: "the Third Augustan Legion, under Hadrian's legate Publius Metilius Secundus",
    rank: 3,
    course: 'Carthage to Theveste',
    km: 284,
    stretches: [
      {
        from: 123,
        // carthage, north of the lake, tunes, sicilibba, membressa, tichilla, tignica, (thugga lies beside the
        // line), musti, thacia, lares, althiburos, ammaedara, theveste
        path: [
          [10.32, 36.85], [10.21, 36.855], [10.17, 36.8], [9.92, 36.7], [9.61, 36.65], [9.445, 36.55], [9.36, 36.525],
          [9.145, 36.335], [9.02, 36.25], [8.87, 36.06], [8.785, 35.875], [8.455, 35.565], [8.12, 35.405],
        ],
      },
    ],
    note: "Its milestones give the length to the pace: 191 miles and 740 paces from Carthage to the legion's old base at Theveste. It was the trunk road of Roman Africa, through the grain country of the Bagradas.",
    sources: ['ILS 5835 (CIL 8.22173)', 'Pierre Salama, Les voies romaines de l\'Afrique du Nord'],
  },
  {
    id: 'via-hadriana',
    kind: 'road',
    name: 'Via Hadriana',
    rome: true,
    by: 'the emperor Hadrian',
    rank: 2,
    course: 'Antinoopolis to the Red Sea, and down its coast to Berenice',
    km: 800,
    stretches: [
      {
        from: 137,
        // antinoopolis, the wadi tarfa, the coast near ras gharib, abu sha'ar, safaga, myos hormos,
        // marsa nakari, berenice, with points just behind the shore between them
        path: [
          [30.88, 27.81], [31.9, 28.2], [33.0, 28.35], [33.4, 27.65], [33.68, 27.37], [33.94, 26.75],
          [33.92, 26.62], [34.0, 26.42], [34.15, 26.25], [34.24, 26.16], [34.96, 24.925], [35.05, 24.68],
          [35.15, 24.45], [35.27, 24.27], [35.4, 24.05], [35.47, 23.91],
        ],
      },
    ],
    label: [33.68, 27.37],
    note: 'Hadrian founded Antinoopolis on the Nile in 130 CE, where his favorite Antinous had drowned, and gave it a road of its own to the Red Sea trade. An inscription of 137 says it ran to Berenice through safe, level country, with wells, stations and garrisons along the way.',
    sources: ['OGIS 701', 'Steven Sidebotham and Ronald Zitterkopf, Survey of the Via Hadriana (BIFAO 97, 1997)'],
  },
  {
    id: 'strata-diocletiana',
    kind: 'road',
    name: 'Strata Diocletiana',
    rome: true,
    by: 'the emperor Diocletian',
    approx: true,
    rank: 2,
    course: 'Sura on the Euphrates to Palmyra and Damascus',
    stretches: [
      {
        // after the persian war of 297 and 298. the leg from palmyra to sura is older (a milestone
        // of 75 at arak) and is drawn with the rest, as the fortified road diocletian made of it
        from: 298,
        // sura, resafa, oriza, sukhna, arak, palmyra, khan al-hallabat, khan al-basiri, khan
        // al-manqoura, thelsee, damascus
        path: [
          [38.78, 35.9], [38.758, 35.629], [38.915, 35.095], [38.87, 34.885], [38.57, 34.64], [38.27, 34.55],
          [37.95, 34.36], [37.6, 34.15], [37.32, 33.97], [36.69, 33.64], [36.31, 33.51],
        ],
      },
    ],
    note: "Diocletian's fortified frontier road along the edge of the Syrian desert, laid out after his Persian war of 297 and 298 CE, with a fort about every twenty Roman miles. Milestones give its name. The stretch from Palmyra to the Euphrates was older, and a milestone of 75 CE was found on it at Arak.",
    sources: ['René Mouterde, La Strata Diocletiana et ses bornes milliaires (1930)', 'AE 1933.205', 'Procopius, Wars 2.1.6'],
  },
];
