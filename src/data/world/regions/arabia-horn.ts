// arabia-horn. rules in docs/content/WORLD.md, voice in docs/content/VOICE.md
//
// Arabia (less Nabataea and the Lakhmids, which near-east draws), the Gulf coast, the Horn and
// the East African coast down to Rhapta. Rome and its provinces belong to the corpus, so polities
// here end when Rome or a neighbouring empire takes over, and the gaps are deliberate.

import type { WorldCheck, WorldPlace, WorldPolity } from '../types';

export const polities: WorldPolity[] = [
  {
    // South Arabia follows the long chronology now standard in the field (Nebes, Robin, Avanzini):
    // Karib'il Watar's wars early in the 7th century BCE, Himyar's era from about 110 BCE.
    // Neighbouring kingdoms share exact border vertices, so move both sides together when editing.
    // Saba has no phase from -24 to 99 because Marib belongs to Himyar then. Strabo still has Marsiaba
    // under its own ruler, Ilasaros, when Aelius Gallus besieged it in 25 BCE, so Himyar's turn starts after.
    id: 'saba',
    name: 'Saba',
    aka: 'the Sabaeans',
    family: 'arabian',
    kind: 'kingdom',
    rank: 1,
    knownFrom: -600,
    summary:
      'Saba is the Sheba of the Bible. From Marib its rulers grew rich on the incense caravans and watered their fields from a great dam across the Wadi Dhana, and around 600 BCE the prophet Jeremiah already knew Sheba as the place incense came from. Himyar took Marib once late in the 1st century BCE, and for good around 275 CE.',
    sources: [
      'Jeremiah 6:20',
      'Ezekiel 27:22',
      'Theophrastus, Enquiry into Plants 9.4.2',
      'Strabo 16.4.2',
      "RES 3945 (Karib'il Watar at Sirwah)",
      'Avanzini, By Land and by Sea (2016)',
      'Robin, "Arabia and Ethiopia" (2012)',
    ],
    phases: [
      {
        from: -800,
        to: -686,
        note:
          "Saba's rulers, the mukarribs, govern from Marib and Sirwah, and the towns of the Jawf answer to them.",
        rings: [
          [[43.3, 16.4], [43.33, 16], [43.35, 15.6], [43.4, 14.9], [43.5, 14.3], [43.5, 14], [44.2, 14.45],
            [44.7, 14.6], [45, 14.75], [45.2, 14.9], [45.5, 15.05], [45.95, 15.25], [46.2, 15.55],
            [45.9, 15.8], [45.45, 15.85], [44.9, 15.8], [44.5, 15.9], [44.4, 16.15], [44.45, 16.5],
            [43.8, 16.45]],
        ],
        outer: [
          [[44.4, 16.15], [44.45, 16.5], [45, 16.55], [45.5, 16.3], [45.45, 15.85], [44.9, 15.8], [44.5, 15.9]],
        ],
      },
      {
        from: -685,
        to: -451,
        note: "Karib'il Watar's wars make Saba master of the south-west.",
        rings: [
          [[43.1, 13.3], [43.3, 12.6], [44, 12.45], [44.5, 12.6], [44.75, 13.6], [45, 14.25], [45.2, 14.6],
            [45.2, 14.9], [45.5, 15.05], [45.95, 15.25], [46.2, 15.55], [45.9, 15.8], [45.45, 15.85],
            [44.9, 15.8], [44.5, 15.9], [44.4, 16.15], [44.45, 16.5], [43.8, 16.45], [43.3, 16.4],
            [43.33, 16], [43.35, 15.6], [43.4, 14.9], [43.5, 14.3], [43.5, 14], [43.4, 13.85], [43.1, 13.75]],
        ],
        outer: [
          [[44.4, 16.15], [44.45, 16.5], [45, 16.55], [45.5, 16.3], [45.45, 15.85], [44.9, 15.8], [44.5, 15.9]],
        ],
      },
      {
        from: -450,
        to: -51,
        note:
          'Qataban breaks free with the south-west, and Saba falls back on Marib and the northern highlands.',
        rings: [
          [[43.3, 16.4], [43.33, 16], [43.35, 15.6], [43.4, 14.9], [43.5, 14.3], [43.5, 14], [44.2, 14.45],
            [44.7, 14.6], [45, 14.75], [45.2, 14.9], [45.5, 15.05], [45.95, 15.25], [46.2, 15.55],
            [45.9, 15.8], [45.45, 15.85], [44.9, 15.8], [44.5, 15.9], [44.4, 16.15], [44.45, 16.5],
            [43.8, 16.45]],
        ],
      },
      {
        from: -50,
        to: -25,
        note: 'With the Minaean kings gone, the Jawf comes back to Saba.',
        rings: [
          [[43.3, 16.4], [43.33, 16], [43.35, 15.6], [43.4, 14.9], [43.5, 14.3], [43.5, 14], [44.2, 14.45],
            [44.7, 14.6], [45, 14.75], [45.2, 14.9], [45.5, 15.05], [45.95, 15.25], [46.2, 15.55],
            [45.9, 15.8], [45.45, 15.85], [45.5, 16.3], [45, 16.55], [44.45, 16.5], [43.8, 16.45]],
        ],
      },
      {
        from: 100,
        to: 274,
        note: 'Saba breaks free of Himyar again, under kings from the highland tribes.',
        rings: [
          [[43.3, 16.4], [43.33, 16], [43.35, 15.6], [43.4, 14.9], [43.5, 14.3], [43.5, 14], [44.2, 14.45],
            [44.7, 14.6], [45, 14.75], [45.2, 14.9], [45.5, 15.05], [45.95, 15.25], [46.2, 15.55],
            [45.9, 15.8], [45.45, 15.85], [45.5, 16.3], [45, 16.55], [44.45, 16.5], [43.8, 16.45]],
        ],
      },
    ],
  },
  {
    // Dates follow Schiettecatte and Arbach (2020), who put the Minaean kings in the 8th to 1st centuries BCE.
    id: 'main',
    name: "Ma'in",
    aka: 'the Minaeans',
    family: 'arabian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -230,
    summary:
      "The Minaeans of the Jawf valley ran the incense caravans up the west side of Arabia, and their merchants lived as far away as Dedan and the Greek island of Delos, where they set up an altar to their god Wadd. Their kings ruled from Qarnaw from the 8th century BCE, at first sharing the valley with other small towns and often in Saba's shadow, until the kingdom faded out in the 1st century BCE.",
    sources: [
      'Strabo 16.4.2',
      'Pliny, Natural History 6',
      'Schiettecatte and Arbach, "La chronologie du royaume de Maʿīn" (2020)',
      'Avanzini, By Land and by Sea (2016)',
    ],
    phases: [
      {
        from: -750,
        to: -51,
        rings: [
          [[44.4, 16.15], [44.45, 16.5], [45, 16.55], [45.5, 16.3], [45.45, 15.85], [44.9, 15.8], [44.5, 15.9]],
        ],
      },
    ],
  },
  {
    id: 'qataban',
    name: 'Qataban',
    aka: 'the Cattabanians',
    family: 'arabian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -300,
    summary:
      "Qataban ruled from Timna in the Wadi Bayhan, and in Eratosthenes' day, the 3rd century BCE, its land was said to reach all the way to the straits of Bab al-Mandab. It lost its highlands when the Himyarites broke away around 110 BCE. Hadramawt took most of what was left, probably late in the 2nd century CE, though some scholars put it a century earlier.",
    sources: [
      'Theophrastus, Enquiry into Plants 9.4.2',
      'Strabo 16.4.2',
      'Pliny, Natural History 6',
      'Breton, Arabia Felix (1999)',
      'Avanzini, By Land and by Sea (2016)',
    ],
    phases: [
      {
        from: -800,
        to: -686,
        note: 'An ally of Saba, ruling the Bayhan and Harib valleys.',
        rings: [
          [[45.2, 14.9], [45.5, 15.05], [45.95, 15.25], [46.2, 15.55], [46.15, 14.9], [46, 14.35],
            [45.5, 14.2], [45, 14.25], [45.2, 14.6]],
        ],
      },
      {
        from: -685,
        to: -451,
        note: "Qataban takes over Awsan's valleys after Saba breaks Awsan.",
        rings: [
          [[44.5, 12.6], [45.2, 12.5], [46, 12.9], [47, 13.3], [46.95, 13.9], [46.85, 14.5], [46.85, 15.1],
            [46.9, 15.6], [46.2, 15.55], [45.95, 15.25], [45.5, 15.05], [45.2, 14.9], [45.2, 14.6],
            [45, 14.25], [44.75, 13.6]],
        ],
      },
      {
        from: -450,
        to: -111,
        note: "Qataban's land now runs to the straits of Bab al-Mandab.",
        rings: [
          [[43.1, 13.3], [43.3, 12.6], [44, 12.45], [44.5, 12.6], [45.2, 12.5], [46, 12.9], [47, 13.3],
            [46.95, 13.9], [46.85, 14.5], [46.85, 15.1], [46.9, 15.6], [46.2, 15.55], [45.95, 15.25],
            [45.5, 15.05], [45.2, 14.9], [45, 14.75], [44.7, 14.6], [44.2, 14.45], [43.5, 14], [43.4, 13.85],
            [43.1, 13.75]],
        ],
      },
      {
        from: -110,
        to: 174,
        note: 'Himyar breaks away with the southern highlands.',
        rings: [
          [[45.2, 14.9], [45.5, 15.05], [45.95, 15.25], [46.2, 15.55], [46.9, 15.6], [46.85, 15.1],
            [46.85, 14.5], [46.95, 13.9], [46.3, 13.65], [45.7, 13.55], [45.5, 13.8], [45.3, 14.2],
            [45.2, 14.6]],
        ],
      },
    ],
  },
  {
    id: 'hadramawt',
    name: 'Hadramawt',
    aka: 'the Chatramotitae',
    family: 'arabian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -300,
    summary:
      'Hadramawt held the frankincense country itself: its great wadi, the coast at Qana and, from the 3rd century BCE, the incense groves of Dhofar. The Periplus, written in the mid-1st century CE, says its king Eleazus lived at Shabwa and that even the island of Socotra was his. Himyar conquered it at the end of the 3rd century CE.',
    sources: [
      'Theophrastus, Enquiry into Plants 9.4.2',
      'Strabo 16.4.2',
      'Periplus Maris Erythraei 27-32',
      'Pliny, Natural History 12',
      'Avanzini, By Land and by Sea (2016)',
    ],
    phases: [
      {
        from: -800,
        to: -251,
        note: 'Hadramawt holds its great wadi and the coast.',
        rings: [
          [[46.9, 15.6], [47.6, 16], [48.6, 16.4], [49.8, 16.5], [50.8, 16.3], [51.5, 16.1], [51.7, 15],
            [50.5, 14.5], [49.2, 14.2], [48.3, 13.75], [47, 13.3], [46.95, 13.9], [46.85, 14.5], [46.85, 15.1]],
        ],
      },
      {
        from: -250,
        to: -1,
        note: "Hadramawt founds Sumhuram and takes Dhofar's incense groves.",
        rings: [
          [[46.85, 14.5], [46.95, 13.9], [47, 13.3], [48.3, 13.75], [49.2, 14.2], [50.5, 14.5], [51.7, 15],
            [52.3, 15.5], [53, 16.4], [54, 16.6], [55.5, 16.8], [55.6, 17.6], [55, 18], [54, 18.1],
            [53, 17.6], [52.2, 16.9], [51.5, 16.1], [50.8, 16.3], [49.8, 16.5], [48.6, 16.4], [47.6, 16],
            [46.9, 15.6], [46.85, 15.1]],
        ],
      },
      {
        from: 1,
        to: 174,
        note: "By the Periplus's day the island of Socotra answers to Hadramawt too.",
        rings: [
          [[46.85, 14.5], [46.95, 13.9], [47, 13.3], [48.3, 13.75], [49.2, 14.2], [50.5, 14.5], [51.7, 15],
            [52.3, 15.5], [53, 16.4], [54, 16.6], [55.5, 16.8], [55.6, 17.6], [55, 18], [54, 18.1],
            [53, 17.6], [52.2, 16.9], [51.5, 16.1], [50.8, 16.3], [49.8, 16.5], [48.6, 16.4], [47.6, 16],
            [46.9, 15.6], [46.85, 15.1]],
          [[52.9, 12], [52.9, 12.85], [54.7, 12.85], [54.7, 12]],
        ],
      },
      {
        from: 175,
        to: 298,
        note: 'Hadramawt takes most of what had been Qataban.',
        rings: [
          [[45.2, 14.6], [45.3, 14.2], [45.5, 13.8], [45.7, 13.55], [45.65, 13.2], [45.7, 12.9], [46, 12.9],
            [47, 13.3], [48.3, 13.75], [49.2, 14.2], [50.5, 14.5], [51.7, 15], [52.3, 15.5], [53, 16.4],
            [54, 16.6], [55.5, 16.8], [55.6, 17.6], [55, 18], [54, 18.1], [53, 17.6], [52.2, 16.9],
            [51.5, 16.1], [50.8, 16.3], [49.8, 16.5], [48.6, 16.4], [47.6, 16], [46.9, 15.6], [46.2, 15.55],
            [45.95, 15.25], [45.5, 15.05], [45.2, 14.9]],
          [[52.9, 12], [52.9, 12.85], [54.7, 12.85], [54.7, 12]],
        ],
      },
    ],
  },
  {
    id: 'awsan',
    name: 'Awsan',
    family: 'arabian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "Awsan was a kingdom of the Wadi Markha whose land ran down to the Gulf of Aden. Early in the 7th century BCE Karib'il Watar of Saba destroyed it, and the long inscription he set up at Sirwah lists the towns he burned, all the way to the sea. Its land went to Qataban and Hadramawt; the name comes back centuries later, though how much of a kingdom came with it is still argued over.",
    sources: [
      "RES 3945 (Karib'il Watar at Sirwah)",
      'Breton, Arabia Felix (1999)',
      'Avanzini, By Land and by Sea (2016)',
    ],
    phases: [
      {
        from: -800,
        to: -686,
        rings: [
          [[46.2, 15.55], [46.9, 15.6], [46.85, 15.1], [46.85, 14.5], [46.95, 13.9], [47, 13.3], [46, 12.9],
            [45.2, 12.5], [44.5, 12.6], [44.75, 13.6], [45, 14.25], [45.5, 14.2], [46, 14.35], [46.15, 14.9]],
        ],
      },
    ],
  },
  {
    // Himyar holds Marib from the late 1st century BCE until Saba breaks free early in the 2nd century CE,
    // the first Himyarite kingdom of modern accounts. The Periplus calls Charibael king of both peoples.
    id: 'himyar',
    name: 'Himyar',
    aka: 'the Homerites',
    family: 'arabian',
    kind: 'kingdom',
    rank: 1,
    knownFrom: -25,
    summary:
      'Himyar broke away from Qataban around 110 BCE and grew from the highlands around Zafar into the master of all South Arabia, taking Saba around 275 CE and Hadramawt by 299. In the late 4th century its kings turned from the old gods to a single god, in a religion that drew heavily on Judaism, and in the 5th they claimed the tribes of central Arabia. It ended when Aksum invaded in 525.',
    sources: [
      'Pliny, Natural History 6.161',
      'Periplus Maris Erythraei 23-26',
      "Ry 509 (Abikarib As'ad at Ma'sal al-Jumh)",
      'Procopius, Wars 1.20',
      'Robin, "Arabia and Ethiopia" (2012)',
      'Robin and Prioletta, Semitica et Classica 6 (2013)',
    ],
    phases: [
      {
        from: -110,
        to: -25,
        note: 'The Himyarites break away from Qataban, with Zafar as their capital.',
        rings: [
          [[43.5, 14], [44.2, 14.45], [44.7, 14.6], [45, 14.75], [45.2, 14.9], [45.2, 14.6], [45.3, 14.2],
            [45.5, 13.8], [45.7, 13.55], [45.65, 13.2], [45.7, 12.9], [45, 12.55], [44, 12.45], [43.3, 12.6],
            [43.1, 13.3], [43.1, 13.75], [43.4, 13.85]],
        ],
      },
      {
        from: -24,
        to: 99,
        note: 'Himyar takes Marib, and its kings call themselves kings of Saba and dhu-Raydan.',
        rings: [
          [[43.1, 13.3], [43.3, 12.6], [44, 12.45], [45, 12.55], [45.7, 12.9], [45.65, 13.2], [45.7, 13.55],
            [45.5, 13.8], [45.3, 14.2], [45.2, 14.6], [45.2, 14.9], [45.5, 15.05], [45.95, 15.25],
            [46.2, 15.55], [45.9, 15.8], [45.45, 15.85], [45.5, 16.3], [45, 16.55], [44.45, 16.5],
            [43.8, 16.45], [43.3, 16.4], [43.33, 16], [43.35, 15.6], [43.4, 14.9], [43.5, 14.3], [43.5, 14],
            [43.4, 13.85], [43.1, 13.75]],
        ],
      },
      {
        from: 100,
        to: 274,
        note: 'Saba breaks free again; Himyar keeps the south and the port of Aden.',
        rings: [
          [[43.5, 14], [44.2, 14.45], [44.7, 14.6], [45, 14.75], [45.2, 14.9], [45.2, 14.6], [45.3, 14.2],
            [45.5, 13.8], [45.7, 13.55], [45.65, 13.2], [45.7, 12.9], [45, 12.55], [44, 12.45], [43.3, 12.6],
            [43.1, 13.3], [43.1, 13.75], [43.4, 13.85]],
        ],
      },
      {
        from: 275,
        to: 298,
        note: 'Himyar annexes Saba for good, and the Abyssinians are driven off the coast.',
        rings: [
          [[42.4, 15.5], [42.6, 14.9], [42.9, 14.2], [43.1, 13.75], [43.1, 13.3], [43.3, 12.6], [44, 12.45],
            [45, 12.55], [45.7, 12.9], [45.65, 13.2], [45.7, 13.55], [45.5, 13.8], [45.3, 14.2], [45.2, 14.6],
            [45.2, 14.9], [45.5, 15.05], [45.95, 15.25], [46.2, 15.55], [45.9, 15.8], [45.45, 15.85],
            [45.5, 16.3], [45.5, 16.9], [45.2, 17.6], [44.6, 18], [43.95, 17.9], [43.6, 17.3], [43.6, 16.43],
            [43.3, 16.4], [43.33, 16], [42.4, 16]],
        ],
      },
      {
        from: 299,
        to: 439,
        note: "Shammar Yuhar'ish conquers Hadramawt, and all South Arabia is Himyar's.",
        rings: [
          [[42.4, 15.5], [42.6, 14.9], [42.9, 14.2], [43.1, 13.75], [43.1, 13.3], [43.3, 12.6], [44, 12.45],
            [45, 12.55], [45.7, 12.9], [46, 12.9], [47, 13.3], [48.3, 13.75], [49.2, 14.2], [50.5, 14.5],
            [51.7, 15], [52.3, 15.5], [53, 16.4], [54, 16.6], [55.5, 16.8], [55.6, 17.6], [55, 18],
            [54, 18.1], [53, 17.6], [52.2, 16.9], [51.5, 16.1], [50.8, 16.3], [49.8, 16.5], [48.6, 16.4],
            [47.6, 16], [46.9, 15.6], [46.2, 15.55], [45.9, 15.8], [45.45, 15.85], [45.5, 16.3], [45.5, 16.9],
            [45.2, 17.6], [44.6, 18], [43.95, 17.9], [43.6, 17.3], [43.6, 16.43], [43.3, 16.4], [43.33, 16],
            [42.4, 16]],
        ],
      },
      {
        from: 440,
        to: 524,
        note: "Himyar's kings claim the tribes of central Arabia, as far as Hagar on the Gulf.",
        rings: [
          [[42.4, 15.5], [42.6, 14.9], [42.9, 14.2], [43.1, 13.75], [43.1, 13.3], [43.3, 12.6], [44, 12.45],
            [45, 12.55], [45.7, 12.9], [46, 12.9], [47, 13.3], [48.3, 13.75], [49.2, 14.2], [50.5, 14.5],
            [51.7, 15], [52.3, 15.5], [53, 16.4], [54, 16.6], [55.5, 16.8], [55.6, 17.6], [55, 18],
            [54, 18.1], [53, 17.6], [52.2, 16.9], [51.5, 16.1], [50.8, 16.3], [49.8, 16.5], [48.6, 16.4],
            [47.6, 16], [46.9, 15.6], [46.2, 15.55], [45.9, 15.8], [45.45, 15.85], [45.5, 16.3], [45.5, 16.9],
            [45.2, 17.6], [44.6, 18], [43.95, 17.9], [43.6, 17.3], [43.6, 16.43], [43.3, 16.4], [43.33, 16],
            [42.4, 16]],
        ],
        outer: [
          [[42.3, 25], [42.5, 23], [43.2, 21.5], [44.6, 20.2], [44.4, 19], [45, 18.9], [45.5, 19.3],
            [46, 19.8], [46.6, 20.6], [47.5, 21.7], [47.8, 23.2], [47.4, 24.6], [46.6, 25.8], [45.6, 26.8],
            [44.6, 27.6], [42.5, 27]],
          // near-east's Sasanian Hajar outer, so it stays off the tribes' coast strip, but with Bahrain cut
          // out: the island was Persian, and it sent a bishop of Mashmahig to the synod of 410, and
          // nothing Himyar wrote reaches it
          [[48, 27.6], [49.6, 27.6], [50.3, 26.9], [50.32, 26.6], [50.3, 26], [50.35, 25.7], [50.72, 25.5], [50.78, 24.9], [50.75, 24.6],
            [49.3, 24.5], [48.3, 25.3], [47.8, 26.3]],
        ],
      },
    ],
  },
  {
    // Two kingdoms with a gap between: the town of Qaryat al-Faw, then the 5th-century kings of the Najd.
    id: 'kindah',
    name: 'Kindah',
    family: 'arabian',
    kind: 'confederation',
    rank: 2,
    knownFrom: 502,
    summary:
      'Kindah was an Arab tribe whose kings turn up in our sources twice. First at Qaryat al-Faw, a caravan town on the edge of the Empty Quarter that a Sabaean king raided early in the 3rd century CE; then in the 5th and early 6th centuries, when Kindite kings ruled the tribes of central Arabia for Himyar and Byzantium took their king al-Harith on as an ally in 502.',
    sources: [
      'al-Ansary, Qaryat al-Fau (1982)',
      'Theophanes, Chronographia',
      'Robin, "Arabia and Ethiopia" (2012)',
    ],
    phases: [
      {
        from: 100,
        to: 299,
        note: "Kindah's kings rule from Qaryat al-Faw.",
        rings: [
          [[44.4, 19], [44.6, 20.2], [45.2, 20.9], [46.2, 21], [46.6, 20.6], [46, 19.8], [45.5, 19.3],
            [45, 18.9]],
        ],
      },
      {
        from: 450,
        to: 550,
        note: "Kindite kings govern the tribes of central Arabia on Himyar's behalf.",
        rings: [
          [[44.6, 20.2], [45.2, 20.9], [46.2, 21], [46.6, 20.6], [47.5, 21.7], [47.8, 23.2], [47.4, 24.6],
            [46.6, 25.8], [45.6, 26.8], [44.6, 27.6], [42.5, 27], [42.3, 25], [42.5, 23], [43.2, 21.5]],
        ],
      },
    ],
  },
  {
    // Gerrha's site is unknown, so the outline covers the al-Hasa and Thaj country around both candidates.
    // Robin and Prioletta (2013) make the case for Gerrha being Hagar, in the al-Hasa oasis.
    id: 'gerrha',
    name: 'Gerrha',
    family: 'arabian',
    kind: 'kingdom',
    rank: 2,
    knownFrom: -324,
    summary:
      'Gerrha was the great merchant city of eastern Arabia, and in 205 BCE it asked Antiochus III to leave its freedom alone and thanked him, Polybius says, with 500 talents of silver, a thousand of frankincense and 200 of myrrh oil. Nobody has found the city itself, but it was probably the Hagar named on the coins of its own kings, in the al-Hasa oasis. Ptolemy still knew of it in the 2nd century CE, and around 240 the Sasanians took the coast.',
    sources: [
      'Polybius 13.9',
      'Strabo 16.3.3',
      'Pliny, Natural History 6',
      'Potts, The Arabian Gulf in Antiquity (1990)',
      'Robin and Prioletta, Semitica et Classica 6 (2013)',
    ],
    phases: [
      {
        from: -330,
        to: 240,
        rings: [
          [[47.8, 26.3], [48, 27.6], [49.4, 27.9], [50, 27], [50.32, 26.6], [50.3, 26], [50.35, 25.7],
            [50.55, 25], [50.75, 24.65], [50.4, 24.2], [49, 24], [48.2, 25]],
        ],
      },
    ],
  },
  {
    id: 'dilmun',
    name: 'Dilmun',
    aka: 'Tylos',
    family: 'arabian',
    kind: 'kingdom',
    rank: 3,
    knownFrom: -324,
    summary:
      "Dilmun, on the island of Bahrain, was already an old trading station between Mesopotamia and the south when its king Uperi sent gifts to Sargon II of Assyria around 709 BCE. Alexander's sailors knew it as Tylos and came home with stories of trees that grew wool, which was cotton. Later the kings of Characene at the head of the Gulf kept a governor there, and the Sasanians took it around 240 CE.",
    sources: [
      "Sargon II's Khorsabad inscriptions",
      'Arrian, Anabasis 7.20',
      'Theophrastus, Enquiry into Plants 4.7',
      'Polybius 13.9',
      'Gatier, Lombard and Al-Sindi, Arabian Archaeology and Epigraphy 13 (2002)',
      'Palmyrene inscription of 131 CE (Yarhai, satrap of Thilouana)',
      'Potts, The Arabian Gulf in Antiquity (1990)',
    ],
    // Characene's hold on Tylos rests on two inscriptions three centuries apart, so the island stays its
    // own polity here rather than a ring of near-east's characene, and it runs on alone after Characene falls
    phases: [
      {
        from: -800,
        to: -325,
        note: 'Kings of Dilmun send gifts to the Assyrian kings, and after the 7th century BCE we hear of no more of them.',
        rings: [
          [[50.36, 26.42], [50.72, 26.42], [50.72, 25.75], [50.36, 25.75]],
        ],
      },
      {
        from: -324,
        to: 240,
        name: 'Tylos',
        note:
          "Governors rule the island for others: a strategos of Tylos for Hyspaosines of Characene around 130 BCE, and a satrap of Thilouana for Characene's king in 131 CE.",
        rings: [
          [[50.36, 26.42], [50.72, 26.42], [50.72, 25.75], [50.36, 25.75]],
        ],
      },
    ],
  },
  {
    // From 241 the Sasanians hold the coast as Mazun, when near-east's outers start. That is near-east's
    // to draw, so only the interior stays here. Gerrha, dilmun and oman#0 run to 240 for the same reason.
    id: 'oman',
    name: 'Oman',
    family: 'arabian',
    kind: 'peoples',
    rank: 3,
    knownFrom: -325,
    summary:
      'The mountains and oases of south-eastern Arabia were farmed in the Iron Age with underground water channels, and an Assyrian text of about 640 BCE names one of its kings: Pade, king of Qade, who lived at Izki. Later a kingdom centred on Mleiha minted its own coins, and from the 3rd century CE the Sasanian kings held the coast, which they called Mazun.',
    sources: [
      "Ashurbanipal's inscriptions (Pade of Qade)",
      'Arrian, Indica 32',
      "Shapur I's inscription on the Ka'ba-ye Zartosht",
      'Potts, The Arabian Gulf in Antiquity (1990)',
    ],
    phases: [
      {
        from: -800,
        to: 240,
        rings: [
          [[54.8, 24.4], [54.8, 25.1], [55.6, 26], [56.2, 26.6], [56.6, 26.4], [56.6, 25.5], [57.2, 24.3],
            [58.6, 23.75], [59.3, 23.2], [60, 22.6], [59.6, 21.5], [59, 21.2], [57.6, 21.6], [56.5, 22.2],
            [55.6, 23], [55.1, 23.6]],
        ],
      },
      {
        from: 241,
        to: 600,
        note: 'The Sasanians hold the coast as the province of Mazun; the Arab tribes keep the mountains.',
        rings: [
          [[55.5, 23.4], [55.6, 24.4], [56, 25], [56.2, 24.6], [56.6, 24], [57.4, 23.4], [58.3, 23.1],
            [59, 22.6], [59.2, 22], [58.8, 21.4], [57.6, 21.6], [56.5, 22.2]],
        ],
      },
    ],
  },
  {
    // Nabonidus held Dedan from about 552 to 540 BCE, which is near-east's to draw, hence the gap.
    // Rohmer and Charloux (2015) see Dedan declining in the 3rd century BCE and an autonomous power at
    // Hegra after it; Durand and Bauzou (2022) think Hegra stayed Lihyanite into the late 1st century BCE.
    // The last phase follows Hegra and ends when near-east's Nabataeans reach the Hejaz in 72 BCE.
    id: 'lihyan',
    name: 'Dedan and Lihyan',
    family: 'arabian',
    kind: 'kingdom',
    rank: 3,
    summary:
      'The oasis of Dedan, at modern al-Ula, had kings of its own until the Babylonian king Nabonidus took it around 552 BCE. After him came the kings of Lihyan, whose tombs and inscriptions are carved into the sandstone around the oasis. Dedan itself seems to have declined in the 3rd century BCE, but Hegra, just to the north, kept rulers of its own until the Nabataeans came in the 1st century BCE, and whether they were still Lihyanite kings is argued over.',
    sources: [
      'Nabonidus, Harran stele',
      'JSLih 349',
      'Rohmer and Charloux, PSAS 45 (2015)',
      'Durand and Bauzou, PSAS 51 (2022)',
      'Hoyland, Arabia and the Arabs (2001)',
    ],
    phases: [
      {
        from: -700,
        to: -553,
        note: 'Dedan has kings of its own.',
        rings: [
          [[37.55, 26.25], [38.3, 26.25], [38.45, 26.75], [38.2, 27.05], [37.7, 27], [37.5, 26.6]],
        ],
      },
      {
        from: -539,
        to: -250,
        note: 'After Nabonidus, the kings of Lihyan rule from Dedan.',
        rings: [
          [[37.55, 26.25], [38.3, 26.25], [38.45, 26.75], [38.2, 27.05], [37.7, 27], [37.5, 26.6]],
        ],
      },
      {
        from: -249,
        to: -73,
        note: 'Dedan declines, and Hegra, just to the north, becomes the centre of the region.',
        rings: [
          [[37.55, 26.25], [38.3, 26.25], [38.45, 26.75], [38.2, 27.05], [37.7, 27], [37.5, 26.6]],
        ],
      },
    ],
  },
  {
    id: 'qedarites',
    name: 'the Qedarites',
    aka: 'the Cedrei',
    family: 'arabian',
    kind: 'confederation',
    rank: 2,
    knownFrom: -600,
    summary:
      'Qedar was the leading confederation of Arab tribes in the north Arabian desert, with its stronghold at Dumat al-Jandal. Assyrian kings fought and bargained with its kings and queens for about a century, and under the Persians a king of Qedar controlled the desert road from Gaza to Egypt. The name fades in the 4th century BCE, as the Nabataeans rise.',
    sources: [
      'Ashurbanipal, Prism A',
      'Ezekiel 27:21',
      'Herodotus 3.4-9',
      'Nehemiah 2:19',
      'Tell el-Maskhuta bowl inscription',
      "Eph'al, The Ancient Arabs (1982)",
    ],
    phases: [
      {
        from: -800,
        to: -539,
        rings: [
          [[36.5, 29.4], [36.6, 30.4], [37.4, 31.3], [38.9, 31.4], [40.3, 31], [41.5, 30.2], [42.3, 29.2],
            [42.6, 28.4], [41, 28], [39, 28], [38.2, 28.2], [37.6, 28.55]],
        ],
      },
      {
        from: -538,
        to: -351,
        note: "Under Persian rule, Qedar's king holds the desert road to Egypt.",
        rings: [
          [[36.5, 29.4], [36.6, 30.4], [37.4, 31.3], [38.9, 31.4], [40.3, 31], [41.5, 30.2], [42.3, 29.2],
            [42.6, 28.4], [41, 28], [39, 28], [38.2, 28.2], [37.6, 28.55]],
        ],
        outer: [
          [[32.3, 30.4], [32.6, 31.1], [33.5, 31.25], [34.35, 31.45], [34.9, 31.1], [35.35, 30.6],
            [35.1, 29.9], [34.4, 29.6], [33.3, 29.8], [32.6, 30]],
        ],
      },
    ],
  },
  {
    id: 'thamud',
    name: 'Thamud',
    aka: 'the Thamudeni',
    family: 'arabian',
    kind: 'peoples',
    rank: 3,
    knownFrom: -140,
    summary:
      "Thamud were a people of north-west Arabia, first named among the tribes Sargon II of Assyria says he defeated in 715 BCE. Greek writers later found them on the Red Sea coast, and in the 160s CE a 'confederation of Thamud' built a temple for the Roman emperors at Ruwwafa. Their later history runs inside the Nabataean kingdom and then the Roman province, so on the globe you stop seeing them on their own once the Nabataeans arrive in the 1st century BCE.",
    sources: [
      'Sargon II, Annals',
      'Diodorus 3.44',
      'Pliny, Natural History 6',
      'Ruwwafa inscriptions (c. 166-169 CE)',
      'Notitia Dignitatum',
      'Hoyland, Arabia and the Arabs (2001)',
    ],
    phases: [
      {
        from: -800,
        to: -73,
        rings: [
          [[34.75, 28.45], [36.2, 28.7], [37.6, 28.55], [38.2, 28.2], [38.2, 27.05], [37.7, 27], [37.5, 26.6],
            [37.55, 26.25], [38.3, 26.25], [38.8, 25.6], [38, 25.3], [37, 25], [36.3, 25.8], [35.6, 26.8],
            [34.9, 27.6]],
        ],
      },
    ],
  },
  {
    // The tribes of the interior, drawn soft. The Empty Quarter is left empty, which is the honest answer.
    id: 'arab-tribes',
    name: 'the Arab tribes',
    family: 'arabian',
    kind: 'peoples',
    rank: 2,
    // Herodotus's Arabs lived in Sinai and the Negev, north of this ring. The tribes on the Gulf shore, which
    // this polity holds from -350, became known when Alexander's captains Archias, Androsthenes and Hieron
    // sailed the coast in his last months (Arrian 7.20 has the voyages; Androsthenes's notes on the shore come
    // down through Theophrastus and Strabo 16.3.2-4); Eratosthenes, about -230, is the first concrete report
    // of the interior
    knownFrom: -324,
    summary:
      'Most of the interior belonged to no state at all. Camel-herding tribes moved between the wells and oasis towns of the Najd and the Hejaz, places like Yathrib, which the Babylonian king Nabonidus already knew in the 6th century BCE, and other tribes held the Gulf shore, from Kuwait to Qatar and the coast of the modern Emirates, wherever no town or kingdom did. Greek geographers knew the country in outline from Eratosthenes in the 3rd century BCE, who describes the tent-dwelling camel herders and the caravans that took seventy days from the Minaeans to Aelana, but the first Roman to see it was Aelius Gallus, who marched an army down its western edge in 26 to 25 BCE.',
    sources: [
      'Strabo 16.4.2-4 (Eratosthenes)',
      'Strabo 16.4.22-24',
      'Nabonidus, Harran stele',
      'Ptolemy, Geography 6.7',
      'Hoyland, Arabia and the Arabs (2001)',
      'Retsö, The Arabs in Antiquity (2003)',
    ],
    // the Nafud and the desert behind Kuwait join once Qedar fades. 40,29.4 and 40.1,30 are
    // near-east's Nabataean edge. Until the Lakhmids arrive in 300 the tribes also have the desert south
    // of the lower Euphrates, up to near-east's Babylonian edge (BAB_S, 48,30 to 42.75,33.8) and from 226
    // the Sasanian one (LAKHMID_E, where R_SAS_2 and every later Sasanian ring stops), closed on the west
    // by the Lakhmids' own west edge (42,31 / 41.5,32.2 / 42.2,33.3). From 300 the line is R_LAKHMID's
    // southern edge exactly (48,30 / 47,29.3 / 45.5,29 / 43.5,29.8 / 42,31); the Syrian desert west of
    // the Lakhmids' west edge is no one's.
    // From -350 the tribes also have the Gulf shore nobody else holds: Kuwait, Qatar, and the coast east
    // to Oman. Before 241 that shore stops at gerrha, dilmun and oman#0, passing south of the Bahrain box
    // (50.35,25.7 / 50.74,25.72) so the Gulf of Salwa is theirs; from 241 it follows near-east's Hajar and
    // Mazun outers instead, and oman#1's west edge. The strip runs only about a degree inland, so the
    // Empty Quarter stays empty. -350 to -331 is split off because gerrha only starts in -330, and the
    // Hasa has nobody else in those years. From -330 to 240 the ring keeps west of Failaka (Ikaros), the
    // Seleucid garrison island, which near-east draws as Seleucid (-301 to -142), then Characene (-141 to
    // 221), then with Characene Ardashir's (222 to 240). In -330 to -302 nobody holds it, a few square
    // kilometres too small to show
    phases: [
      {
        from: -1000,
        to: -351,
        rings: [
          [[37, 25], [38, 25.3], [38.8, 25.6], [39.4, 26.6], [39, 28], [41, 28], [42.6, 28.4], [44.6, 27.6],
            [45.6, 26.8], [46.6, 25.8], [47.4, 24.6], [47.8, 23.2], [47.5, 21.7], [46.6, 20.6], [46.2, 21],
            [45.2, 20.9], [44.6, 20.2], [44.4, 19], [44.6, 18], [43.95, 17.9], [43.6, 17.3], [43.6, 16.43],
            [43.3, 16.4], [43, 16.5], [42.4, 16.5], [41.7, 17.6], [40.8, 19.1], [39.9, 20.3], [38.9, 21.5],
            [38.6, 22.8], [37.8, 24]],
        ],
      },
      {
        from: -350,
        to: -331,
        note: 'With Qedar gone, the Nafud and the desert south of the lower Euphrates are tribal country too, and so is the Gulf shore from Kuwait round the Hasa and Qatar to the coast of the modern Emirates.',
        rings: [
          [[37, 25], [38, 25.3], [38.8, 25.6], [39.4, 26.6], [39, 28], [40, 29.4], [40.1, 30], [41.5, 30.3],
            [42, 31], [41.5, 32.2], [42.2, 33.3], [42.75, 33.8], [43.2, 33.1], [43.8, 32.5], [44.25, 31.95],
            [44.9, 31.5], [45.6, 31.05], [46.4, 30.7], [47.4, 30.3], [48, 30], [48.4, 29.7],
            [48.75, 29.75], [49.1, 29.2], [49.5, 28.4], [49.4, 27.9], [50, 27], [50.32, 26.6], [50.3, 26],
            [50.35, 25.7], [50.74, 25.72], [50.9, 26.4], [51.6, 26.4],
            [52.5, 25.9], [53.5, 25.7], [54.8, 25.1], [54.8, 24.4], [55.1, 23.6], [54.5, 23.5], [53.5, 23.55],
            [52.5, 23.7], [51.5, 23.85], [50.5, 23.8], [49.3, 23.65], [48.4, 23.45], [47.8, 23.2], [47.5, 21.7],
            [46.6, 20.6], [46.2, 21], [45.2, 20.9], [44.6, 20.2], [44.4, 19], [44.6, 18], [43.95, 17.9],
            [43.6, 17.3], [43.6, 16.43], [43.3, 16.4], [43, 16.5], [42.4, 16.5], [41.7, 17.6], [40.8, 19.1],
            [39.9, 20.3], [38.9, 21.5], [38.6, 22.8], [37.8, 24]],
        ],
      },
      {
        from: -330,
        to: 225,
        note: 'Gerrha holds the Hasa, and the tribes keep the rest of the shore, from Kuwait to the Gulf of Salwa, Qatar and the coast of the modern Emirates.',
        rings: [
          [[37, 25], [38, 25.3], [38.8, 25.6], [39.4, 26.6], [39, 28], [40, 29.4], [40.1, 30], [41.5, 30.3],
            [42, 31], [41.5, 32.2], [42.2, 33.3], [42.75, 33.8], [43.2, 33.1], [43.8, 32.5], [44.25, 31.95],
            [44.9, 31.5], [45.6, 31.05], [46.4, 30.7], [47.4, 30.3], [48, 30], [48.4, 29.7],
            [48.42, 29.6], [48.22, 29.52], [48.22, 29.36], [48.5, 29.3], [49.1, 29.2], [49.5, 28.4], [49.4, 27.9],
            [48, 27.6], [47.8, 26.3], [48.2, 25], [49, 24], [50.4, 24.2], [50.75, 24.65], [50.55, 25],
            [50.35, 25.7], [50.74, 25.72], [50.9, 26.4], [51.6, 26.4],
            [52.5, 25.9], [53.5, 25.7], [54.8, 25.1], [54.8, 24.4], [55.1, 23.6], [54.5, 23.5], [53.5, 23.55],
            [52.5, 23.7], [51.5, 23.85], [50.5, 23.8], [49.3, 23.65], [48.4, 23.45], [47.8, 23.2], [47.5, 21.7],
            [46.6, 20.6], [46.2, 21], [45.2, 20.9], [44.6, 20.2], [44.4, 19], [44.6, 18], [43.95, 17.9],
            [43.6, 17.3], [43.6, 16.43], [43.3, 16.4], [43, 16.5], [42.4, 16.5], [41.7, 17.6], [40.8, 19.1],
            [39.9, 20.3], [38.9, 21.5], [38.6, 22.8], [37.8, 24]],
        ],
      },
      {
        // the same shore; only the Euphrates edge moves, onto the line Ardashir's empire draws
        from: 226,
        to: 240,
        note: "Ardashir's Persia takes the Euphrates from the Parthians, and the tribes keep the shore from Kuwait to Qatar and the coast of the modern Emirates.",
        rings: [
          [[37, 25], [38, 25.3], [38.8, 25.6], [39.4, 26.6], [39, 28], [40, 29.4], [40.1, 30], [41.5, 30.3],
            [42, 31], [41.5, 32.2], [42.2, 33.3], [42.75, 33.8], [43.3, 33.25], [43.9, 32.75], [44.35, 32.15],
            [44.55, 31.85], [45.2, 31.35], [46.2, 30.95], [46.9, 30.55], [47.6, 30.35], [48, 30], [48.4, 29.7],
            [48.42, 29.6], [48.22, 29.52], [48.22, 29.36], [48.5, 29.3], [49.1, 29.2], [49.5, 28.4], [49.4, 27.9],
            [48, 27.6], [47.8, 26.3], [48.2, 25], [49, 24], [50.4, 24.2], [50.75, 24.65], [50.55, 25],
            [50.35, 25.7], [50.74, 25.72], [50.9, 26.4], [51.6, 26.4],
            [52.5, 25.9], [53.5, 25.7], [54.8, 25.1], [54.8, 24.4], [55.1, 23.6], [54.5, 23.5], [53.5, 23.55],
            [52.5, 23.7], [51.5, 23.85], [50.5, 23.8], [49.3, 23.65], [48.4, 23.45], [47.8, 23.2], [47.5, 21.7],
            [46.6, 20.6], [46.2, 21], [45.2, 20.9], [44.6, 20.2], [44.4, 19], [44.6, 18], [43.95, 17.9],
            [43.6, 17.3], [43.6, 16.43], [43.3, 16.4], [43, 16.5], [42.4, 16.5], [41.7, 17.6], [40.8, 19.1],
            [39.9, 20.3], [38.9, 21.5], [38.6, 22.8], [37.8, 24]],
        ],
      },
      {
        from: 241,
        to: 299,
        note: 'Persia holds Bahrain, the Hasa oasis and the Oman coast, and the tribes keep the rest of the shore: Kuwait, Qatar and the coast west of Ras al-Khaimah.',
        rings: [
          [[37, 25], [38, 25.3], [38.8, 25.6], [39.4, 26.6], [39, 28], [40, 29.4], [40.1, 30], [41.5, 30.3],
            [42, 31], [41.5, 32.2], [42.2, 33.3], [42.75, 33.8], [43.3, 33.25], [43.9, 32.75], [44.35, 32.15],
            [44.55, 31.85], [45.2, 31.35], [46.2, 30.95], [46.9, 30.55], [47.6, 30.35], [48, 30], [48.4, 29.7],
            [48.75, 29.75], [49.1, 29.2], [49.5, 28.4], [49.6, 27.6], [48, 27.6], [47.8, 26.3], [48.3, 25.3],
            [49.3, 24.5], [50.75, 24.6], [50.78, 24.9], [50.72, 25.5], [50.9, 26.4], [51.6, 26.4], [52.5, 25.9],
            [53.5, 25.7], [54.6, 25.6], [55.5, 25.95], [55.9, 26.2], [55.8, 25.75], [56, 25], [55.6, 24.4],
            [55.5, 23.4], [54.5, 23.5], [53.5, 23.55], [52.5, 23.7], [51.5, 23.85], [50.5, 23.8], [49.3, 23.65],
            [48.4, 23.45], [47.8, 23.2], [47.5, 21.7], [46.6, 20.6], [46.2, 21],
            [45.2, 20.9], [44.6, 20.2], [44.4, 19], [44.6, 18], [43.95, 17.9], [43.6, 17.3], [43.6, 16.43],
            [43.3, 16.4], [43, 16.5], [42.4, 16.5], [41.7, 17.6], [40.8, 19.1], [39.9, 20.3], [38.9, 21.5],
            [38.6, 22.8], [37.8, 24]],
        ],
      },
      {
        from: 300,
        to: 449,
        note: 'The Lakhmids of al-Hira take the desert south of the lower Euphrates, and the tribes keep the rest.',
        rings: [
          [[37, 25], [38, 25.3], [38.8, 25.6], [39.4, 26.6], [39, 28], [40, 29.4], [40.1, 30], [41.5, 30.3],
            [42, 31], [43.5, 29.8], [45.5, 29], [47, 29.3], [48, 30], [48.4, 29.7],
            [48.75, 29.75], [49.1, 29.2], [49.5, 28.4], [49.6, 27.6], [48, 27.6], [47.8, 26.3], [48.3, 25.3],
            [49.3, 24.5], [50.75, 24.6], [50.78, 24.9], [50.72, 25.5], [50.9, 26.4], [51.6, 26.4], [52.5, 25.9],
            [53.5, 25.7], [54.6, 25.6], [55.5, 25.95], [55.9, 26.2], [55.8, 25.75], [56, 25], [55.6, 24.4],
            [55.5, 23.4], [54.5, 23.5], [53.5, 23.55], [52.5, 23.7], [51.5, 23.85], [50.5, 23.8], [49.3, 23.65],
            [48.4, 23.45], [47.8, 23.2], [47.5, 21.7], [46.6, 20.6], [46.2, 21],
            [45.2, 20.9], [44.6, 20.2], [44.4, 19], [44.6, 18], [43.95, 17.9], [43.6, 17.3], [43.6, 16.43],
            [43.3, 16.4], [43, 16.5], [42.4, 16.5], [41.7, 17.6], [40.8, 19.1], [39.9, 20.3], [38.9, 21.5],
            [38.6, 22.8], [37.8, 24]],
        ],
      },
      {
        from: 450,
        to: 550,
        note: "Kindah's kings take charge of the tribes of the Najd.",
        rings: [
          [[37, 25], [38, 25.3], [38.8, 25.6], [39.4, 26.6], [39, 28], [40, 29.4], [40.1, 30], [41.5, 30.3],
            [42, 31], [43.5, 29.8], [45.5, 29], [47, 29.3], [48, 30], [48.4, 29.7],
            [48.75, 29.75], [49.1, 29.2], [49.5, 28.4], [49.6, 27.6], [48, 27.6], [47.8, 26.3], [48.3, 25.3],
            [49.3, 24.5], [50.75, 24.6], [50.78, 24.9], [50.72, 25.5], [50.9, 26.4], [51.6, 26.4], [52.5, 25.9],
            [53.5, 25.7], [54.6, 25.6], [55.5, 25.95], [55.9, 26.2], [55.8, 25.75], [56, 25], [55.6, 24.4],
            [55.5, 23.4], [54.5, 23.5], [53.5, 23.55], [52.5, 23.7], [51.5, 23.85], [50.5, 23.8], [49.3, 23.65],
            [48.4, 23.45], [47.8, 23.2], [47.4, 24.6], [46.6, 25.8], [45.6, 26.8], [44.6, 27.6], [42.5, 27], [42.3, 25], [42.5, 23], [43.2, 21.5], [44.6, 20.2], [44.4, 19], [44.6, 18],
            [43.95, 17.9], [43.6, 17.3], [43.6, 16.43], [43.3, 16.4], [43, 16.5], [42.4, 16.5], [41.7, 17.6],
            [40.8, 19.1], [39.9, 20.3], [38.9, 21.5], [38.6, 22.8], [37.8, 24]],
        ],
      },
      {
        from: 551,
        to: 600,
        note: "Kindah's power breaks up and the tribes go their own way.",
        rings: [
          [[37, 25], [38, 25.3], [38.8, 25.6], [39.4, 26.6], [39, 28], [40, 29.4], [40.1, 30], [41.5, 30.3],
            [42, 31], [43.5, 29.8], [45.5, 29], [47, 29.3], [48, 30], [48.4, 29.7],
            [48.75, 29.75], [49.1, 29.2], [49.5, 28.4], [49.6, 27.6], [48, 27.6], [47.8, 26.3], [48.3, 25.3],
            [49.3, 24.5], [50.75, 24.6], [50.78, 24.9], [50.72, 25.5], [50.9, 26.4], [51.6, 26.4], [52.5, 25.9],
            [53.5, 25.7], [54.6, 25.6], [55.5, 25.95], [55.9, 26.2], [55.8, 25.75], [56, 25], [55.6, 24.4],
            [55.5, 23.4], [54.5, 23.5], [53.5, 23.55], [52.5, 23.7], [51.5, 23.85], [50.5, 23.8], [49.3, 23.65],
            [48.4, 23.45], [47.8, 23.2], [47.5, 21.7], [46.6, 20.6], [46.2, 21],
            [45.2, 20.9], [44.6, 20.2], [44.4, 19], [44.6, 18], [43.95, 17.9], [43.6, 17.3], [43.6, 16.43],
            [43.3, 16.4], [43, 16.5], [42.4, 16.5], [41.7, 17.6], [40.8, 19.1], [39.9, 20.3], [38.9, 21.5],
            [38.6, 22.8], [37.8, 24]],
        ],
      },
    ],
  },
  {
    // Most of this ring lies under the corpus's Roman provinces, which win there. What shows is the
    // desert north-east of Dumat al-Jandal, against the Lakhmids, so the label is pinned there.
    // The east edge follows arab-tribes (40,29.4 / 40.1,30 / 41,30.2)
    id: 'ghassanids',
    name: 'the Ghassanids',
    family: 'arabian',
    kind: 'confederation',
    rank: 3,
    knownFrom: 529,
    summary:
      "The Ghassanids, or Jafnids after their ruling family, were the Arab allies who kept Rome's desert frontier in the 6th century, as the Lakhmids did for Persia, with their camp at al-Jabiya in the Golan. Around 529, Procopius says, Justinian made al-Harith son of Jabala king over Rome's Arab allies; al-Harith beat the Lakhmid al-Mundhir in 554 and came to Constantinople in 563. They were Miaphysite Christians, often at odds with the emperors' church, and after his son al-Mundhir was arrested in 581 the confederation broke apart.",
    sources: [
      'Procopius, Wars 1.17.47-48',
      'John of Ephesus, Ecclesiastical History 3',
      'Theophanes, Chronographia',
      'Shahîd, Byzantium and the Arabs in the Sixth Century (1995-2010)',
      'Fisher, Between Empires (2011)',
    ],
    phases: [
      {
        from: 529,
        to: 584,
        note: "Justinian makes al-Harith son of Jabala king over Rome's Arab allies.",
        label: [40.35, 30.45],
        rings: [
          [[35.85, 33.15], [36.5, 33.45], [37.5, 33.5], [38.5, 33], [39.3, 32.3], [39.9, 31.6], [40.6, 31],
            [41, 30.2], [40.1, 30], [40, 29.4], [39, 28], [38.6, 27.2], [37.6, 27], [36.6, 27.3], [35.6, 28],
            [35.5, 29], [35.9, 29.6], [36.1, 30.6], [36.2, 31.6], [36.2, 32.3], [35.8, 32.7]],
        ],
      },
    ],
  },
  {
    // Older books start D'mt in the 10th century BCE; radiocarbon dates put it in the 8th to 5th.
    id: 'dmt',
    name: "D'mt",
    family: 'nile',
    kind: 'kingdom',
    rank: 2,
    summary:
      "D'mt was a kingdom of the Eritrean and northern Ethiopian highlands, known from a handful of royal inscriptions written in the South Arabian script. Its great temple at Yeha, built in the 8th or 7th century BCE, is so like the temples of Saba that Sabaean builders very likely had a hand in it. By the 4th century BCE the kingdom had faded, and we can't name another state in these highlands until Aksum.",
    sources: [
      "Bernand, Drewes and Schneider, Recueil des inscriptions de l'Éthiopie (1991)",
      'Phillipson, Foundations of an African Civilisation (2012)',
    ],
    phases: [
      {
        from: -800,
        to: -400,
        rings: [
          [[38.5, 15.55], [39.15, 15.6], [39.55, 15], [39.75, 14.5], [39.65, 13.9], [39.2, 13.75],
            [38.6, 13.8], [38.2, 14], [38.1, 14.4], [38.3, 15]],
        ],
      },
    ],
  },
  {
    id: 'aksum',
    name: 'the Kingdom of Aksum',
    aka: 'the Axomites',
    family: 'nile',
    kind: 'kingdom',
    rank: 1,
    knownFrom: 50,
    summary:
      "Aksum grew from the highlands of Tigray into a power that the prophet Mani, in the 3rd century, ranked alongside Rome and Persia. Its kings struck their own gold coins and, from Ezana's conversion around 340 CE, were Christian. Its armies crossed the Red Sea more than once, holding the Yemeni coast in the 3rd century and conquering Himyar outright in 525.",
    sources: [
      'Periplus Maris Erythraei 4-5',
      'Cosmas Indicopleustes, Christian Topography 2',
      'Procopius, Wars 1.20',
      'Munro-Hay, Aksum (1991)',
      'Phillipson, Foundations of an African Civilisation (2012)',
    ],
    phases: [
      {
        from: 50,
        to: 199,
        note: 'The Periplus knows Aksum and its port at Adulis.',
        rings: [
          [[38, 13.8], [38, 14.6], [38.4, 15.7], [38.9, 16.1], [39.6, 16.1], [40.2, 15.7], [40.3, 15],
            [39.85, 14.6], [39.75, 14], [39.8, 13.4], [39.3, 13.2], [38.6, 13.4]],
        ],
      },
      {
        from: 200,
        to: 274,
        note: 'Aksumite troops cross the Red Sea and hold the Yemeni Tihama.',
        rings: [
          [[37.3, 14.2], [37.7, 15.4], [38.1, 16.4], [38.4, 17.2], [38.6, 17.4], [39.3, 17.3], [40, 16.1],
            [40.6, 15.3], [41.3, 14.6], [40.7, 14.1], [39.9, 13.4], [39.7, 12.6], [38.8, 12.5], [38, 13],
            [37.3, 13.6]],
          [[42.4, 16], [43.33, 16], [43.35, 15.6], [43.4, 14.9], [43.5, 14.3], [43.5, 14], [43.4, 13.85],
            [43.1, 13.75], [42.9, 14.2], [42.6, 14.9], [42.4, 15.5]],
        ],
      },
      {
        from: 275,
        to: 524,
        note: "Aksum's troops are pushed out of Arabia.",
        rings: [
          [[37.3, 14.2], [37.7, 15.4], [38.1, 16.4], [38.4, 17.2], [38.6, 17.4], [39.3, 17.3], [40, 16.1],
            [40.6, 15.3], [41.3, 14.6], [40.7, 14.1], [39.9, 13.4], [39.7, 12.6], [38.8, 12.5], [38, 13],
            [37.3, 13.6]],
        ],
      },
      {
        from: 525,
        to: 569,
        note: 'King Kaleb conquers Himyar, and Yemen answers to Aksum, loosely, under a Himyarite client king and then the general Abraha.',
        rings: [
          [[37.3, 14.2], [37.7, 15.4], [38.1, 16.4], [38.4, 17.2], [38.6, 17.4], [39.3, 17.3], [40, 16.1],
            [40.6, 15.3], [41.3, 14.6], [40.7, 14.1], [39.9, 13.4], [39.7, 12.6], [38.8, 12.5], [38, 13],
            [37.3, 13.6]],
        ],
        outer: [
          [[42.4, 15.5], [42.6, 14.9], [42.9, 14.2], [43.1, 13.75], [43.1, 13.3], [43.3, 12.6], [44, 12.45],
            [45, 12.55], [45.7, 12.9], [46, 12.9], [47, 13.3], [48.3, 13.75], [49.2, 14.2], [50.5, 14.5],
            [51.7, 15], [52.3, 15.5], [53, 16.4], [54, 16.6], [55.5, 16.8], [55.6, 17.6], [55, 18],
            [54, 18.1], [53, 17.6], [52.2, 16.9], [51.5, 16.1], [50.8, 16.3], [49.8, 16.5], [48.6, 16.4],
            [47.6, 16], [46.9, 15.6], [46.2, 15.55], [45.9, 15.8], [45.45, 15.85], [45.5, 16.3], [45.5, 16.9],
            [45.2, 17.6], [44.6, 18], [43.95, 17.9], [43.6, 17.3], [43.6, 16.43], [43.3, 16.4], [43.33, 16],
            [42.4, 16]],
        ],
      },
      {
        from: 570,
        to: 600,
        note: 'Persian troops take Yemen, and Aksum is an African kingdom again.',
        rings: [
          [[37.3, 14.2], [37.7, 15.4], [38.1, 16.4], [38.4, 17.2], [38.6, 17.4], [39.3, 17.3], [40, 16.1],
            [40.6, 15.3], [41.3, 14.6], [40.7, 14.1], [39.9, 13.4], [39.7, 12.6], [38.8, 12.5], [38, 13],
            [37.3, 13.6]],
        ],
      },
    ],
  },
  {
    id: 'barbaria',
    name: 'the Somali coast peoples',
    aka: 'Barbaria',
    family: 'african',
    kind: 'peoples',
    rank: 3,
    knownFrom: -220,
    summary:
      'Greek sailors called the northern coast of Somalia Barbaria. The Periplus walks along its little market towns one by one, each under its own chief, where ships from Roman Egypt bought myrrh, frankincense and cassia. Ptolemaic elephant hunters had first worked their way down this coast in the 3rd century BCE.',
    sources: [
      'Periplus Maris Erythraei 7-14',
      'Strabo 16.4.14',
      'Casson, The Periplus Maris Erythraei (1989)',
    ],
    phases: [
      {
        from: -800,
        to: 600,
        rings: [
          [[43.1, 11.75], [44, 11.7], [45.5, 11], [47.5, 11.4], [49.5, 11.7], [51, 12.2], [51.7, 11.9],
            [51.8, 10.4], [51.4, 9.4], [50.6, 9.3], [49.8, 9.6], [48.5, 9.7], [47, 9.6], [45.5, 9.4],
            [44.3, 9.6], [43.4, 10.2], [43.1, 11]],
        ],
      },
    ],
  },
  {
    id: 'azania',
    name: 'Azania',
    family: 'african',
    kind: 'peoples',
    rank: 3,
    knownFrom: 50,
    summary:
      'Azania was the Greek name for the East African coast south of the Horn. The Periplus, our only close description, says each of its landing places had its own chief, and that the last of them, Rhapta, paid dues to a chief in South Arabia whose merchants sailed down with the monsoon. Nobody has found Rhapta yet.',
    sources: [
      'Periplus Maris Erythraei 15-18',
      'Ptolemy, Geography',
      'Casson, The Periplus Maris Erythraei (1989)',
    ],
    phases: [
      {
        from: 1,
        to: 600,
        rings: [
          [[50.6, 9.3], [49.3, 8], [48.4, 6], [47.8, 5.3], [46.9, 4], [45.9, 3], [44.7, 2.2], [42.3, 0.2],
            [41.2, -1.4], [40.3, -2.2], [39.6, -3.2], [39, -4.2], [38.6, -5.2], [38.3, -6], [38.6, -7],
            [38.7, -8], [38.9, -8.6], [40.2, -8.6], [40.3, -7.5], [40.2, -6.5], [40.1, -5], [40.8, -3.5],
            [41.8, -2.3], [43, -1.2], [44.5, 0.5], [46, 1.6], [47.6, 3], [48.8, 4.6], [49.8, 6.2], [51.4, 9.4]],
        ],
      },
    ],
  },
];

