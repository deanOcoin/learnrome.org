import type { LineWork } from './types';

// the long ways of trade. nobody built them, so most dates are the first good evidence that the
// way was in use, and are marked approx. a waypoint that is a city of the world layer stands on
// that city's own coordinates; the rest are the ancient site or the modern town over it

export const ROUTES: LineWork[] = [
  {
    id: 'silk-road',
    kind: 'route',
    name: 'The Silk Road',
    approx: true,
    rank: 1,
    course: "Chang'an to Antioch",
    stretches: [
      {
        // Huo Qubing took the corridor in 121 BCE
        from: -121,
        course: "Chang'an to Dunhuang, through the Hexi corridor",
        path: [
          [108.87, 34.31], // chang'an
          [107.38, 34.51], // yong
          [106.86, 34.89], // the long pass
          [105.72, 34.58], // tianshui
          [104.63, 35.0], // longxi
          [103.86, 35.38], // didao
          [103.83, 36.06], // jincheng, the yellow river crossing
          [103.26, 36.73], // lingju
          [102.87, 37.2], // the wushaoling pass
          [102.64, 37.93], // guzang
          [101.97, 38.25],
          [101.09, 38.78],
          [100.45, 38.93], // zhangye
          [99.82, 39.38],
          [98.5, 39.74], // jiuquan
          [97.04, 40.29],
          [95.78, 40.52], // anxi
          [94.66, 40.14], // dunhuang
        ],
      },
      {
        // the year after Zhang Qian came back from the Wusun, when the first envoys of the west reached the Han court
        from: -114,
        course: 'Dunhuang to Kashgar, north of the Taklamakan',
        path: [
          [94.66, 40.14], // dunhuang
          [93.864, 40.354], // the jade gate
          [89.92, 40.52], // loulan
          [89.06, 42.95], // jiaohe, in the turfan basin
          [88.65, 42.79],
          [86.57, 42.06], // karashahr
          [86.15, 41.76], // the iron gate at korla
          [84.25, 41.78], // luntai
          [82.96, 41.72], // kucha
          [80.26, 41.17], // aksu
          [78.55, 39.78],
          [75.99, 39.47], // kashgar
        ],
      },
      {
        from: -114,
        course: 'Dunhuang to Kashgar, south of the Taklamakan',
        path: [
          [94.66, 40.14], // dunhuang
          [94.06, 39.93], // the yang pass
          [88.97, 39.23], // miran
          [88.17, 39.02], // charklik
          [85.53, 38.13], // cherchen
          [82.72, 37.97], // cadota (niya)
          [81.67, 36.85], // keriya
          [79.83, 37.07], // khotan
          [77.41, 37.88],
          [77.24, 38.42], // yarkand
          [75.99, 39.47], // kashgar
        ],
      },
      {
        from: -114,
        course: 'Kashgar to Merv, by Ferghana and Samarkand',
        path: [
          [75.99, 39.47], // kashgar
          [73.9, 39.68], // irkeshtam
          [73.25, 39.73], // the alai valley
          [73.44, 40.32],
          [72.8, 40.53], // osh
          [70.94, 40.53], // kokand
          [69.62, 40.28], // alexandria eschate
          [67.84, 40.12],
          [66.98, 39.67], // maracanda (samarkand)
          [64.42, 39.78], // bukhara
          [63.57, 39.09], // the oxus crossing at amul
          [62.18, 37.66], // merv
        ],
      },
      {
        from: -114,
        course: 'Yarkand to Merv, over the Pamirs and by Bactra',
        path: [
          [77.24, 38.42], // yarkand
          [75.23, 37.77], // the stone tower (tashkurgan)
          [74.48, 37.1], // the wakhjir pass
          [73.45, 36.99],
          [72.57, 37.0], // wakhan
          [71.6, 36.71], // ishkashim
          [70.58, 37.12],
          [69.53, 36.74],
          [68.86, 36.73], // kunduz
          [67.7, 36.7], // khulm
          [66.9, 36.76], // bactra
          [65.79, 36.69], // yemshi tepe, beside tillya tepe
          [64.78, 35.92],
          [63.33, 35.58], // the murghab, followed down to merv
          [62.18, 37.66], // merv
        ],
      },
      {
        // the order of Isidore's Parthian Stations, read west from Merv
        from: -114,
        course: 'Merv to Seleucia on the Tigris, across Parthia',
        path: [
          [62.18, 37.66], // merv
          [60.5, 37.38],
          [59.6, 37.35], // apauarctica (abivard)
          [58.2, 37.95], // nisa
          [57.33, 37.47],
          [56.38, 36.95],
          [54.97, 36.42],
          [54.11, 35.95], // hecatompylos
          [53.39, 35.57],
          [52.3, 35.3], // the caspian gates
          [51.44, 35.59], // rhagae
          [50.36, 35.02],
          [48.52, 34.81], // ecbatana
          [47.96, 34.5], // concobar
          [47.44, 34.39], // behistun
          [47.07, 34.31],
          [45.87, 34.46], // the zagros gates
          [45.38, 34.35],
          [44.58, 33.09], // ctesiphon
          [44.52, 33.09], // seleucia
        ],
      },
      {
        from: -114,
        course: 'Seleucia to Antioch, up the Euphrates to Zeugma',
        path: [
          [44.52, 33.09], // seleucia
          [42.83, 33.64], // hit
          [41.98, 34.37], // anatha
          [40.73, 34.75], // dura-europos
          [40.45, 35.16], // circesium
          [39.02, 35.95], // nicephorium
          [38.42, 36.98], // anthemusias
          [37.87, 37.06], // zeugma
          [37.95, 36.53], // hierapolis
          [37.16, 36.2], // beroea
          [36.16, 36.2], // antioch
        ],
      },
      {
        // the first of Palmyra's caravan inscriptions is of 19 CE. Aurelian ended the trade in 273
        from: 19,
        to: 273,
        course: 'the desert way from the Euphrates by Palmyra',
        path: [
          [42.83, 33.64], // hit
          [38.27, 34.55], // palmyra
          [36.71, 34.73], // emesa
          [36.75, 35.13], // epiphania
          [36.4, 35.42], // apamea
          [36.16, 36.2], // antioch
        ],
      },
    ],
    note: "Nobody in antiquity called it that. The name is a German geographer's, from 1877, for many caravan tracks worked in relays, and few traders went the whole way. It is drawn from 121 BCE, when Han armies took the Hexi corridor, and west of Dunhuang from the embassies that followed Zhang Qian a few years later.",
    sources: ['Sima Qian, Shiji 123', 'Ban Gu, Hanshu 96', 'Ptolemy, Geography 1.11-12', 'Isidore of Charax, Parthian Stations', 'Michal Gawlikowski, Palmyra as a Trading Centre', 'Valerie Hansen, The Silk Road: A New History'],
  },
  {
    id: 'incense-route',
    kind: 'route',
    name: 'The Incense Route',
    approx: true,
    rank: 1,
    course: 'Shabwa to Gaza',
    stretches: [
      {
        from: -750,
        // the overland trade faded in the third century ce, as ships took it
        to: 250,
        path: [
          [47.02, 15.37], // shabwa
          [45.82, 15], // timna
          [45.33, 15.43], // marib
          [44.82, 16.13], // qarnaw
          [44.18, 17.49], // najran
          [43.52, 19.53], // tathlith
          [42.6, 20.0], // bisha
          [41.65, 21.22],
          [39.61, 24.47], // yathrib
          [39.29, 25.7], // khaybar
          [37.915, 26.655], // dedan
          [37.95, 26.79], // hegra
          [36.57, 28.38], // tabuk
          [35.73, 30.19],
          [35.44, 30.33], // petra
          [34.774, 30.794], // oboda
          [34.652, 31.097], // elusa
          [34.46, 31.51], // gaza
        ],
      },
    ],
    note: 'Frankincense and myrrh from south Arabia went north on camels to the Mediterranean. Pliny counts 65 stages from Timna to Gaza, with something to pay all the way, here for water, there for fodder, lodging or a toll, until each camel had cost 688 denarii by the time it reached the sea.',
    sources: ['Pliny, Natural History 12.63-65', 'Strabo 16.4.4', 'Nigel Groom, Frankincense and Myrrh'],
  },
  {
    id: 'monsoon-route',
    kind: 'route',
    sea: true,
    name: 'The monsoon route to India',
    approx: true,
    rank: 1,
    course: "Egypt's Red Sea ports to Barygaza and Muziris",
    stretches: [
      {
        from: -118,
        course: 'Berenice to Muziris',
        path: [
          [35.47, 23.91], // berenice
          [36.0, 23.6],
          [37.9, 21.5],
          [39.9, 18.0],
          [41.3, 16.3],
          [42.5, 14.6],
          [43.02, 13.75],
          [43.15, 13.0],
          [43.36, 12.56], // the strait, off ocelis
          [44.3, 12.15],
          [47.6, 13.3],
          [48.34, 14.03], // qana
          [48.45, 13.85],
          [52.5, 13.3], // north of socotra
          [64.0, 12.0],
          [76.21, 10.15], // muziris
        ],
      },
      {
        from: -118,
        course: 'Qana to Barygaza',
        path: [
          [48.34, 14.03], // qana
          [48.45, 13.85],
          [49.4, 14.2],
          [52.4, 15.2], // off cape syagrus
          [71.5, 20.4],
          [72.35, 21.1],
          [72.62, 21.65], // the mouth of the narmada
          [72.98, 21.7], // barygaza
        ],
      },
      {
        from: -118,
        course: 'Cape Syagrus to the mouth of the Indus',
        path: [
          [52.4, 15.2], // off cape syagrus
          [67.15, 24.35],
          [67.52, 24.75], // barbarikon
        ],
      },
      {
        // the world layer has myos hormos deserted by about 250
        from: -118,
        to: 250,
        course: 'Myos Hormos, down the Red Sea',
        path: [
          [34.24, 26.16], // myos hormos
          [34.9, 25.6],
          [36.2, 24.0],
          [37.9, 21.5],
        ],
      },
    ],
    note: 'Eudoxus of Cyzicus is the first Greek we hear of who sailed it, about 118 BCE, and under the Ptolemies few followed. Strabo, who was in Egypt under Augustus, heard that 120 ships a year now left Myos Hormos for India. They went out on the summer monsoon and came home on the winter one.',
    sources: ['Strabo 2.3.4', 'Strabo 2.5.12', 'Periplus of the Erythraean Sea 57', 'Pliny, Natural History 6.101-106'],
  },
  {
    id: 'alexandria-grain-run',
    kind: 'route',
    sea: true,
    name: 'The grain run from Alexandria',
    rome: true,
    rank: 1,
    course: 'Alexandria to Puteoli and later Portus, and from 330 to Constantinople',
    stretches: [
      {
        // the course of the two Alexandrian ships in Acts 27-28
        from: -30,
        to: 330,
        course: 'Alexandria to Puteoli',
        path: [
          [29.92, 31.2], // alexandria
          [29.99, 36.26], // myra
          [29.95, 36.1],
          [29.5, 36.0],
          [27.45, 35.2],
          [26.3, 34.7], // under the lee of crete
          [24.1, 34.6],
          [14.75, 35.72], // off malta
          [15.42, 37.02],
          [15.29, 37.06], // syracuse
          [15.65, 38.11], // rhegium
          [15.55, 38.19], // messana
          [15.69, 38.275],
          [14.15, 40.5],
          [14.12, 40.82], // puteoli
        ],
      },
      {
        from: 330,
        course: 'Alexandria to Constantinople',
        path: [
          [29.92, 31.2], // alexandria
          [28.5, 36.3],
          [28.22, 36.44], // rhodes
          [27.84, 36.46],
          [27.45, 36.57],
          [27.24, 36.7],
          [26.72, 36.62],
          [26.62, 36.95],
          [25.75, 37.5],
          [25.72, 38.45],
          [25.65, 39.2],
          [25.9, 39.87], // off tenedos
          [26.13, 40.015], // the mouth of the hellespont
          [26.27, 40.065],
          [26.355, 40.105],
          [26.41, 40.19], // abydos
          [26.5, 40.27],
          [26.7, 40.385],
          [27.1, 40.53],
          [27.9, 40.78],
          [28.9, 40.92],
          [28.98, 41.01], // constantinople
        ],
      },
    ],
    note: "Egypt's wheat fed the city of Rome for four months of every year, or so Josephus has King Agrippa say. The big ships from Alexandria made for Puteoli, where Seneca watched the town crowd onto the docks when the boats that ran ahead of the fleet came in sight, and later for Portus. From 330 the harvest went to Constantinople.",
    sources: ['Josephus, Jewish War 2.386', 'Seneca, Letters 77.1-2', 'Acts 27-28', 'Lucian, The Ship 7-9', 'Procopius, Buildings 5.1'],
  },
  {
    id: 'amber-road',
    kind: 'route',
    name: 'The Amber Road',
    approx: true,
    rank: 2,
    course: 'The Baltic coast to Aquileia',
    stretches: [
      {
        from: -1000,
        path: [
          [18.63, 54.26], // the mouth of the vistula
          [18.44, 53.41],
          [18.26, 52.8],
          [18.25, 52.22],
          [18.09, 51.76], // calisia
          [17.93, 50.67],
          [18.22, 50.09],
          [17.73, 49.55], // the moravian gate
          [17.25, 49.59],
          [17.13, 48.85], // down the morava
          [16.86, 48.11], // carnuntum
          [16.59, 47.68], // scarbantia
          [16.62, 47.23], // savaria
          [15.87, 46.42], // poetovio
          [15.26, 46.23], // celeia
          [14.51, 46.05], // emona
          [14.06, 45.86], // the pear tree pass
          [13.37, 45.77], // aquileia
        ],
      },
    ],
    note: "Baltic amber had been coming south to the head of the Adriatic since the Bronze Age, long before Aquileia was there to carve it. In Nero's reign a Roman knight was sent north to bring some back for the arena, and Pliny, who heard of the trip, put the amber coast about 600 miles from Carnuntum on the Danube.",
    sources: ['Pliny, Natural History 37.43-45', 'Tacitus, Germania 45'],
  },
  {
    id: 'phoenician-sea-road',
    kind: 'route',
    sea: true,
    name: 'The Phoenician sea road',
    approx: true,
    rank: 1,
    course: 'Tyre to Carthage and Gades',
    stretches: [
      {
        from: -814,
        to: -146,
        course: 'Tyre to Carthage',
        path: [
          [35.2, 33.27], // tyre
          [33.63, 34.92], // kition
          [33.65, 34.75],
          [33.05, 34.48],
          [32.3, 34.6],
          [27.45, 35.2],
          [26.3, 34.7],
          [24.1, 34.6],
          [14.2, 35.72], // south of malta
          [13.2, 36.6],
          [11.9, 37.15],
          [11.15, 37.2], // cape bon
          [10.32, 36.85], // carthage
        ],
      },
      {
        from: -800,
        // gades went over to rome in 206 bce (livy 28.37)
        to: -206,
        course: 'Carthage to Gades',
        path: [
          [10.32, 36.85], // carthage
          [10.45, 37.25],
          [9.02, 38.98], // nora
          [8.6, 38.7],
          [1.6, 38.85],
          [1.44, 38.91], // ebusus
          [1.415, 38.81], // between ibiza and formentera
          [1.2, 38.75],
          [-0.5, 37.45],
          [-2.15, 36.6],
          [-2.75, 36.62],
          [-3.02, 36.75], // abdera
          [-3.4, 36.66],
          [-3.69, 36.73], // sexi
          [-4.0, 36.68],
          [-4.42, 36.72], // malaka
          [-4.6, 36.45],
          [-5.3, 36.05],
          [-5.6, 35.95], // the strait
          [-6.05, 36.0],
          [-6.38, 36.42],
          [-6.29, 36.53], // gades
        ],
      },
    ],
    note: 'Ships from Tyre went the length of the Mediterranean for Spanish silver and planted ports along the way. Carthage began as one of them and Gades, out beyond the Strait, as another. As late as 162 BCE a Carthaginian ship was still carrying the customary first fruits to Tyre for the gods of its founders.',
    sources: ['Thucydides 6.2.6', 'Strabo 3.5.5', 'Diodorus 5.35', 'Polybius 31.12', 'Maria Eugenia Aubet, The Phoenicians and the West'],
  },
  {
    id: 'pontic-grain-route',
    kind: 'route',
    sea: true,
    name: 'The Pontic grain route',
    approx: true,
    rank: 1,
    course: 'Panticapaeum to Athens, through the Bosporus and the Hellespont',
    stretches: [
      {
        // regular reliance on pontic grain is not in evidence before about 400. the last gift we hear of is Spartocus III's, 285/4
        from: -400,
        to: -280,
        path: [
          [36.47, 45.35], // panticapaeum
          [36.53, 45.32],
          [36.5, 45.25],
          [36.45, 45.0],
          [36.2, 44.9],
          [35.75, 44.93],
          [35.4, 45.04], // theodosia
          [35.45, 44.9],
          [35.1, 44.7],
          [34.2, 44.35],
          [33.7, 44.3], // the ram's brow, crimea's southern cape
          [29.13, 41.24], // the mouth of the bosporus
          [29.09, 41.185], // hieron
          [29.07, 41.165],
          [29.075, 41.13],
          [29.07, 41.105],
          [29.06, 41.085],
          [28.98, 41.01], // byzantium
          [28.9, 40.92],
          [27.9, 40.78],
          [27.1, 40.53],
          [26.7, 40.385],
          [26.5, 40.27],
          [26.41, 40.19], // abydos
          [26.355, 40.105],
          [26.27, 40.065],
          [26.13, 40.015], // the mouth of the hellespont
          [25.9, 39.75],
          [25.3, 39.7], // south of lemnos
          [24.85, 38.8], // off skyros
          [24.66, 38.1],
          [24.64, 37.96], // between euboea and andros
          [24.45, 37.86], // off geraistos
          [24.13, 37.6],
          [23.98, 37.6], // sounion
          [23.65, 37.82],
          [23.65, 37.94], // piraeus
        ],
      },
    ],
    note: "Athens could not grow enough grain to feed itself. In the 350s BCE about half of what it bought came from the Bosporan kings of the Crimea, 400,000 medimnoi a year by Demosthenes's count. In 340 BCE Philip of Macedon caught the grain fleet waiting at the mouth of the Bosporus and took 230 ships, Philochorus says.",
    sources: ['Demosthenes 20.31-33', 'Philochorus, FGrH 328 F 162', 'IG II2 653', 'Alfonso Moreno, Feeding the Democracy'],
  },
  {
    id: 'brundisium-crossing',
    kind: 'route',
    sea: true,
    what: 'A sea crossing',
    name: 'The Brundisium crossing',
    rome: true,
    rank: 2,
    course: 'Brundisium to Dyrrhachium',
    stretches: [
      {
        from: -229,
        path: [
          [17.94, 40.64], // brundisium
          [19.45, 41.31], // dyrrhachium
        ],
      },
    ],
    note: 'This was the short way from Italy to the East. A Roman army first went over in 229 BCE, and once the Via Egnatia ran on from Dyrrhachium the crossing joined it to the Via Appia. With a fair wind it took a day: Cicero, coming home from exile in 57 BCE, left Dyrrhachium on the 4th of August and landed on the 5th.',
    sources: ['Polybius 2.11', 'Cicero, Letters to Atticus 4.1.4', 'Strabo 6.3.8'],
  },
];
