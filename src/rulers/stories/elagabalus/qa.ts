import type { QA } from '../../types';

/** what a reader asks after the curtain: what came next, and which stories to believe */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Was he really Caracalla’s son?',
    a: 'Almost certainly not. His mother, Julia Soaemias, was a daughter of Julia Maesa, whose sister Julia Domna had married Septimius Severus, so the boy was Caracalla’s cousin once removed. When Caracalla was murdered in 217, the new emperor Macrinus sent Maesa home to Emesa with her fortune. The tale that her grandson was Caracalla’s child was put about to win over soldiers who missed Caracalla and his generous pay, and Herodian says the promise of Maesa’s money did as much as the story.',
    events: ['severus-193ce'],
  },
  {
    q: 'Did he really smother his guests with roses?',
    a: 'Probably not, and the story doesn’t even say roses. The only source is the *Historia Augusta*, which says that in a dining room with a turning ceiling he once buried his hangers-on under violets and other flowers, so that some died because they couldn’t climb out. No other ancient writer mentions it, and Dio and Herodian, who lived through his reign and told plenty against him, say nothing of it. The roses belong to Lawrence Alma-Tadema, whose painting of 1888, *The Roses of Heliogabalus*, fixed the scene in everyone’s mind.',
    events: ['crisis-begins-235ce'],
  },
  {
    q: 'What is the Historia Augusta, and why does nobody trust it?',
    a: 'It is a set of lives of the emperors from Hadrian to the 280s, which claims six authors writing for Diocletian and Constantine. In 1889 the German scholar Hermann Dessau argued that one man wrote it all, much later, near the end of the fourth century, and most scholars now agree. Its author quotes letters, speeches and historians that never existed. Scholars think the first part of his Life of Elagabalus draws on a decent lost source, and that much of the second half, the banquets included, is invention. Historians still read it, because for many reigns it is nearly all we have.',
    events: ['crisis-begins-235ce'],
  },
  {
    q: 'What happened after he died?',
    a: 'His cousin became emperor at thirteen as Severus Alexander and reigned for thirteen years, with first his grandmother Maesa and then his mother Julia Mamaea governing for him. The senate was courted again and the old gods got their places back. But the guard murdered its own prefect, the great lawyer Ulpian, and in 224 a new Persian dynasty, the Sassanids, overthrew Parthia and was soon attacking Rome’s eastern provinces. In 235 soldiers on the Rhine killed Alexander and his mother. The dynasty ended there, and half a century of soldier emperors began.',
    events: ['sassanids-224ce', 'crisis-begins-235ce'],
  },
  {
    q: 'What became of his god?',
    a: 'It most likely went home. Dio says Alexander’s government banished the god from Rome altogether, and the stone seems to have gone back to its temple at Emesa, where it was still worshipped a generation later, when a local usurper, Uranius Antoninus, put it on his coins. The sun stayed dear to emperors and soldiers. In 272 Aurelian beat Zenobia’s army outside Emesa, and in 274 he gave Rome a great temple of Sol Invictus, the Unconquered Sun, with senators as its priests. Whether his Sun owed anything to Elagabal is still argued, and many historians now see a Roman god.',
    events: ['aurelian-270ce', 'palmyra-267ce'],
  },
  {
    q: 'Was he as bad as the sources say?',
    a: 'We can’t tell, because nearly everything comes from his enemies. Dio, a senator of the time, wrote with loathing; Herodian is cooler but disapproving; the *Historia Augusta* invents freely. What is solid is that a teenager who took his priesthood seriously tried to put a Syrian god at the head of Rome’s religion, married a Vestal and offended nearly everyone who mattered. Dio also claims he wore make-up, called a charioteer his husband and asked doctors to give him a woman’s body. Some today see a transgender youth in that, others a senator’s insults. The sources can’t settle it.',
  },
];
