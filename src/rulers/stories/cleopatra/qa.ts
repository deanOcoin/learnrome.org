import type { QA } from '../../types';

/** what a reader asks after the story: the famous claims checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Was Cleopatra Egyptian?',
    a: "Not by descent. She was a Macedonian Greek, the last of the Ptolemies, the family of the general Ptolemy who took Egypt when Alexander died in 323 BCE. They ruled from Alexandria, a Greek city, and spoke Greek, and Plutarch says she was the first of them to learn Egyptian at all. Her mother is unknown, so some Egyptian ancestors can't be ruled out, but nothing shows them. To her Egyptian subjects she was a pharaoh, carved in the old manner on temple walls, and in public she appeared as the goddess Isis.",
    events: ['alexandrian-war-48bce', 'alexandria-331bce', 'donations-34bce'],
  },
  {
    q: 'Was she really smuggled to Caesar in a carpet?',
    a: "In a sack, Plutarch says. His word means a bag for carrying bedding, and he tells how her friend Apollodorus tied it up with a cord and carried it in through the doors to Caesar. The carpet belongs to later retellings and to the films. Plutarch is our only source for the sack, writing about a century and a half afterwards, so it can't be checked. What is certain is that she reached Caesar, and that he took her side against her brother.",
    events: ['alexandrian-war-48bce'],
  },
  {
    q: 'Could a pearl really dissolve in vinegar?',
    a: "Slowly. A pearl is mostly calcium carbonate, which acid does eat away, but in ordinary vinegar a whole pearl takes many hours, and vinegar strong enough to do it in a moment would not be pleasant to drink. Crushing it first would help. Pliny tells the story as fact, and Macrobius repeats it, but both wrote long after. Perhaps she swallowed the pearl whole and the story did the rest. Pliny tells it among the follies of luxury: she had bet Antony she could spend ten million sesterces on a single dinner.",
  },
  {
    q: 'Did Cleopatra lose Actium by running away?',
    a: "That is how Octavian's side told it, and the story stuck, but the details point to a plan. Her squadron went into battle carrying its sails, which fleets that meant to stand and fight left ashore, so the breakout was planned. Antony's fleet had been bottled up all summer, hungry and losing men to fever and desertion, and the aim was to get away with the war chest. Her sixty ships did. Antony followed with a few dozen of his, the rest surrendered, and his nineteen legions on land gave up within days.",
    events: ['actium-31bce', 'will-seized-32bce'],
  },
  {
    q: 'Did an asp really kill her?',
    a: "No one knows, and Plutarch says so. The asp brought in under a basket of figs was the story Rome told at once: in Octavian's triumph an image of her with the snake on her arm was carried through the streets. But Plutarch also reports that she kept poison hidden in her hair, that no snake was found in the room, and that some saw only two faint marks on her arm. Cassius Dio gives both versions. What is clear is that she chose to die rather than walk in a Roman triumph, as her sister Arsinoe had walked in Caesar's.",
    events: ['deaths-30bce'],
  },
  {
    q: 'What became of her children?',
    a: "Caesarion, seventeen, was killed on Octavian's orders. Her three children by Antony were spared. The twins, Alexander Helios and Cleopatra Selene, walked in Octavian's triumph in 29, and all three were brought up in Rome by Octavia, the Roman wife Antony had divorced. The boys vanish from the record. Selene married Juba II, the scholar king of Mauretania, and reigned beside him. Their son Ptolemy was the last of the line: Caligula had him killed in 40 CE, Suetonius says because his purple cloak drew too many eyes.",
    events: ['deaths-30bce'],
  },
  {
    q: 'What did Rome do with Egypt?',
    a: "Kept it for the emperor. Octavian annexed it at once, but not as an ordinary province. A prefect of equestrian rank governed it and answered to him alone, and no senator could set foot there without his leave, because whoever held Egypt's grain could starve Rome. The treasure he carried home was so great, Suetonius says, that interest rates in Rome fell and land prices rose. He also went to see Alexander's body in its tomb. Asked whether he wished to see the Ptolemies too, he said he had come to see a king, not corpses.",
    events: ['egypt-annexed-30bce', 'alexandria-331bce'],
  },
];
