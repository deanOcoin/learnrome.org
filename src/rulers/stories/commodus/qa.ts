import type { QA } from '../../types';

/** what a reader asks after the story: the film checked, the father's choice, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Commodus die in the arena, as in the film Gladiator?',
    a: "No. On this the film is fiction. Commodus didn't seize the throne from his father. He was the legitimate heir, co-emperor with Marcus from 177, and he ruled for twelve years. He died in a palace plot on the last night of 192, poisoned and then strangled in his bath by his wrestling partner, nowhere near the arena. Marcus Aurelius had no plan to bring back the Republic either. What the film gets right is that an emperor really did fight as a gladiator in front of Rome.",
    events: ['commodus-180ce', 'marcus-death-180ce'],
  },
  {
    q: 'Why did Marcus Aurelius leave the empire to his son?',
    a: "Because he had a son. The four emperors before him each adopted a grown man as heir, and it is often said they chose the best man on principle. But none of them had a surviving son to pass over, so adoption was a necessity dressed up as a virtue. Marcus was the first of them to face the real choice. Passing over a legitimate adult son would have left a rallying point for civil war, so he gave Commodus the best tutors alive, made him co-emperor at sixteen, and named him.",
    events: ['marcus-death-180ce', 'nerva-trajan-96ce'],
  },
  {
    q: 'Was it a mistake to give up the war on the Danube?',
    a: "People at the time were divided, and historians still are. Marcus had spent fourteen years fighting the Marcomanni, Quadi and their neighbours, and the Historia Augusta claims he meant to make new provinces across the river, though that source invents freely. Commodus settled within months, with subsidies, recruits for the army and a cleared strip along the bank. You can read that as the sensible end of a war nobody could finish, or as throwing away a conquest that was nearly complete. The Danube provinces settled back into garrison routine for decades.",
    events: ['marcomannic-166ce', 'marcus-death-180ce'],
  },
  {
    q: 'Can we trust what Dio says about Commodus?',
    a: "Partly. Cassius Dio was a young senator in Rome by the end of the reign, and he sat through the games he describes, which makes him an eyewitness of a rare kind. But he was a hostile one. His class was the one Commodus humiliated, and his history is in part the senate's revenge. Herodian, another contemporary, loves a good scene, and the Historia Augusta, written much later, makes things up. What their contempt hides is that Commodus stayed popular with the people of Rome and with the army far longer than with the men who wrote him down.",
    events: ['commodus-180ce'],
  },
  {
    q: 'Were gladiator fights the most popular show in Rome?',
    a: "No, though it's the picture most of us carry. Chariot racing drew bigger crowds by every measure. The Circus Maximus held about three times as many people as the Colosseum, race days came far more often than games, and the best-paid performers in the empire were the drivers. Emperors were expected to give games. What scandalised Rome about Commodus was the emperor himself down on the sand. His own fights, by Dio's account, were sparring bouts with a wooden sword, and of course he won them.",
    events: ['chariot-racing-50ce', 'commodus-180ce'],
  },
  {
    q: 'What happened after Commodus died?',
    a: "The year of the five emperors. The plotters made Pertinax, the city prefect and a freedman's son, emperor that same night, and the senate agreed. He tried to tame the guard and lasted 87 days before it killed him. Then the guard sold the throne to Didius Julianus for 25,000 sesterces a man, and three frontier armies named their own generals. Septimius Severus, with the Danube legions closest to Rome, got there first, dismissed the guard and spent four years beating his rivals. His family ruled, with one short break, until 235.",
    events: ['five-emperors-193ce', 'severus-193ce'],
  },
  {
    q: 'What is left of Commodus today?',
    a: "His face, mostly. The finest portrait is a marble bust in the Capitoline Museums, found in 1874 on the Esquiline, showing him as Hercules with the lion's skin over his head and the club in his hand. His coins show him in the same skin, and some inscriptions still show the gap where his name was cut out after his death. The column of his father in Piazza Colonna, with its scenes of the Danube war he ended, was finished in his reign or just after. And the film has made him one of Rome's best-known villains.",
    events: ['commodus-180ce', 'marcomannic-166ce'],
  },
];
