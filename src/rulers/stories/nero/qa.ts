import type { QA } from '../../types';

/** what a reader asks after the story: the famous claims checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Nero really play music while Rome burned?',
    a: "Probably not, and never on a fiddle, which wasn't invented for another thousand years. When the fire started he was at Antium, thirty-five miles away, and once back he ran the relief, opening his gardens and the public buildings to the homeless and bringing in cheap grain. Tacitus, our earliest full account, reports only a rumour that he sang of the fall of Troy on a private stage while the city burned. Suetonius and Dio, writing later, turn the rumour into a scene. It stuck because he really was a performer, and the picture fit him too well for anyone to check.",
    events: ['fire-64ce'],
  },
  {
    q: 'Did Nero start the fire?',
    a: "We can't know, and Tacitus, writing fifty years later, says the writers before him disagreed. Rome burned often. Its streets were narrow, its apartment blocks were framed in timber, and this fire began in shops full of things that burn. It also destroyed Nero's own palace on the Palatine. What made Romans suspicious was what came after, when he took more than a hundred acres of the cleared ground for the Golden House. Pliny the Elder, who lived through it, blames Nero in passing, and Suetonius and Dio say plainly that he set it. Many historians today lean toward an accident, and think the suspicion is the real story.",
    events: ['fire-64ce', 'insulae-urban-100bce'],
  },
  {
    q: 'What happened to the Golden House?',
    a: "His successors took it apart and gave the ground back to the city. Vespasian drained the lake and began the Flavian amphitheatre on its bed, paid for with the spoils of Jerusalem. By the Middle Ages it was called the Colosseum, probably after Nero's colossus, which Hadrian moved beside it, rededicated to the Sun. After a fire in 104, Trajan filled the rooms on the Esquiline with earth to carry his own great baths. Buried, their paintings survived, and when painters found them around 1480, the grotesques they copied spread across Renaissance Europe, as far as Raphael's loggias in the Vatican.",
    events: ['jerusalem-70ce', 'fire-64ce'],
  },
  {
    q: 'Was Nero as bad as the sources say?',
    a: "Partly. His mother's murder is well attested, and so are the deaths of his stepbrother Britannicus, his first wife Octavia and, after a plot against him in 65, of senators and writers including Seneca and the poet Lucan. But every account we have was written decades later by men who shared the senate's view, drawing on writers under a new dynasty that had every reason to blacken him. Ordinary people seem to have liked him. For years flowers were laid on his tomb, and the Greek east remembered him fondly for freeing Greece. Plutarch imagined his soul in the underworld spared a viper's shape for it.",
    events: ['nero-greece-66ce', 'nero-death-68ce'],
  },
  {
    q: 'What happened after Nero died?',
    a: "A year of civil war. Nero was the last emperor descended from Augustus, and with the family gone, the armies chose. Galba reached Rome in the autumn of 68 and was killed by the guard in January 69. Otho, Nero's old friend, lasted three months before his army lost to the Rhine legions of Vitellius, and Vitellius was killed in December, when the armies of the east and the Danube took Rome for Vespasian. Vespasian's family, the Flavians, ruled for the next twenty-seven years.",
    events: ['four-emperors-69ce', 'nero-death-68ce', 'jewish-revolt-66ce'],
  },
  {
    q: 'Why were the Christians blamed, and how many died?',
    a: "Tacitus says Nero needed culprits to kill the rumour that he had ordered the fire, and chose a group people already disliked, the followers of a man executed in Judaea under Pontius Pilate. He gives no number, only a great multitude, convicted less of arson than of hatred of the human race. Later Christian tradition puts the deaths of the apostles Peter and Paul in Rome under Nero. It was the first time the Roman state and the Christians noticed each other. Until 250, though, action against Christians stayed local and sporadic.",
    events: ['fire-64ce', 'christian-growth-170ce', 'persecution-decius-250ce'],
  },
  {
    q: 'Who were the false Neros?',
    a: "Men who claimed to be him, and found followers. Many in the east doubted he was dead. In 69 a slave or freedman who looked like him and played the lyre gathered deserters on the island of Cythnus, until a Roman governor's men killed him. Another, about 80, raised a following in Asia and fled to Parthia. In 88 a third was welcomed by the Parthians, who gave him up only reluctantly. Some Christians and Jews came to fear that Nero would return, and many scholars think the number 666 in the Book of Revelation spells his name.",
    events: ['nero-greece-66ce'],
  },
];