export const places: WorldPlace[] = [
  {
    id: 'marib',
    at: [45.33, 15.43],
    names: [{ name: 'Marib' }],
    rank: 1,
    kind: 'city',
    modern: 'Marib, Yemen',
    note:
      "Saba's capital, fed by a great dam across the Wadi Dhana that was patched and rebuilt for more than a thousand years.",
    knownFrom: -230,
  },
  {
    id: 'sirwah',
    at: [45.02, 15.45],
    names: [{ name: 'Sirwah' }],
    rank: 3,
    kind: 'sanctuary',
    modern: 'Sirwah, Yemen',
    note: "An early Sabaean temple town, where Karib'il Watar set up the long inscription about his wars.",
  },
  {
    id: 'qarnaw',
    at: [44.82, 16.13],
    names: [{ name: 'Qarnaw' }],
    spans: [[-800, 50]],
    rank: 2,
    kind: 'city',
    modern: "Ma'in, al-Jawf, Yemen",
    note: 'Capital of the Minaeans, the Karna of Eratosthenes.',
    knownFrom: -230,
  },
  {
    id: 'timna',
    at: [45.82, 15],
    names: [{ name: 'Timna' }],
    spans: [[-800, 140]],
    rank: 1,
    kind: 'city',
    modern: 'Hajar Kuhlan, Yemen',
    note:
      "Qataban's capital, where Pliny heard there were 65 temples. Its latest excavators found that it was violently destroyed and abandoned a little before 150 CE.",
    knownFrom: -230,
  },
  {
    id: 'shabwa',
    at: [47.02, 15.37],
    names: [{ name: 'Shabwa' }],
    spans: [[-1000, 450]],
    rank: 1,
    kind: 'city',
    modern: 'Shabwa, Yemen',
    note:
      "Hadramawt's capital, where, Pliny says, every load of frankincense paid a tenth to the god before it could be sold. A Sabaean army captured it around 225 CE, and after Himyar took Hadramawt it slowly declined.",
    knownFrom: -230,
  },
  {
    id: 'zafar',
    at: [44.4, 14.21],
    names: [{ name: 'Zafar' }],
    spans: [[-110, 550]],
    rank: 1,
    kind: 'city',
    modern: 'Zafar, near Yarim, Yemen',
    note: "Himyar's capital from around 110 BCE until the Aksumite conquest. The Periplus calls it Saphar.",
    knownFrom: 50,
  },
  {
    id: 'sanaa',
    at: [44.21, 15.35],
    names: [{ name: "Sana'a" }],
    // first named in Sabaic inscriptions around the turn of the era; the date is approximate
    spans: [[1, null]],
    rank: 1,
    kind: 'city',
    modern: "Sana'a, Yemen",
    note:
      'A Sabaean highland town where kings kept the palace of Ghumdan. In the 6th century Abraha ruled Yemen from here and built a great church, which Arabic writers call al-Qalis.',
  },
  {
    id: 'qana',
    at: [48.34, 14.03],
    names: [{ name: 'Qana' }],
    spans: [[-100, null]],
    rank: 2,
    kind: 'port',
    modern: 'Bir Ali, Yemen',
    note:
      "Hadramawt's harbour on the Indian Ocean, where frankincense was stored and shipped. The Periplus calls it Kane.",
    knownFrom: 50,
  },
  {
    id: 'muza',
    at: [43.3, 13.32],
    names: [{ name: 'Muza' }],
    // first named by Pliny and the Periplus
    spans: [[-50, null]],
    rank: 2,
    kind: 'port',
    modern: 'near Mocha, Yemen',
    note:
      "The busiest Arabian port in the Periplus, run for Himyar's king by a local chief. Nobody has found the port itself; it lay somewhere near Mocha, and its name may live on in the village of Mawza', inland.",
    knownFrom: 50,
  },
  {
    id: 'eudaemon-arabia',
    at: [45.03, 12.8],
    names: [{ name: 'Eudaemon Arabia' }],
    rank: 2,
    kind: 'port',
    modern: 'Aden, Yemen',
    note:
      'The harbour just outside the mouth of the Red Sea where, the Periplus says, ships from Egypt and India used to meet before sailors learned to cross the open ocean.',
    knownFrom: 50,
  },
  {
    id: 'sumhuram',
    at: [54.43, 17.04],
    names: [{ name: 'Sumhuram' }],
    spans: [[-250, 450]],
    rank: 2,
    kind: 'port',
    modern: 'Khor Rori, Oman',
    note:
      "Hadramawt's frankincense port in Dhofar, founded in the 3rd century BCE. The Periplus calls it Moscha Limen.",
    knownFrom: 50,
  },
  {
    id: 'dioscorides',
    at: [54.02, 12.65],
    names: [{ name: 'Dioscorides' }],
    rank: 3,
    kind: 'site',
    modern: 'Socotra, Yemen',
    note:
      'The island of Socotra. The Periplus says its few settlers, Arabs, Indians and even some Greeks, lived on the north coast to trade.',
    knownFrom: 50,
  },
  {
    id: 'najran',
    at: [44.18, 17.49],
    names: [{ name: 'Najran' }],
    rank: 2,
    kind: 'city',
    modern: 'al-Ukhdud, Najran, Saudi Arabia',
    note:
      "An oasis town on the incense road. Aelius Gallus's army took it in 25 BCE, and in 523 CE its Christians were killed on the orders of the Himyarite king Yusuf.",
    knownFrom: -25,
  },
  {
    id: 'qaryat-al-faw',
    at: [45.16, 19.76],
    names: [{ name: 'Qaryat dhat Kahl' }],
    spans: [[-300, 350]],
    rank: 2,
    kind: 'city',
    modern: 'Qaryat al-Faw, Saudi Arabia',
    note: "Kindah's caravan town on the edge of the Empty Quarter, named for its god Kahl.",
  },
  {
    id: 'gerrha',
    at: [49.6, 25.4],
    names: [{ name: 'Gerrha' }],
    spans: [[-330, 250]],
    rank: 2,
    kind: 'city',
    modern: 'al-Hasa oasis, Saudi Arabia (site unknown)',
    note:
      'Nobody has found Gerrha for certain. The dot sits in the al-Hasa oasis, the likeliest spot, though Thaj has its champions.',
    knownFrom: -324,
  },
  {
    id: 'thaj',
    at: [48.72, 26.87],
    names: [{ name: 'Thaj' }],
    spans: [[-300, 300]],
    rank: 3,
    kind: 'city',
    modern: 'Thaj, Saudi Arabia',
    note: 'A large walled town of the Hellenistic centuries, perhaps Gerrha itself or its inland partner.',
  },
  {
    id: 'tylos',
    at: [50.52, 26.23],
    names: [
      { name: 'Dilmun' },
      { name: 'Tylos', from: -324, note: "Alexander's sailors bring home the Greek form of the old name." },
    ],
    rank: 2,
    kind: 'city',
    modern: "Qal'at al-Bahrain, Bahrain",
    note:
      "Dilmun's main town, a mound of settlements built one on top of another since the 3rd millennium BCE.",
    knownFrom: -324,
  },
  {
    id: 'mleiha',
    at: [55.88, 25.12],
    names: [{ name: 'Mleiha' }],
    spans: [[-300, 250]],
    rank: 3,
    kind: 'city',
    modern: 'Mleiha, Sharjah, UAE',
    note: 'An inland town of south-eastern Arabia that struck coins in the name of a ruler called Abiel.',
  },
  {
    id: 'ed-dur',
    at: [55.63, 25.52],
    names: [{ name: 'ed-Dur' }],
    spans: [[-100, 250]],
    rank: 3,
    kind: 'port',
    modern: 'ed-Dur, Umm al-Quwain, UAE',
    note:
      'A busy Gulf harbour around the 1st century CE, possibly the Omana that Pliny and the Periplus mention.',
  },
  {
    id: 'aksum',
    at: [38.72, 14.13],
    names: [{ name: 'Aksum' }],
    // Fattovich's Early Aksumite phase. before it there was only a hamlet on Beta Giyorgis, and Yeha led
    spans: [[-150, null]],
    rank: 1,
    kind: 'city',
    modern: 'Aksum, Ethiopia',
    note:
      'The capital of the kingdom of Aksum, a town from the last centuries BCE, famous for its tall carved stone stelae and its gold coins.',
    knownFrom: 50,
  },
  {
    id: 'adulis',
    at: [39.66, 15.26],
    names: [{ name: 'Adulis' }],
    rank: 2,
    kind: 'port',
    modern: 'Adulis, near Zula, Eritrea',
    note:
      "Aksum's port on the Red Sea, where ivory, tortoiseshell and rhinoceros horn were loaded for Roman Egypt.",
    knownFrom: 50,
  },
  {
    // the Barrington Atlas puts it on the bay at Aqiq. we lose sight of it after Ptolemy's Geography
    id: 'ptolemais-theron',
    at: [38.2, 18.2],
    names: [{ name: 'Ptolemais Theron' }],
    spans: [[-270, 150]],
    rank: 3,
    kind: 'port',
    modern: 'near Aqiq, Sudan (site not certain)',
    note:
      "Ptolemy II's officer Eumedes founded it as the main base for the elephant hunts, where war elephants were gathered for the voyage north to Egypt. By the Periplus's day it was a small trading post with no proper harbour.",
    knownFrom: -270,
  },
  {
    id: 'yeha',
    at: [39.02, 14.29],
    names: [{ name: 'Yeha' }],
    rank: 2,
    kind: 'sanctuary',
    modern: 'Yeha, Ethiopia',
    note:
      "A great temple of the 8th or 7th century BCE, built in the Sabaean style. Yeha was perhaps the capital of D'mt.",
  },
  {
    id: 'opone',
    at: [51.3, 10.42],
    names: [{ name: 'Opone' }],
    // the earliest levels at Ras Hafun are about 1st century BCE (Smith and Wright, Azania 1988)
    spans: [[-100, null]],
    rank: 3,
    kind: 'port',
    modern: 'Ras Hafun, Somalia',
    note:
      'The last of the far-side market towns in the Periplus. Digging at Ras Hafun has turned up Roman-period pottery from the Mediterranean and the Gulf.',
    knownFrom: 50,
  },
  {
    id: 'malao',
    at: [45.02, 10.44],
    names: [{ name: 'Malao' }],
    spans: [[-50, null]],
    rank: 3,
    kind: 'port',
    modern: 'Berbera',
    note: 'A market town of the northern Somali coast in the Periplus, probably modern Berbera.',
    knownFrom: 50,
  },
  {
    id: 'rhapta',
    at: [39.3, -7.85],
    names: [{ name: 'Rhapta' }],
    // nothing earlier than the Periplus knows it, and its site is unknown
    spans: [[1, null]],
    rank: 3,
    kind: 'port',
    modern: 'Tanzanian coast (site unknown)',
    note:
      'The last market town of Azania in the Periplus. Its site is lost; the dot is a rough guess near the Rufiji delta, and Pangani is the other favourite.',
    knownFrom: 50,
  },
];

