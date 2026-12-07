import type { QA } from '../../types';

/** what a reader asks after the story: the famous claims checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Pyrrhus actually win his battles against Rome?',
    a: 'He won both of the great ones, Heraclea in 280 and Asculum in 279, and that is the point of the phrase. A Pyrrhic victory is a real victory, one whose cost ruins the winner. His losses were smaller than Rome’s, but they were veterans he had brought from Greece and could not replace, while Rome made up its numbers from its allies year after year. Only at Maleventum, in 275, did the Romans hold the field against him, and even that battle the ancient writers tell in different ways.',
    events: ['pyrrhus-280bce'],
  },
  {
    q: 'If he kept winning, why did he lose the war?',
    a: 'Because Rome would not do what a beaten Greek kingdom did, which was to make terms. After Heraclea the senate was ready to listen to Cineas, until old Appius Claudius told it Rome would never treat with an enemy standing in Italy, and it never did. Behind the legions stood the alliance Rome had built across Italy, which gave it more soldiers than any king could kill. Rome and Carthage, both alarmed, even made a pact against him. And Pyrrhus kept changing his aim, from Italy to Sicily and back, then to Macedon and Greece.',
    events: ['pyrrhus-280bce', 'alliance-system-300bce'],
  },
  {
    q: 'Is the story of the roof tile true?',
    a: 'In outline, yes. Plutarch tells it in detail, drawing on Hieronymus of Cardia, a historian who lived at the courts of the time, and other ancient writers agree that a woman’s tile brought him down. The Argives told it their own way. Pausanias, who saw the place, says they believed the woman was the goddess Demeter in disguise, and that they built a sanctuary of Demeter where he fell and buried him in it. Plutarch is plain that the tile only stunned him, and that a soldier of Antigonus killed him.',
    events: ['tarentum-272bce'],
  },
  {
    q: 'Were his elephants really the first the Romans had seen?',
    a: 'As far as we know, yes. Pliny says Italy first saw elephants in the war with Pyrrhus and called them Lucanian cows, and that Rome itself first saw them in a triumph in 275. Eutropius says the consul Manius Curius led four captured ones in it. A painted plate found at Capena, north of Rome, shows a war elephant with a tower on its back and a calf at its heels, and is often taken for one of his. Romans learned fast. Against Hannibal’s elephants at Zama in 202 they left lanes in their lines for the beasts to run through.',
    events: ['pyrrhus-280bce', 'zama-202bce'],
  },
  {
    q: 'What happened to Tarentum and the Greek south after he left?',
    a: 'His garrison under Milo held Tarentum until 272, the year Pyrrhus died, then handed the city to a Roman consul. Tarentum kept its own government and its Greek way of life, but it lost stretches of its walls and its foreign policy, and owed Rome ships instead of soldiers. By 264 everything from the Arno to the strait of Messina was bound to Rome. That same year a quarrel over Messana, just across the strait, drew Rome into Sicily and its first war with Carthage, the wrestling match Pyrrhus said he was leaving behind.',
    events: ['tarentum-272bce', 'first-punic-264bce'],
  },
  {
    q: 'How good a general was he?',
    a: 'The ancients ranked him among the very best. Livy tells of a talk at Ephesus in which Scipio asked Hannibal who was the greatest general. Alexander, said Hannibal, then Pyrrhus, then himself. Plutarch tells the story once that way and once with Pyrrhus first. The meeting may never have happened, but the ranking shows what later Greeks and Romans thought of him. Pyrrhus also wrote books on generalship, now lost. What he lacked, Plutarch thought, was the patience to keep what he won: he lost what he had by hoping for what he had not.',
    events: ['alexander-336bce', 'zama-202bce'],
  },
  {
    q: 'What became of Epirus after him?',
    a: 'His son Alexander ruled Epirus after him, but the royal line died out around 232 BCE, and the Epirotes then governed themselves as a league. When Rome went to war with Perseus, king of Macedon, some of them, the Molossians among them, took his side. After Rome won at Pydna in 168, it punished them: in 167 the army of Aemilius Paullus sacked seventy towns and, Livy says, enslaved 150,000 people. Ambracia, the capital Pyrrhus had filled with statues, had already fallen to Rome in 189, and its statues were carried off to Rome.',
    events: ['pydna-168bce'],
  },
];
