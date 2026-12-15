import type { LineWork } from './types';

// frontier works that run as a line. waypoints are the forts along each, in order; where the
// line itself is only known between surveyed stretches (the Qin wall) they are the districts
// its remains lie in, and the work is marked approx

export const WALLS: LineWork[] = [
  {
    id: 'hadrians-wall',
    kind: 'wall',
    name: "Hadrian's Wall",
    by: "Hadrian's three legions in Britain",
    rome: true,
    rank: 2,
    // the garrison thinned out over years: 410 is the conventional end of roman britain
    toApprox: true,
    course: 'Wallsend on the Tyne to Bowness on the Solway',
    km: 117,
    stretches: [
      {
        from: 122,
        // the conventional end of Roman rule in Britain. some forts were lived in for a century more
        to: 410,
        path: [
          [-1.532, 54.988], // segedunum
          [-1.611, 54.969], // pons aelius
          [-1.663, 54.976], // condercum
          [-1.826, 55.0], // vindobala
          [-2.007, 55.008], // onnum
          [-2.139, 55.026], // cilurnum
          [-2.223, 55.036], // brocolitia
          // housesteads and great chesters lie on the straight line between these two, within a km of it
          [-2.523, 54.985], // magnis
          [-2.602, 54.989], // banna
          [-2.764, 54.963], // camboglanna
          [-2.937, 54.905], // uxelodunum
          [-3.049, 54.923], // aballava
          [-3.148, 54.928],
          [-3.214, 54.953], // maia
        ],
      },
    ],
    note: "It ran from sea to sea, with a small fort at every mile and two turrets between. Hadrian came to Britain in 122 and the legions began that year. It was left for the Antonine Wall about 142, manned again some twenty years later, and held until Rome let Britain go.",
    sources: ['Historia Augusta, Hadrian 11.2', 'RIB 1638', "David Breeze and Brian Dobson, Hadrian's Wall"],
    event: 'hadrians-wall-122ce',
  },
  {
    id: 'antonine-wall',
    kind: 'wall',
    name: 'The Antonine Wall',
    by: 'the governor Lollius Urbicus, on the orders of Antoninus Pius',
    approx: true,
    rome: true,
    rank: 2,
    course: 'Old Kilpatrick on the Clyde to Carriden on the Forth',
    km: 60,
    stretches: [
      {
        from: 142,
        to: 162,
        path: [
          [-4.46, 55.925], // old kilpatrick
          [-4.414, 55.924], // duntocher
          [-4.363, 55.923], // castlehill
          [-4.33, 55.92], // bearsden
          [-4.264, 55.935], // balmuildy
          [-4.213, 55.929], // cadder
          [-4.156, 55.94], // kirkintilloch
          [-4.12, 55.946], // auchendavy
          [-4.07, 55.96], // bar hill
          [-4.026, 55.964], // croy hill
          [-3.98, 55.974], // westerwood
          [-3.945, 55.981], // castlecary
          [-3.883, 55.993], // seabegs
          [-3.856, 55.998], // rough castle
          [-3.79, 55.997], // falkirk
          [-3.733, 55.996], // mumrills
          [-3.675, 55.999], // inveravon
          [-3.635, 56.008], // kinneil
          [-3.565, 56.011], // carriden
        ],
      },
    ],
    note: "It was a rampart of turf on a stone footing, with a deep ditch in front, across the narrow waist of Scotland. The legions that built it marked their lengths on carved stone slabs. The army began to go back to Hadrian's Wall about 158, and the last of it had gone by the mid 160s.",
    sources: ['Historia Augusta, Antoninus Pius 5.4', 'David Breeze, The Antonine Wall', "William Hanson and Gordon Maxwell, Rome's North West Frontier"],
    event: 'antonine-wall-142ce',
  },
  {
    id: 'upper-german-raetian-limes',
    kind: 'wall',
    name: 'The Upper German-Raetian Limes',
    approx: true,
    rome: true,
    rank: 2,
    course: 'The Rhine at Rheinbrohl to the Danube at Eining',
    km: 550,
    stretches: [
      {
        from: 100,
        to: 260,
        course: 'the Rhine to the Main, round the Taunus and the Wetterau',
        path: [
          [7.334, 50.485], // rheinbrohl
          [7.7, 50.4], // hillscheid
          [7.745, 50.375], // arzbach
          [7.715, 50.335], // bad ems
          [7.936, 50.218], // holzhausen
          [8.015, 50.165], // kemel
          [8.207, 50.189], // zugmantel
          [8.33, 50.221], // heftrich
          [8.433, 50.233], // feldberg
          [8.57, 50.27], // saalburg
          [8.65, 50.36], // langenhain
          [8.67, 50.435], // butzbach
          [8.73, 50.51], // the northern bend at gruningen
          [8.79, 50.49], // arnsburg
          [8.9, 50.455], // inheiden
          [8.89, 50.39], // echzell
          [8.87, 50.32], // ober-florstadt
          [8.94, 50.29], // altenstadt
          [8.985, 50.22], // markobel
          [8.99, 50.16], // ruckingen
          [8.98, 50.08], // grosskrotzenburg, where the main takes over
          [8.97, 50.04], // seligenstadt
          [9.07, 49.97], // stockstadt
          [9.14, 49.91], // niedernberg
          [9.14, 49.84], // obernburg
          [9.16, 49.8], // worth
        ],
      },
      {
        // the line was moved some 30 km east about 159
        from: 159,
        to: 260,
        course: 'the forward line, Miltenberg to Lorch',
        path: [
          [9.16, 49.8], // worth
          [9.18, 49.77], // trennfurt
          [9.25, 49.7], // miltenberg
          [9.37, 49.58], // wallduern
          [9.425, 49.43], // osterburken
          [9.47, 49.31], // jagsthausen
          [9.5, 49.2], // ohringen
          [9.555, 49.08], // mainhardt
          [9.58, 48.98], // murrhardt
          [9.635, 48.875], // welzheim
          [9.69, 48.8], // lorch
        ],
      },
      {
        from: 160,
        to: 260,
        course: 'the Raetian line, Lorch to the Danube',
        path: [
          [9.69, 48.8], // lorch
          [9.77, 48.79], // schirenhof
          [9.92, 48.82], // bobingen
          [10.08, 48.835], // aalen
          [10.14, 48.91], // rainau-buch
          [10.2, 48.97], // halheim
          [10.478, 49.047], // ruffenhofen
          [10.59, 49.07], // dambach
          [10.75, 49.115], // gunzenhausen
          [10.85, 49.08], // theilenhofen
          [10.97, 49.06], // ellingen
          [11.1, 49.03], // burgsalach
          [11.19, 48.98], // petersbuch
          [11.39, 48.95], // kipfenberg
          [11.57, 48.9], // altmannstein
          [11.76, 48.87], // hienheim
          [11.78, 48.85], // eining
        ],
      },
    ],
    note: 'This line closed the corner between the Rhine and the Danube. It began as a cleared track with timber watchtowers, Hadrian gave it a palisade, and later came a bank and ditch in Upper Germany and a stone wall in Raetia. About 160 it was moved forward to run dead straight for some 80 km.',
    sources: ['Historia Augusta, Hadrian 12.6', 'Frontinus, Stratagems 1.3.10', 'Dietwulf Baatz, Der romische Limes', 'UNESCO, Frontiers of the Roman Empire'],
  },
  {
    id: 'great-wall-of-qin',
    kind: 'wall',
    name: 'The Great Wall of Qin',
    by: 'the general Meng Tian, for the First Emperor',
    approx: true,
    rank: 1,
    course: 'Lintao to Liaodong',
    // beside the wall, not on it: its own dashes struck the name through
    label: [111.13, 40.49],
    stretches: [
      {
        // the older walls of Qin, Zhao and Yan, joined and repaired
        from: -214,
        course: 'Lintao to Liaodong',
        path: [
          [104.04, 34.44], // lintao of the qin, now minxian
          [103.86, 35.38],
          [104.21, 35.14], // weiyuan
          [105.24, 35.21], // tongwei
          [105.73, 35.52], // jingning
          [106.28, 36.0], // guyuan
          [107.3, 36.57], // huanxian
          [108.17, 36.93], // wuqi
          [108.8, 37.6], // jingbian
          [109.73, 38.29], // yulin
          [110.5, 38.83], // shenmu
          [111.2, 39.85], // the yellow river at jungar
          [111.7, 40.95], // the daqing hills
          [112.57, 40.9], // zhuozi
          [113.88, 40.87], // xinghe
          [114.7, 41.15], // zhangbei
          [116.2, 41.75],
          [117.75, 41.94], // weichang
          [118.95, 42.3], // chifeng
          [119.9, 42.29], // aohan
          [120.65, 42.85], // naiman
          [121.77, 42.73], // kulun
          [122.53, 42.38], // zhangwu
          [123.4, 42.5], // faku
          [123.84, 42.29], // the liao river
        ],
      },
      {
        from: -214,
        course: 'the new line along the Yin Mountains, north of the Yellow River',
        path: [
          [107.07, 41.08], // the gaoque pass
          [108.52, 41.57],
          [110.05, 41.03], // guyang
          [111.45, 41.1], // wuchuan
          [112.57, 40.9], // zhuozi
        ],
      },
    ],
    note: 'After driving the Xiongnu from the bend of the Yellow River, Meng Tian joined the older border walls of Qin, Zhao and Yan into one line, which Sima Qian says ran more than ten thousand li from Lintao to Liaodong. It was rammed earth and piled stone. The brick wall visitors walk today is Ming work, nearly 1,800 years younger.',
    sources: ['Sima Qian, Shiji 88', 'Sima Qian, Shiji 110', 'Arthur Waldron, The Great Wall of China'],
  },
  {
    id: 'great-wall-of-han',
    kind: 'wall',
    name: 'The Great Wall of Han',
    by: 'the emperor Wu of Han',
    approx: true,
    rank: 1,
    course: 'Lingju on the Yellow River to the Jade Gate',
    // beside the wall, not on it: its own dashes struck the name through
    label: [101.73, 38.72],
    stretches: [
      {
        from: -121,
        course: 'Lingju to Jiuquan',
        path: [
          [103.26, 36.73], // lingju
          [102.9, 37.47],
          [102.85, 38.05], // east of guzang
          [101.97, 38.25],
          [101.09, 38.78],
          [100.45, 39.0], // north of zhangye
          [99.82, 39.38],
          [98.9, 39.98], // north of jiuquan
        ],
      },
      {
        // the posts from jiuquan to the jade gate follow the taking of loulan in 108 bce (shiji 123)
        from: -108,
        course: 'Jiuquan to the Jade Gate',
        path: [
          [98.9, 39.98],
          [97.7, 40.3],
          [95.78, 40.52], // along the shule river
          [94.8, 40.45],
          [93.864, 40.354], // the jade gate
        ],
      },
    ],
    note: 'As Han armies took the Hexi corridor a wall followed them west, built of rammed earth and of gravel layered with reeds, with watchtowers on to the Jade Gate and beyond. Its garrisons kept their rosters and accounts on wooden slips, and tens of thousands of those have come out of the sand.',
    sources: ['Sima Qian, Shiji 123', 'Ban Gu, Hanshu 96A', 'Aurel Stein, Serindia'],
  },
  {
    id: 'great-wall-of-gorgan',
    kind: 'wall',
    name: 'The Great Wall of Gorgan',
    by: 'the Sasanian kings of Persia',
    approx: true,
    rank: 2,
    course: 'The Caspian shore to the Pishkamar mountains',
    km: 195,
    stretches: [
      {
        from: 470,
        path: [
          [54.02, 37.11], // the old caspian shore
          [54.179, 37.14], // fort 33
          [55.01, 37.26], // fort 14
          [55.577, 37.521], // fort 1
        ],
      },
    ],
    note: 'It is a wall of fired red brick across the plain east of the Caspian, with more than thirty forts along it and a canal to supply the kilns and fill the ditch. Dates from those kilns put it in the fifth century or early in the sixth, when the enemy on the steppe was the Hephthalite Huns. King Peroz is the likeliest builder.',
    sources: ["Eberhard Sauer and others, Persia's Imperial Power in Late Antiquity"],
  },
  {
    id: 'anastasian-wall',
    kind: 'wall',
    name: 'The Anastasian Wall',
    by: 'the emperor Anastasius',
    approx: true,
    rome: true,
    rank: 3,
    course: 'The Black Sea to the Sea of Marmara, west of Constantinople',
    km: 56,
    stretches: [
      {
        from: 500,
        path: [
          // the northern half is the surveyed line (pleiades 514912). south of it the wall is drawn straight to the shore
          [28.384, 41.451], // evcik, on the black sea
          [28.375, 41.44],
          [28.366, 41.405],
          [28.365, 41.383],
          [28.352, 41.367],
          [28.349, 41.345],
          [28.334, 41.321],
          [28.316, 41.302],
          [28.298, 41.278],
          [28.276, 41.25],
          [28.264, 41.242],
          [28.175, 41.085], // the marmara shore, 6 km west of selymbria
        ],
      },
    ],
    note: 'The Long Wall of Thrace shut off the whole peninsula some 65 km west of Constantinople, so that the city had a second line far in front of its own walls. There are hints of a barrier here from 469. The wall whose ruins lie in the forest today is the one credited to Anastasius, a little after 500.',
    sources: ['Procopius, Buildings 4.9.6', 'Evagrius, Ecclesiastical History 3.38', 'Brian Croke, The Date of the Anastasian Long Wall in Thrace', 'James Crow and Alessandra Ricci, Investigating the Hinterland of Constantinople'],
  },
];
