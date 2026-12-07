import type { QA } from '../../types';

/** what a reader asks after the story: what the wars won, what is left, the famous claims checked */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Justinian bring back the Roman Empire in the west?',
    a: "For a while, and at a terrible price. Africa fell in a single season, but Italy took nearly twenty years of war and came out of them ruined: Rome besieged again and again, its aqueducts cut, its people scattered, its senate fading away. Three years after he died the Lombards crossed the Alps and took most of the north, and Africa fell to the Arab conquests in the century after. What lasted from his reign was the law, and the great church.",
    events: ['justinian-527ce', 'why-west-fell-565ce'],
  },
  {
    q: 'Was Theodora really what the Secret History says?',
    a: "We can't know, and it's worth being careful. Procopius wrote the Secret History around 550 and never published it. It also claims Justinian was a demon whose head left his body at night, and its pages on her youth were written to disgust. Other writers confirm she had been an actress, a trade Roman law held in such contempt that a law had to be changed before a man of his rank could marry her. John of Ephesus, who admired her, calls her 'Theodora from the brothel' in passing. As empress she sheltered the Miaphysite Christians her husband's church condemned. She died in 548, of what one chronicler calls cancer.",
    events: ['justinian-527ce'],
  },
  {
    q: 'How many people died in the Nika riot, and how did it start?',
    a: "Procopius says more than thirty thousand were killed in the Hippodrome, and John Malalas, writing at the same time, gives about thirty-five thousand. Historians take numbers like these as roughly right, though nobody counted. The riot began at the races. The Blues and the Greens, the two great clubs of fans, usually fought each other, but a botched hanging of men from both sides turned them together against the emperor's ministers. The crowd demanded the dismissal of John the Cappadocian, the hated tax minister, and of Tribonian, the lawyer behind the Code, and Justinian gave way on both before the soldiers went in.",
    events: ['justinian-527ce'],
  },
  {
    q: 'What happened to Hagia Sophia?',
    a: "It has stood for nearly fifteen hundred years, though not untouched. Earthquakes cracked the first dome and it fell in 558, and Justinian had it rebuilt, steeper and about six metres higher, by 562. It was the cathedral of Constantinople for more than nine centuries, looted by the crusaders in 1204, and after the city fell in 1453 Mehmed II made it a mosque, and minarets rose round it. Turkey made it a museum in 1934 and a mosque again in 2020. The story that Justinian cried 'Solomon, I have outdone you' is a legend written down some three centuries later.",
    events: ['east-continues-1453'],
  },
  {
    q: 'How deadly was the plague of 541?',
    a: "Nobody knows, and it's one of the liveliest arguments in the field. Procopius and John of Ephesus describe a catastrophe in the capital, and DNA from sixth-century graves in Bavaria, Spain, England and elsewhere has shown that it was Yersinia pestis, the bacterium of the Black Death. Some historians think it killed a quarter or more of the Mediterranean's people and broke Justinian's empire. Others point to taxes, coins and building that carry on regardless, and argue for something grave but smaller. It came back again and again for two centuries, until about 750.",
    events: ['justinian-527ce'],
  },
  {
    q: 'Why does his law code still matter?',
    a: "Because much of the world's law grew out of it. The Code gathered the emperors' laws, the Digest boiled down the books of the great jurists of the second and third centuries, and the Institutes made a textbook for students. In the west it was all but forgotten until the Digest turned up again in Italy in the eleventh century, and the law school at Bologna was built on it. Through the codes of France and Germany and the many countries that copied them, its ideas about contracts, property and persons still shape law from Quebec to Japan.",
    events: ['justinian-527ce', 'praetor-edict-130ce', 'twelve-tables-451bce'],
  },
  {
    q: 'Was Belisarius really blinded and left to beg?',
    a: "No, that's a legend first told about five hundred years later, and made famous by painters in the eighteenth century. The truth is sadder in a quieter way. Justinian never quite trusted his best general. He called him home from Italy in 540, just after Ravenna fell, sent him back later with too few men, and in 562 let him be accused in a plot against the emperor's life. Belisarius lost his honours for some months and then had them back. He died early in 565, the same year as the emperor.",
    events: ['justinian-527ce'],
  },
];
