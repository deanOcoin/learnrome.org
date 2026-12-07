import type { QA } from '../../types';

/** what a reader asks after the story: what came next, what is left, the famous claims checked */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Was Augustus a king in all but name?',
    a: "In practice, yes, and Romans could see it, though nothing was abolished. Consuls were still elected, the senate met and the courts sat. His power was a bundle of old republican powers voted to him one at a time: in 27 BCE a command over the provinces where the legions stood, in 23 a tribune's powers and a command over every governor, both for life. He called himself princeps, first citizen. Emperor is our word, grown out of imperator, the title soldiers gave a victorious general, which he used as a first name. Cassius Dio, writing two centuries later, simply calls it monarchy.",
    events: ['first-settlement-27bce', 'second-settlement-23bce'],
  },
  {
    q: 'Was Augustus a great general?',
    a: "Not on the battlefield. At Philippi the winning was Antony's, while Octavian, ill, lost his camp to Brutus. Against Sextus Pompey at sea he was beaten more than once, and the victory at Naulochus in 36 BCE was Agrippa's, as was the command of the fleet at Actium. His gifts were choosing men like Agrippa, picking his moments and telling the story afterwards. The Res Gestae claims every victory as his own, and by Roman custom that was fair, since his commanders fought under his authority and his auspices.",
    events: ['philippi-42bce', 'naulochus-36bce', 'actium-31bce'],
  },
  {
    q: 'How far can we trust the Res Gestae?',
    a: "Its facts mostly stand up, and its counts of games, gifts and buildings are probably accurate. What it leaves out is another matter. It never names Antony, Lepidus, Brutus, Cassius or Cleopatra. The war against Sextus Pompey becomes clearing the sea of pirates. The proscriptions are not in it, and neither is Varus's defeat. We can read it at all because cities in the provinces cut copies in stone. The fullest, in Latin with a Greek translation beside it, is on the walls of the temple of Rome and Augustus at Ankara, and pieces survive from two towns in Pisidia, Antioch and another Apollonia.",
    events: ['second-triumvirate-43bce', 'sextus-pompey-39bce', 'augustus-dies-14ce'],
  },
  {
    q: 'Did Augustus take a day from February to make his month as long as July?',
    a: "No. That story is medieval, and is first found in the thirteenth-century astronomer Johannes de Sacrobosco. Under the calendar Caesar brought in for 45 BCE, Sextilis already had thirty-one days and February its twenty-eight, so all the senate did in 8 BCE was rename the month, as Quintilis had been renamed for Caesar. Augustus did mend the calendar, though. The priests had been adding a leap day every third year instead of every fourth, and he had leap years dropped for a time until the count came right.",
    events: ['calendar-46bce'],
  },
  {
    q: 'Did Rome give up on Germany after Varus?',
    a: "Not at once. Tiberius held the Rhine, and from 14 to 16 CE his nephew Germanicus took eight legions back across it, buried the dead on the battlefield, recovered two of the three lost eagles and beat Arminius in open battle. Then Tiberius called him back. The campaigns were costing more than Germany could ever pay, and the advice Augustus left to be read after his death was to keep the empire within its bounds. The lower Rhine stayed the frontier for four centuries. Since 1987 archaeologists have been digging one of the battlefields, at Kalkriese near Osnabrück.",
    events: ['teutoburg-9ce', 'germania-campaigns-12bce'],
  },
  {
    q: 'Who came after Augustus, and did Livia poison him?',
    a: "Tiberius, his stepson, though only after a long run of heirs had died before him: his nephew Marcellus, his friend Agrippa and his grandsons Gaius and Lucius. He adopted Tiberius in 4 CE, and by 14 Tiberius already held the powers that mattered, so the handover was smooth. There was no law of succession because, on paper, there was no throne to inherit. Cassius Dio repeats a rumour that Livia smeared poison on figs still on the tree, which he picked and ate, and few historians believe it. His last grandson, Agrippa Postumus, was killed by his guard straight after his death, on orders no one admitted giving.",
    events: ['augustus-dies-14ce', 'tiberius-14ce'],
  },
  {
    q: "What is left of Augustus's Rome?",
    a: "A good deal. The Ara Pacis was pieced together from fragments dug up over nearly four centuries and has stood since 1938 beside his Mausoleum, which opened to visitors again in 2021. The temple of Mars the Avenger still rises at the back of his forum, the Theatre of Marcellus carries apartments on its arches, and the Pantheon still bears Agrippa's name, though Hadrian rebuilt it. His statue from Prima Porta, now in the Vatican, shows on its breastplate the standards Parthia handed back in 20 BCE. And every August carries his name.",
    events: ['concrete-engineering-20bce'],
  },
];