export const checks: WorldCheck[] = [
  {
    year: -750,
    at: [45.33, 15.43],
    expect: 'saba',
    why: "Marib is Saba's capital in the age of the mukarribs.",
  },
  {
    year: -700,
    at: [46.5, 14.8],
    expect: 'awsan',
    why: "Before Karib'il Watar's war, the Wadi Markha is Awsan's heartland.",
  },
  {
    year: -600,
    at: [46.5, 14.8],
    expect: 'qataban',
    why: 'After Saba broke Awsan, its valleys went to Qataban.',
  },
  {
    year: -600,
    at: [39.02, 14.29],
    expect: 'dmt',
    why: "Yeha's great temple stands in the kingdom of D'mt.",
  },
  {
    year: -300,
    at: [44.82, 16.13],
    expect: 'main',
    why: 'Qarnaw is the Minaean capital Eratosthenes knew as Karna.',
  },
  {
    year: -300,
    at: [39.02, 14.29],
    expect: null,
    why: "Between D'mt and Aksum the highlands have no kingdom we can name.",
  },
  {
    year: -230,
    at: [43.55, 13],
    expect: 'qataban',
    why: "Eratosthenes says Qataban's land reached the straits.",
  },
  {
    year: -400,
    at: [42, 29.3],
    expect: 'qedarites',
    why: "Under the Persians the northern Nafud is still Qedar's.",
  },
  {
    year: -150,
    at: [37.95, 26.79],
    expect: 'lihyan',
    why: 'Hegra has rulers of its own, after Dedan declines and before the Nabataeans come.',
  },
  {
    year: -100,
    at: [54.43, 17.04],
    expect: 'hadramawt',
    why: "Sumhuram is Hadramawt's frankincense port in Dhofar.",
  },
  { year: 50, at: [44.4, 14.21], expect: 'himyar', why: "The Periplus's Charibael rules from Zafar." },
  {
    year: 70,
    at: [42, 29.3],
    expect: 'arab-tribes',
    why: 'The Nafud and the northern Najd are tribal country, between the Nabataeans and Parthia.',
  },
  {
    year: 50,
    at: [54.02, 12.65],
    expect: 'hadramawt',
    why: 'The Periplus says Socotra belongs to the king of the frankincense country.',
  },
  {
    year: 50,
    at: [51.3, 10.42],
    expect: 'barbaria',
    why: "Opone is one of the Periplus's far-side market towns.",
  },
  {
    year: 100,
    at: [38.72, 14.13],
    expect: 'aksum',
    why: 'Aksum is the capital of the kingdom the Periplus describes.',
  },
  {
    year: 150,
    at: [45.33, 15.43],
    expect: 'saba',
    why: 'Saba has broken free of Himyar and rules again from Marib.',
  },
  {
    year: 230,
    at: [43.2, 14.9],
    expect: 'aksum',
    why: 'Abyssinian troops hold the Yemeni Tihama in the early 3rd century.',
  },
  { year: 250, at: [45.16, 19.76], expect: 'kindah', why: "Qaryat al-Faw is the town of Kindah's kings." },
  { year: 280, at: [45.33, 15.43], expect: 'himyar', why: 'Himyar has annexed Saba for good.' },
  { year: 350, at: [47.02, 15.37], expect: 'himyar', why: 'Shabwa has fallen to Himyar.' },
  {
    year: 378,
    at: [51.53, 25.29],
    expect: 'arab-tribes',
    why: "Qatar lies between Persia's Hajar and Mazun, and belongs to the tribes.",
  },
  {
    year: 378,
    at: [47.98, 29.37],
    expect: 'arab-tribes',
    why: 'The bay of Kuwait, south of the Lakhmids and Babylonia, is tribal country.',
  },
  {
    year: 530,
    at: [44.5, 23],
    expect: 'kindah',
    why: 'Kindite kings still lead the tribes of the Najd.',
  },
  {
    year: 550,
    at: [44.4, 14.21],
    expect: 'aksum',
    why: "Abraha rules Yemen, and Procopius says he paid tribute to Aksum's king.",
  },
  {
    year: 565,
    at: [40.35, 30.45],
    expect: 'ghassanids',
    why: "The desert north-east of Dumat al-Jandal is the Ghassanids' side of the line against the Lakhmids.",
  },
];
