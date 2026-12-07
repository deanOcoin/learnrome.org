import type { QA } from '../../types';

/** what a listener asks once the lamp behind the screen goes out */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Was there a real Romulus?',
    a: 'Almost certainly not. His name seems to have been made from the city’s, the way Greek cities gave themselves founders named after them, and the twins are myth. The year, 753 BCE, is a sum the scholar Varro did seven centuries later, counting back through the consuls and giving each king a set length of reign. The day, 21 April, was older, the shepherds’ feast of the Parilia. What the ground shows is huts on the Palatine from about 1000 BCE, and in the eighth century the hill villages starting to build in common. Andrea Carandini argued that a wall of that century he dug up below the Palatine was Romulus’s own, but few colleagues follow him that far.',
    events: ['rome-founding-753bce', 'iron-age-villages-1000bce'],
  },
  {
    q: 'How old is the story of the twins?',
    a: 'Older than any history of Rome, though the oldest sure trace of it comes centuries after the city began. In 296 BCE two officials, the brothers Ogulnius, set up a statue of the she-wolf suckling the twins by the fig tree, Livy says, and Rome’s silver coins showed the scene from about 269 BCE. Fabius Pictor, the first Roman to write a history, told the story around 200 BCE. Livy and Dionysius set it down in full under Augustus, and Plutarch a century later. Earlier Greek writers had given Rome other founders altogether: a woman called Roma, or a son of Odysseus.',
    events: ['rome-founding-753bce'],
  },
  {
    q: 'Was there really a she-wolf?',
    a: 'Even the Romans wondered. Livy passes on a plainer version: the shepherds called Larentia, the herdsman’s wife, lupa, she-wolf, which was also their slang for a prostitute. The wolf belonged to Mars, so the story tied the city to its war god. Romans showed visitors the Lupercal, a cave at the foot of the Palatine where she was said to have fed the twins, and every 15 February, at the Lupercalia, young men in goatskins ran round the hill striking at the women they met, a blow that was meant to bring children.',
    events: ['rome-founding-753bce'],
  },
  {
    q: 'Is the famous bronze she-wolf ancient?',
    a: 'Perhaps not. The Capitoline Wolf, in the Capitoline Museums, was long dated to the fifth century BCE and called Etruscan. The twins under her were certainly added later, in the late fifteenth century, perhaps by Antonio del Pollaiuolo. In 2006 the restorer Anna Maria Carruba argued that the wolf had been cast in one piece, a method of the Middle Ages, and a radiocarbon test on material from the casting in 2008 pointed to the eleventh or twelfth century CE. Some scholars still defend an ancient date, so the best answer for now is that nobody is sure.',
  },
  {
    q: 'Did Romulus really kill his brother?',
    a: 'The Romans could not agree. Livy gives two versions: Remus falls in a brawl between the brothers’ followers, or, as more people tell it, Romulus kills him for jumping the wall. Ovid blames a man called Celer and has Romulus weep at the funeral, and Dionysius prefers the brawl. Many tellers were plainly uneasy with a city that began with a brother’s death. When Romans fought Romans in the civil wars of the first century BCE, the poet Horace and others read the killing as a curse the city had lived under ever since.',
    events: ['rome-founding-753bce'],
  },
  {
    q: 'What happened to the Sabine women?',
    a: 'In the story they are kidnapped and married by force, and no ancient teller hides that. Livy has Romulus go among them and promise them lawful marriage, a share in all the city has, and children, the dearest thing people have, he says. In the end the women stop the war themselves, and the Sabine king, Titus Tatius, shares the throne. Romans used the tale to explain their wedding customs: the bridegroom carrying his bride over the threshold, and the old wedding cry Talassio. Behind it may lie a memory of Sabine families settling in early Rome. The usual title, The Rape of the Sabine Women, uses rape in its old sense, from the Latin for carrying off.',
    events: ['rome-founding-753bce'],
  },
  {
    q: 'What became of the name Romulus?',
    a: 'It stayed a hard name to carry. In 27 BCE Octavian thought of taking it, Suetonius and Cassius Dio say. It sounded too much like a king, Dio explains, so he became Augustus instead. The founder himself was worshipped as Quirinus, with a temple on the Quirinal hill. The name came back at the very end. In 475 the general Orestes made his teenage son emperor in the west, and the boy was called Romulus. Romans nicknamed him Augustulus, little Augustus, and in 476 Odoacer retired him to Campania on a pension.',
    events: ['first-settlement-27bce', 'odoacer-476ce'],
  },
];
