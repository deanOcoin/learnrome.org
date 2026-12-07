import type { QA } from '../../types';

/** what a reader asks after the story: what came next, what is left, the famous claims checked */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Was Sulla really the first Roman to march on Rome?',
    a: "As far as the Romans themselves knew, yes. Their legends told of Coriolanus, an exile who brought an enemy army to the gates around 490, but no Roman general had ever led Roman soldiers against the city. That is why his officers refused to follow him in 88. Once it had been done it was done again and again: by Cinna and Marius the next year, by Sulla himself in 83, by Caesar in 49 and by the young Octavian in 43.",
    events: ['sulla-march-88bce', 'marius-cinna-87bce', 'rubicon-49bce'],
  },
  {
    q: 'How many people died in the proscriptions?',
    a: "We can't say exactly, and the ancient figures wobble. Appian says the first lists named about forty senators and 1,600 knights, and that in all Sulla killed or banished 90 senators, 15 former consuls and 2,600 knights. Valerius Maximus gives 4,700 names. Modern estimates run from a few hundred names on the lists themselves to several thousand dead in all. That is apart from the war, which Appian says cost more than 100,000 young men, and the thousands of prisoners put to death after the Colline Gate. The families lost their property, and the sons and grandsons were barred from office until Caesar let them stand again in 49.",
    events: ['sulla-returns-83bce'],
  },
  {
    q: 'Why did he give up his power?',
    a: "He never really said. He was around sixty and his health was failing, and he may have believed his work was done. Most likely, by then he could afford to. His enemies were dead or in exile, some hundred thousand of his veterans held farms by his settlement, ten thousand freed slaves of the proscribed carried his name, and the senate was packed with his men. The ancient writers argued about it ever after. Caesar, who chose differently, thought it showed Sulla didn't understand power at all.",
    events: ['sulla-resigns-79bce', 'sulla-dictator-82bce'],
  },
  {
    q: 'Did his new constitution last?',
    a: "Not for long. Within months of his death the consul Lepidus was campaigning to undo it, and by 77 he was in arms. Sertorius, one of the proscribed, held out in Spain until he was murdered in 73. In 70 two of Sulla's own officers, Pompey and Crassus, became consuls and gave the tribunes back their powers, and the juries were shared again with the knights. What lasted was his example, of a general with a loyal army who took Rome, killed his enemies by law and still died in his bed.",
    events: ['pompey-crassus-70bce', 'sertorius-80bce'],
  },
  {
    q: "What became of Aristotle's books?",
    a: "Strabo tells the story. Aristotle left his library to his pupil Theophrastus, who left it to Neleus, who took it home to Scepsis in Asia Minor. His heirs hid the books in a cellar from book-hunting kings. Damp and worms got at them before a rich collector, Apellicon of Teos, bought them and had them copied badly in Athens. Sulla took them to Rome. There the scholar Tyrannion worked on them, and Andronicus of Rhodes put out an edition. Historians doubt the books were ever really lost, but much of the Aristotle we read still follows Andronicus.",
    events: ['sulla-athens-86bce', 'greek-absorption-160bce'],
  },
  {
    q: 'Did Sulla really die eaten by lice?',
    a: "Plutarch says his flesh turned to lice, so that no one could keep him clean. It is almost certainly slander: ancient writers told the same death of tyrants and the hated, as a fitting end. Plutarch himself also says an abscess burst as Sulla shouted at a local magistrate in Puteoli, and Appian has him die of a fever. He was a heavy drinker, and many historians think his liver failed. What is clear is that he died in his own bed, in 78, at about sixty.",
    events: ['sulla-resigns-79bce'],
  },
  {
    q: 'Is it true he spared the young Julius Caesar?',
    a: "So Suetonius and Plutarch say. Caesar, eighteen, was married to the daughter of Cinna, Sulla's enemy, and refused to divorce her. He went into hiding, sick with fever, and bribed his way past the men hunting him. His relatives and the Vestal Virgins pleaded for him, and Sulla gave way, warning that there were many Mariuses in this boy. When his own turn came, Caesar made a point of pardoning his enemies, and he posted no lists.",
    events: ['rubicon-49bce', 'sulla-resigns-79bce'],
  },
];
