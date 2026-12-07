import type { QA } from '../../types';

/** what a reader asks after the story: what came next, what is left, the famous claims checked */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did everyone in the empire become a Roman citizen in 212?',
    a: "Nearly every free person did, men and women alike, which was many millions of people. Slaves did not, and the one surviving copy of the edict shuts out some group in words so damaged that scholars still argue over who they were. The grant also changed what citizenship meant. Once almost everyone had it, it stopped deciding how the law treated you. Rank did that instead: the respectable classes, the honestiores, faced fines and exile where ordinary people, the humiliores, faced flogging and the mines.",
    events: ['citizenship-212ce'],
  },
  {
    q: 'Why was Geta erased?',
    a: "Because Caracalla needed his murder to look like self-defence. He told the soldiers and the senate that Geta had plotted against him, and a brother who was a traitor could not be honoured. So Geta's memory was condemned. His name was cut from inscriptions, his face scraped from paintings, and coins with his face were melted down. Dio says people were put to death just for writing or saying his name. The hollows give him away, though. On his father's arch in the Forum you can still see where his line was cut out and new words put in its place.",
    events: ['severus-193ce'],
  },
  {
    q: 'What is left of the Baths of Caracalla?',
    a: "A great deal. The brick and concrete walls of the main block still stand to much of their height south of the Circus Maximus, with patches of the floor mosaics. The tunnels under them, where slaves fed the furnaces and wood was stored, can be visited, along with the largest shrine of Mithras found in Rome. Some of the baths' sculpture is famous in its own right: the Farnese Bull and the Farnese Hercules, dug up there in the 1540s, are now in Naples. In summer Rome's opera performs in the ruins.",
    events: ['baths-daily-life-80ce', 'mystery-religions-150ce'],
  },
  {
    q: 'Why did he want to be Alexander?',
    a: "Many Romans did. Pompey took the name Magnus, Caesar sighed at his statue, Trajan wished at the Persian Gulf that he were young enough to go on to India. Caracalla took it further than anyone. Dio says he used weapons and cups he believed had been Alexander's, raised his phalanx of Macedonians, and hated Aristotle's followers because Aristotle was said to have had a hand in Alexander's death. Herodian describes portraits with one face split down the middle, half Alexander and half him. Behind it was a real plan to fight Parthia, as Alexander had fought Persia.",
    events: ['alexander-336bce', 'alexander-death-323bce', 'trajan-parthia-114ce'],
  },
  {
    q: 'Why did he make the silver coins worse?',
    a: "Because the army cost more than the empire earned. His father had raised a legionary's pay, and Caracalla raised it again by half, and every emperor also had to pay out gifts when he came to power. In 215 he brought in a new coin, the antoninianus, which carried his portrait in a crown of sun rays. It was officially worth two denarii but held only about as much silver as one and a half. Dio reports his saying that nobody but he should have money, so that he could give it to the soldiers.",
    events: ['debasement-215ce', 'severus-193ce'],
  },
  {
    q: 'What happened after his murder?',
    a: "Macrinus, the prefect who had planned it, was hailed emperor three days later, and lasted fourteen months. He made an expensive peace with Parthia, and the soldiers missed Caracalla's generosity. In 218 Caracalla's aunt, Julia Maesa, put forward her teenage grandson, the priest of the sun god at Emesa, as Caracalla's son. A legion believed it, Macrinus was beaten near Antioch and killed, and the boy, known to us as Elagabalus, became emperor. Parthia itself fell a few years later to the Persians, who would be a much harder enemy.",
    events: ['sassanids-224ce', 'crisis-begins-235ce'],
  },
];
