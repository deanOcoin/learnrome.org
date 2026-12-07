import type { QA } from '../../types';

/** what a reader asks once the gates are shut: how much is true, what came after, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'How much of this really happened?',
    a: 'Very little of it can be checked. Livy and Dionysius wrote nearly five hundred years later, from stories already shaped by Greek tales of tyrants. Herodotus tells the trick with the poppies about two Greek tyrants and a field of wheat, and Rome’s liberation falls a year after Athens drove out its own tyrant, in 510. But the core is widely accepted. Rome did have kings, the last of them tied to Etruria, and the monarchy ended around 500 BCE. The huge temple of Jupiter on the Capitol was real, and so was a drain for the Forum.',
    events: ['expulsion-509bce', 'tarquinius-priscus-616bce'],
  },
  {
    q: 'What were the Sibyl’s books, and what became of them?',
    a: 'Whoever brought them, the Sibylline Books were real. Rome kept them in a stone chest under the temple of Jupiter, in the care of a board of priests, and read them only on the senate’s orders, when a plague, a portent or a defeat suggested the gods were angry. Their answers brought new gods to Rome, among them the Great Mother from Asia Minor in 204 BCE. The originals burned with the temple in 83 BCE, and a new set was gathered from around the Mediterranean. Maxentius was still consulting them in 312, on the day of the Milvian Bridge.',
    events: ['milvian-312ce'],
  },
  {
    q: 'What happened to Tarquin after he was thrown out?',
    a: 'He spent the rest of his life trying to get back. Livy says Veii and Tarquinii fought for him first, and Brutus died in that battle, in single combat with one of Tarquin’s sons. Then Lars Porsenna, king of Clusium, marched on Rome. Roman legend made that war a string of heroics, Horatius at the bridge and Scaevola’s hand in the fire, but Tacitus and Pliny let slip that Rome may have surrendered. Porsenna did not restore him. The Latins tried next and lost at Lake Regillus. Tarquin died in 495 at Cumae, the guest of its tyrant, Aristodemus.',
    events: ['expulsion-509bce'],
  },
  {
    q: 'Were the Tarquins Etruscan conquerors of Rome?',
    a: 'Probably not conquerors. The legend makes the first Tarquin the son of Demaratus, a Corinthian who settled at Tarquinii, and has him move to Rome to make his way. That fits what archaeology shows of the time: aristocrats moved between cities, and the leading families of Rome, Etruria and Latium shared one culture. The Etruscans kept their own memory of the family. A painted tomb at Vulci, from the fourth century BCE, shows a warrior killing a man labelled Cneve Tarchunies Rumach, Gnaeus Tarquinius of Rome.',
    events: ['tarquinius-priscus-616bce', 'servius-tullius-578bce'],
  },
  {
    q: 'Is anything left of Tarquin’s Rome?',
    a: 'Some of the biggest things are. The platform of the temple of Jupiter on the Capitol, more than fifty metres across, survives in part, and blocks of its foundations can be seen inside the Capitoline Museums. Livy says a consul of the new Republic, Marcus Horatius, dedicated the temple in its first year, and Polybius saw a treaty with Carthage, kept on bronze beside that temple, dated to the same year. The Cloaca Maxima, the drain the story says he made the people dig, still runs under the Forum, though the vaulted channel you can see is much later work.',
    events: ['tarquinius-priscus-616bce', 'consuls-509bce'],
  },
  {
    q: 'Why did Lucretia’s story matter so much?',
    a: 'For the Romans it explained why they had no kings: a crime by a king’s son, and an oath sworn over a dead woman. Livy tells it as a model of a wife’s honour, and later writers kept arguing with it. Augustine asked why she should die for another man’s crime. Shakespeare’s poem The Rape of Lucrece, Rembrandt’s paintings of her and Britten’s opera all go back to a few pages of Livy and Ovid. The Brutus of the story mattered too: Marcus Brutus, who helped kill Caesar in 44 BCE, was proud to claim him as an ancestor.',
    events: ['expulsion-509bce', 'assassination-44bce'],
  },
  {
    q: 'Did the Romans really give up one-man rule?',
    a: 'They gave up the word. The oath was against anyone being king, and Romans kept it fiercely: being accused of aiming at kingship was the deadliest charge in their politics. But the two consuls held the king’s full power between them, and in an emergency the Republic named a dictator, one man with no colleague, for six months. Even the king’s religious duties were kept, by a priest called the king of sacred things. It was a dictatorship with no end date, and talk of a crown, that got Caesar killed.',
    events: ['consuls-509bce', 'dictator-perpetuo-44bce', 'first-settlement-27bce'],
  },
];
