import type { QA } from '../../types';

/** what a reader asks after the cliff: the famous claims checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Shapur really use Valerian as a footstool?',
    a: "Nobody can say, and there are good reasons to doubt it. The story comes from Lactantius, a Christian teacher who wrote a whole book, about 315, on the horrible deaths of the emperors who persecuted the church, and the footstool and the flayed skin are its proof that God punishes. Eutropius, writing later in the fourth century, says only that he grew old in shameful slavery among the Parthians, as Romans still called the Persians. Shapur's own inscription records the capture and the deportation and nothing more. Some historians think the king kept so valuable a prisoner in some comfort.",
    events: ['valerian-260ce'],
  },
  {
    q: 'Was Valerian really the only Roman emperor ever captured?',
    a: "He was the first, and for eight centuries the only one. In 1071 the Seljuk sultan Alp Arslan took the emperor Romanos IV Diogenes prisoner at Manzikert, in eastern Anatolia, and let him go within about a week on agreed terms. Romanos came home to find himself deposed. His rivals had him blinded, and he died of the wounds the next year. Valerian never came home at all, and nobody knows when or how he died.",
    events: ['valerian-260ce', 'east-continues-1453'],
  },
  {
    q: 'Why did Valerian persecute the Christians?',
    a: "He never says, and nobody writing at the time knew for certain. Dionysius, bishop of Alexandria, whose letter Eusebius copies, says Valerian was at first so friendly that his household was full of Christians, until his finance minister Macrianus turned him. Historians point to the times: plague, war on two fronts and a failing coinage, when an emperor wanted every god on his side, as Decius had in 250. The second edict also took the property of Christian senators, knights and imperial freedmen, so the treasury may have wanted the money. It struck at the church's leaders and its richest members, not at every believer.",
    events: ['persecution-decius-250ce', 'cyprian-plague-249ce'],
  },
  {
    q: 'What happened to the persecution after Valerian was captured?',
    a: "His son stopped it. Gallienus, ruling alone from 260, wrote to the bishops ordering their places of worship and their cemeteries handed back, and Eusebius copies one of his letters. Some forty years of peace followed, in which the church grew and built openly, until Diocletian's great persecution of 303. Across three centuries, empire-wide persecution came in short bursts, under Decius and Valerian in the 250s and under Diocletian after 303, rather than all the time.",
    events: ['great-persecution-303ce', 'persecution-decius-250ce'],
  },
  {
    q: 'What became of the Roman prisoners?',
    a: "Shapur's inscription says he settled them in Persis, Parthia, Khuzestan and other provinces. He built new cities for them, and one in Khuzestan was named Better-than-Antioch-of-Shapur, Gundeshapur in later centuries, which says where many came from. Engineers among them were put to work, and Persian and Arab tradition gives them the dam and bridge across the Karun at Shushtar, Band-e Qaisar, which carried traffic until it broke in 1885. Christians among the deportees from Antioch took their faith with them, and helped root the church in Persia.",
    events: ['valerian-260ce', 'sassanids-224ce'],
  },
  {
    q: 'What happened to Gallienus and the broken empire?',
    a: "He ruled for eight more years, mostly at war. Postumus held Gaul, Britain and Spain as a Roman state of his own, while in the east Odaenathus of Palmyra beat the Persians as Gallienus's general, reaching the walls of Ctesiphon, until he was murdered in 267 and his widow Zenobia took the eastern provinces for herself. Gallienus kept Italy and the Balkans with a new mobile cavalry force, until his own officers killed him outside Milan in 268. Aurelian put the three pieces back together between 272 and 274.",
    events: ['gallic-empire-260ce', 'palmyra-267ce', 'aurelian-270ce', 'army-transformation-270ce'],
  },
  {
    q: 'Can you still see the relief?',
    a: "Yes. It is at Naqsh-e Rustam, a short way north of Persepolis in the province of Fars in Iran, cut into the cliff below the tombs of four Persian kings of the Achaemenid line, Darius I among them, as if to claim them as forebears. The tower with Shapur's inscription still stands facing it. He had the triumph carved again at Bishapur and at Darabgerd, in versions with more figures. Most scholars read the man held by the wrist as Valerian and the kneeling one as Philip the Arab, who had bought peace in 244, though not everyone agrees which is which.",
    events: ['valerian-260ce'],
  },
];
