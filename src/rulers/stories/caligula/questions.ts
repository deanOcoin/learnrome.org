import type { QA } from '../../types';

/** what a reader asks after the curtain comes down */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Caligula really make his horse a consul?',
    a: 'No source says he did. Suetonius, writing about eighty years later, lists the marble stall, the ivory manger, the purple blankets and the jewelled collar, and adds only that Gaius is said to have planned a consulship for the horse. Cassius Dio, nearly two centuries on, says he promised it and would have done it had he lived longer. The lists of consuls for these years name no horse. Many historians read it as one of his jokes at the senate’s expense: the office had become so empty that his horse could fill it.',
    events: ['caligula-37ce'],
  },
  {
    q: 'Was he mad?',
    a: 'Nobody can say. The illness of late 37 was real, and Philo, who lived through it, dates the change in him to it, but no ancient writer names the disease, and modern guesses such as epilepsy or a thyroid disorder can’t be tested. The stories were written down by the class he humiliated, and they pile up without sorting rumour from fact. Some historians, Aloys Winterling the best known, see a method in it: a young autocrat dropping Augustus’s pretence that the emperor was only the first senator, and making senators act out their servility in public.',
    events: ['caligula-37ce'],
  },
  {
    q: 'What happened after the murder?',
    a: 'For a day Rome had two governments. The consuls called the senate to the Capitol, and some senators talked of bringing back the Republic. Meanwhile soldiers ransacking the palace found Claudius, Gaius’s fifty-year-old uncle, and carried him off to the guard’s camp, where he promised each man 15,000 sesterces. By the next day the senate had to accept him. Chaerea, who had hoped for a republic, was put to death on the new emperor’s orders. From then on every reign opened with a payment to the soldiers.',
    events: ['claudius-41ce'],
  },
  {
    q: 'Did he really mean to invade Britain?',
    a: 'Probably, for a time. In 39 and 40 he gathered a large army on the Rhine and in northern Gaul, and a British prince, Adminius, came over to him after a quarrel with his father, King Cunobelinus. Suetonius says Gaius wrote to the senate as though the whole island had surrendered. The army never sailed. Historians still argue over the shells: a punishment for troops who refused to cross, a misunderstood order, or a story that grew in the telling. Three years later Claudius invaded, perhaps with the ships and stores Gaius had gathered.',
    events: ['britain-43ce'],
  },
  {
    q: 'Is anything of his still standing?',
    a: 'More than you might expect. The obelisk in St Peter’s Square was brought from Alexandria on his orders for his racetrack on the Vatican, and it is the one obelisk in Rome that has never fallen. He began the two aqueducts Claudius finished as the Aqua Claudia and the Anio Novus, whose arches still stride across the countryside southeast of the city. His two huge pleasure barges were recovered when Lake Nemi was drained around 1930 and burned in 1944, but many of their bronze fittings survive in museums. His lighthouse at Boulogne stood until 1644.',
  },
  {
    q: 'Why did his own guards kill him?',
    a: 'Chaerea had a grudge of his own, the watchwords and the jokes about his voice, but the plot was wider than one man. Suetonius says the prefects of the guard and the most powerful freedmen of the palace were in on it, and Josephus names senators too. An earlier plot, in 39, by Gaetulicus, the commander on the Upper Rhine, and by Lepidus, the widower of Gaius’s sister, had already failed. Underneath it was the flaw Augustus left behind. There was no lawful way to remove an emperor, so the armed men nearest him were the only check.',
    events: ['caligula-37ce', 'standing-army-25bce'],
  },
  {
    q: 'Who tells us all this, and can we trust them?',
    a: 'Two men who knew him wrote about him: Philo of Alexandria, who led a Jewish embassy to him in 40, and the philosopher Seneca, whom Gaius nearly had put to death. Both loathed him. Josephus, writing some fifty years on, gives the fullest account of the murder. Suetonius wrote about eighty years later and Cassius Dio almost two centuries later, both from the senators’ side, and the books of Tacitus on these years are lost. Some stories, like the murder, are well attested. Others, like the horse, read more like the rumours of a frightened court.',
    events: ['caligula-37ce'],
  },
];
