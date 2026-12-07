import type { QA } from '../../types';

/** what a reader asks once the lamp is out: the notebook, the miracle, the son, the plague, the film */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Marcus mean anyone to read the Meditations?',
    a: 'Almost certainly not. The notes are written to himself, in Greek, the language of philosophy, and the manuscripts call them To himself, a title that was probably not his own. They read as exercises: he reminds himself of Stoic ideas he already holds, again and again, to make them hold under strain, as the historian Pierre Hadot argued. Two books carry a note of where they were written, among the Quadi on the Granua and at Carnuntum, yet the war itself barely appears. How the notebook survived nobody knows. The first sure mention comes about 900, from a Byzantine archbishop, Arethas, who owned an old and battered copy.',
    events: ['marcomannic-166ce'],
  },
  {
    q: 'What really happened in the rain miracle?',
    a: 'A storm broke over a Roman army cut off and dying of thirst, in about 172, and every ancient account treats it as more than weather. They differ on whose god sent it. Dio, a pagan, credits an Egyptian magician travelling with Marcus, Arnuphis, who called on Hermes. The monk Xiphilinus, who made the summary of Dio we read, objected that it was the prayers of Christian soldiers, and Tertullian and Eusebius say Marcus wrote a letter admitting as much. The letter that survives is a forgery. On the column, the rain falls from a winged god of its own.',
    events: ['marcomannic-166ce', 'christian-growth-170ce'],
  },
  {
    q: 'Did Marcus betray the good emperors by making Commodus his heir?',
    a: 'That is how the story is usually told, but there was never a system to betray. Nerva, Trajan, Hadrian and Antoninus each adopted an heir because none of them had a surviving son. Marcus was the first who had one, and a legitimate son passed over would have been a rallying point for any general with ambitions, as Avidius Cassius had just shown. So he made Commodus Caesar at five and co-emperor at sixteen, and gave him the best teachers he could find.',
    events: ['marcus-death-180ce', 'commodus-180ce'],
  },
  {
    q: 'How deadly was the plague that came back from the east?',
    a: 'Nobody counted, so every total is a modern estimate. Galen, who treated it, describes a fever and then a black rash of pustules that dried to scabs, which sounds like smallpox or an ancestor of it. It came west with the army from Mesopotamia in 165 and 166 and returned in waves for at least fifteen years, and in a later outbreak, under Commodus, Dio says two thousand people died in Rome in a day. Estimates of the dead run from a few percent of the empire to a quarter of it. Egyptian tax registers show villages losing a third of their taxpayers, and Marcus had to enlist slaves and gladiators.',
    events: ['antonine-plague-165ce', 'parthian-war-161ce'],
  },
  {
    q: 'Is the film Gladiator right about how he died?',
    a: 'No. In the film Commodus kills his father to stop him handing power back to the senate. Marcus had no plan to restore the Republic, and Commodus had been his co-emperor for three years when Marcus died in camp in March 180, most likely of illness, perhaps the plague. Dio, a senator who loathed Commodus, says he was told the doctors hurried the end to please the son, but he never makes Commodus the killer. Commodus did fight in the arena, and he was murdered in 192, strangled in his bath by a wrestler, not in the arena.',
    events: ['marcus-death-180ce', 'commodus-180ce'],
  },
  {
    q: 'Did Marcus Aurelius persecute Christians?',
    a: 'Not as a policy, though Christians died in his reign. Trajan’s rule still held: Christians were not hunted, but if accused and they refused to sacrifice they could be executed. About 165 the philosopher Justin was condemned at Rome by the city prefect Junius Rusticus, Marcus’s own Stoic teacher. In 177 a mob turned on the Christians of Lyon, and the governor asked the emperor what to do; Eusebius says the answer was to free those who denied the faith and execute the rest. Persecution across the whole empire came only in 250, under Decius.',
    events: ['christian-growth-170ce', 'persecution-decius-250ce'],
  },
  {
    q: 'What is left of Marcus Aurelius today?',
    a: 'More than of most emperors. His notebook was first printed in 1559 and has been translated again and again since, and this century has found it a huge new readership. His column still stands in Rome’s Piazza Colonna, a hundred Roman feet tall and carved with his wars, with Saint Paul on top since 1589, where a statue of the emperor probably once stood. His bronze horseman is in the Capitoline Museums, and a copy stands on the Capitol, in Michelangelo’s square. At Carnuntum, where one of his books was written, you can walk the rebuilt streets of the Roman town.',
    events: ['marcomannic-166ce', 'marcus-death-180ce'],
  },
];
