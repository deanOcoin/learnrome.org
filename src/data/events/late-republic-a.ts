// 133-62 BCE, Tiberius Gracchus to Pompey's return. deltas follow manifest B exactly

import type { RomeEvent } from '../../types';

export const LATE_REPUBLIC_A_EVENTS: RomeEvent[] = [
  {
    id: 'pergamon-133bce',
    year: -133,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Attalus III Wills Pergamon to Rome',
    headline: 'A childless Greek king leaves his whole kingdom to the Roman people in his will, and the richest province Rome ever acquired arrives without a war.',
    tags: ['economic', 'constitutional'],
    body: `In 133 BCE Attalus III, childless king of Pergamon, one of the wealthiest states in the Greek east, died and named the Roman people his heir. Rome had gained territory by conquest and by treaty, and sometimes just by seizing a chance, but it had never inherited a kingdom. First came a four-year rising led by a pretender, Aristonicus, who armed slaves and proclaimed a utopian "City of the Sun". Once it was put down, Rome organized western Asia Minor as the province of Asia, crowded with old Greek cities, trade and taxable wealth, and acquired without a single campaign of conquest.

A king giving his state away is less strange than it sounds. The Attalids had owed their position to Rome since the Treaty of Apamea in 188 carved up Seleucid Asia Minor in their favor. Attalus had no heir, and a contested succession would have invited exactly the war among neighbors that his will forestalled. Rome would have absorbed the kingdom sooner or later, and the bequest made that orderly. Still, Aristonicus found an army among the poor and the unfree, which suggests the countryside saw the arrangement rather differently.

What Rome did with the gift mattered more in the end than the gift. Tiberius Gracchus at once proposed spending the Attalid treasury on his land commission, trespassing in one motion on the Senate's traditional control of both finance and foreign policy. A decade later a law of Gaius Gracchus put the right to collect Asia's tithe up for auction at Rome. Companies of publicani, private tax contractors drawn from the equestrian order, bid a lump sum in advance, then went east to recover it from the provincials with a margin, plus interest on arrears. Governors who got in the companies' way made powerful enemies, so most worked with them or looked away.

So Asia became the great prize of the equestrian order, the place where Roman money was made, and the reason a class of wealthy non-senators came to have a direct financial stake in how the empire was run.`,
    whyItMatters: `The bequest changed what a province was for. Sicily had been a strategic acquisition that happened to pay. Asia was wanted for its revenue from the start, with a garrison attached. It also created a Roman interest group, the publicani and their equestrian backers, whose fortunes depended on extraction and who would fight in the courts and assemblies for the right to keep extracting. Nearly every institutional battle of the next generation, from who sat on juries to relief on tax contracts, is a fight over who profits from Asia. The bill for all that squeezing came due in 88 BCE, when the province's cities helped massacre their Roman residents in a single day.`,
    control: { asia: 'provincial' },
    connects: ['magnesia-190bce', 'publicani-140bce', 'carthage-corinth-146bce'],
    sources: [
      { author: 'Livy', work: 'Periochae 58–59', note: 'For these years only a late summary of Livy survives, so the story comes down to bare bones.' },
      { author: 'Sallust', work: 'Histories (fragments)', note: 'Preserves a letter of Mithridates claiming that Rome forged royal wills like this one. It’s enemy propaganda, but a fair reminder of how conveniently the bequest served Rome.' },
      { author: 'Mary Beard', work: 'SPQR' },
    ],
  },
  {
    id: 'gracchus-tiberius-133bce',
    year: -133,
    era: 'late-republic',
    weight: 3,
    reliability: 'well-attested',
    title: 'Tiberius Gracchus Is Killed',
    headline: 'A tribune pushing land reform stands for re-election and is beaten to death by senators armed with the legs of broken benches, Rome’s first deadly political violence in three centuries.',
    tags: ['constitutional', 'social'],
    body: `In 133 BCE the tribune Tiberius Sempronius Gracchus proposed a land law enforcing an old and universally ignored cap on holdings of public land, with the surplus to be shared out in small plots to landless citizens. When a fellow tribune, Marcus Octavius, vetoed it, Tiberius had the assembly vote Octavius out of office, which no one had ever done, and passed the law. When he then stood for a second tribunate straight away to protect it, a crowd of senators led by his own cousin Scipio Nasica, the pontifex maximus, clubbed him and some three hundred of his followers to death on the Capitol with benches and staves. The bodies went into the Tiber by night. Rome had not seen a citizen killed over politics in three centuries.

The grievance Tiberius took up was real and old. Under the Licinio-Sextian rules of 367, holdings of the public land Rome had confiscated across Italy were supposed to be capped at roughly 500 iugera, but in practice the rich had swallowed it into vast estates worked more and more by slaves. Ancient writers tied this to a shrinking class of smallholder-soldiers and a crisis in recruiting. Plutarch has Tiberius radicalized on a ride through Etruria, seeing gangs of barbarian slaves where citizen farmers should have been. That journey is a literary set piece, and modern historians argue over how far the census figures record a real collapse in population rather than a failure to register. Nobody doubts how politically charged the issue was in 133, though.

What made Tiberius so dangerous to his opponents was the way he went about it. Taking a bill straight to the assembly without the Senate's blessing was legal but confrontational. Deposing Octavius broke the tribunate's most basic convention. Proposing to pay for his commission out of Attalus's bequest reached into the Senate's control of finance and foreign affairs. Standing for re-election looked like a bid for permanent personal power. Each step had an arguable precedent, but together they looked like a man dismantling every check that applied to him.

The response had no legal form at all. There was no emergency decree and no trial, and no magistrate acted under any recognized power; the chief priest of the Roman state led a lynch mob. Yet the land commission went on distributing land for years afterward, which tells us the Senate had objected to the man and his momentum more than to his policy. Nasica, awkwardly, was sent on a mission to Asia, where he died. No one was ever prosecuted.`,
    whyItMatters: `The Republic had no police force and no soldiers inside the city. Its politics ran on self-restraint, and that restraint held for three hundred years because no one had tested it until 133. Killing a tribune of the plebs, whose office was sacrosanct and built to be untouchable, cost the killers nothing. Once political murder had proved free, everyone who came after priced it in, and you can follow the escalation in a straight line: an emergency decree and three thousand dead in 121, street gangs and lynched tribunes in 100, an army marching on the city in 88. The legions of 88 acted on the same logic as the benches of 133, only with better equipment.`,
    misconception: {
      claim: "Tiberius Gracchus was a dangerous revolutionary trying to overthrow the Republic.",
      correction: "He can look like one, but he was a well-connected aristocrat using the real legal powers of the tribunate for a reform the Senate half accepted, and his land commission kept working for years after his death. What was truly new in 133 was the response to him, the Republic's first political massacre.",
    },
    control: {},
    spatialFocus: ['latium'],
    connects: ['latifundia-crisis-180bce', 'licinio-sextian-367bce', 'numantia-143bce', 'pergamon-133bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Tiberius Gracchus', note: 'He wrote more than two centuries later, working from partisan pamphlets on both sides. The ride through Etruria is a literary set piece.' },
      { author: 'Appian', work: 'Civil Wars I', note: 'Appian chose 133 as the starting point for his history of the civil wars, so the idea of this event as "the beginning of the end" is partly his own design.' },
      { author: 'Mary Beard', work: 'SPQR', note: 'She cautions that the manpower crisis the ancient sources give as the reason for the land bill is a weaker explanation than it looks.' },
    ],
  },
  {
    id: 'insulae-urban-100bce',
    year: -125,
    dateNote: 'c.',
    era: 'late-republic',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Insulae: Where Most Romans Lived',
    headline: 'Most Romans live stacked in rented apartment blocks that routinely burn and collapse, while the rich live at street level behind windowless walls.',
    tags: ['daily-life', 'social'],
    body: `By the late second century BCE Rome was growing toward half a million people, a megacity by pre-industrial standards, swollen by migrants from an Italian countryside being turned over to slave-worked estates. Almost none of them lived in houses. The typical Roman home was a rented room in an insula, a timber-and-rubble apartment block of four, five or more stories, with shops on the ground floor and the poorest tenants at the top, farthest from the water supply and nearest the fires. The wealthy lived in a domus, a single-family courtyard house, inward-facing and nearly windowless, often standing right beside the tenements. Rome had no zoning.

The economics were hard on tenants. Land inside the city was scarce, so landlords built high and cheap, collapses and fires were ordinary events, and rent ate much of a poor family's income. Crassus famously built part of his fortune buying burning and collapsed buildings at panic prices. With chains of subletting, the person you paid was rarely the person who owned the building.

There's a caveat, though. The well-preserved insulae archaeologists can actually walk through are at Ostia and date from the empire. The Republic-era city is pieced together from literary complaints, legal texts on collapse and rent, and fragments, so we're confident of the outline but the detail is thin.`,
    whyItMatters: `Late-republican politics was a competition for the people who lived in these buildings. Paying heavy rent, at constant risk of fire, and dependent on grain that others shipped in and sold, they were the constituency behind the grain laws, the street gangs and the games, and their insecurity is why those tools worked. It's hard to see why a free grain dole or a spectacular set of games turned into political power until you know how the voters lived.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    connects: ['latifundia-crisis-180bce', 'slavery-captives-195bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Crassus', note: 'The fire-sale story is moralizing biography, so trust the mechanism more than the polished details.' },
      { author: 'Mary Beard', work: 'SPQR', note: 'She points out how much of our physical evidence for ordinary housing is imperial-era Ostia projected backward.' },
    ],
  },
  {
    id: 'gracchus-gaius-123bce',
    year: -123,
    yearEnd: -121,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Gaius Gracchus and the First Emergency Decree',
    headline: 'Ten years after his brother’s murder, Gaius Gracchus builds a legislative coalition the Senate cannot outvote, so the Senate invents a decree that licenses killing him.',
    tags: ['constitutional', 'social'],
    body: `Gaius Gracchus, tribune in 123 and again in 122 BCE, was a more dangerous opponent than his brother because he thought in systems. His laws steadied the price of grain in the city, built roads and planted colonies, one of them, provocatively, on the cursed site of Carthage. They moved the juries of the extortion court from senators to equestrians and put the tax contracts of Asia up for auction at Rome. Each measure brought a group of supporters with it: the urban poor, the Italian businessmen, the equestrian order. He also proposed giving citizenship to the Latins. That measure failed, and the failure came back with interest a generation later.

In 121, with Gaius out of office and his colonial law under attack, a scuffle at a public meeting left a consul's attendant dead. The Senate then passed something new, the senatus consultum ultimum, a resolution instructing the consul Opimius to "see to it that the state comes to no harm." With that behind him, Opimius raised armed men and stormed the Aventine, where Gaius and his ally Fulvius Flaccus had gathered, and killed them. Gaius died at the hand of his own slave, on his own orders, as the hunters closed in. About three thousand of their followers were executed afterward without trial. Opimius was prosecuted and acquitted. He then built a temple of Concord in the Forum, and someone scratched on it that discord had built it.

So the pattern set in 133 now came with legal armor. The Republic had found a way to authorize the killing of citizens, after the fact and in vague terms, and it had shown that a magistrate who used it would walk free.`,
    whyItMatters: `The senatus consultum ultimum is the constitutional legacy of the Gracchi, and it belonged to their enemies. From 121 onward the Republic had a tool for turning political crisis into licensed violence. It was used against Saturninus in 100 and against Catiline's men in 63, and brandished against Caesar in 49. Every use taught the populares, the politicians who worked through the people's assemblies, that the Senate would kill rather than lose. Gaius left another legacy that cut just as deep. By handing the equestrians the courts and the Asian taxes, he built a lasting rivalry between the two rich classes of Rome, and every later crisis exploited it.`,
    control: {},
    connects: ['gracchus-tiberius-133bce', 'pergamon-133bce', 'publicani-140bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Gaius Gracchus', note: 'He paired this life with his brother’s and shaped the two as a tragedy, so the dramatic arc is Plutarch’s own.' },
      { author: 'Appian', work: 'Civil Wars I', note: 'Appian records Opimius’s acquittal, which suggests that people at the time accepted the decree as legal. Some of the outrage came later.' },
    ],
  },
  {
    id: 'narbonensis-121bce',
    year: -121,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Province: Gallia Narbonensis',
    headline: 'Rome annexes the Mediterranean coast of Gaul to secure the land road to Spain and calls it simply “the Province,” a name that survives today as Provence.',
    tags: ['military', 'infrastructure'],
    body: `In the 120s BCE Rome's old ally Massilia (Marseille) asked for help against raids by its Gallic neighbors, and the campaigns Rome sent in answer hardened into annexation. Roman armies broke the Saluvii, then the Allobroges and the Arverni, who were beaten in a battle at the Rhône in 121 in which the Arvernian king Bituitus was captured. The coastal strip from the Alps to the Pyrenees became the province later called Gallia Narbonensis. At the time Romans mostly just called it provincia, the province, and that was all it needed to be, since its job was to serve as the land bridge between Italy and the Spanish provinces.

You can tell what Rome wanted from what it built there. The Via Domitia, the first Roman road in Gaul, ran the length of the coast toward Spain, and in 118 the citizen colony of Narbo Martius (Narbonne) was planted on it. In the same decade Metellus subdued the Balearic islands, clearing out pirate bases and settling Roman colonists, so that the western sea lanes and the land route both now ran under Roman control.

Beyond the province, Gaul was still a patchwork of independent Celtic peoples, the Aedui, Arverni, Sequani and the rest. Now they had a Roman border to trade across and borrow from, and in the end to be invaded from.`,
    whyItMatters: `Narbonensis was annexation for the sake of infrastructure. The province existed to carry a road, and the road existed because Rome's empire in Spain needed a secure route to reach it. Conquest was starting to create its own necessities, with each acquisition requiring the next, and the new frontier did double work later on. It put a Roman target within reach of the migrating Cimbri in 105, and it gave Caesar both the legal footing and the launching point for his entry into free Gaul in 58.`,
    control: {
      'gallia-narbonensis': 'provincial',
      baleares: 'provincial',
      'gallia-aquitania': 'rival-celtic',
      'gallia-lugdunensis': 'rival-celtic',
      'gallia-belgica': 'rival-celtic',
    },
    connects: ['scipio-spain-209bce', 'gallic-sack-390bce'],
    sources: [
      { author: 'Strabo', work: 'Geography', note: 'He wrote under Augustus, when the province had long been settled, so he is looking back.' },
      { author: 'Livy', work: 'Periochae 61', note: 'The summary of Livy keeps little more than the victories and the triumphs.' },
    ],
  },
  {
    id: 'jugurthine-112bce',
    year: -112,
    yearEnd: -105,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Jugurtha: A City for Sale',
    headline: 'A Numidian usurper buys acquittals and delays in Rome itself, until a massacre of Italian traders forces a war that makes Marius and Sulla.',
    tags: ['military'],
    body: `Numidia, the Berber kingdom next to Rome's African province, had been a loyal client ever since its founder Masinissa fought beside Scipio at Zama. When the succession broke apart in the 110s BCE, the ruthless and Roman-educated prince Jugurtha killed one co-heir and besieged another in the city of Cirta, and when he took it in 112 he massacred the Italian merchants who had helped defend it. That made war unavoidable, yet for years Rome waged it with astonishing half-heartedness, and the explanation people reached for at the time was bribery. Commissions sent to divide the kingdom came home rich. One commander gave Jugurtha absurdly gentle terms. Summoned to Rome under a safe conduct, Jugurtha arranged the murder of a rival claimant inside the city and left unpunished. Sallust gives him a parting line about Rome as a city for sale, doomed the moment it finds a buyer.

The war turned serious when a Roman army under Aulus Postumius was beaten and sent under the yoke in 109, a humiliation Rome hadn't swallowed in living memory. Metellus, a competent aristocrat, wore Jugurtha down but couldn't catch him. His ambitious legate Gaius Marius was a novus homo, a "new man", the first of his family to reach the Senate, and he campaigned for the consulship by claiming that the nobility was running the war for its own convenience. He was elected for 107, and the African command came to him by a vote of the people instead of the usual assignment by the Senate, an ominous novelty.

In the end Jugurtha was caught by treachery rather than in battle. Marius's quaestor, a dissolute young patrician named Lucius Cornelius Sulla, persuaded King Bocchus of Mauretania to betray his son-in-law. Jugurtha was handed over in 105, walked in Marius's triumph in 104, and was strangled in the Tullianum prison. Sulla commemorated the capture on his seal ring. It was the opening scene of a rivalry that would one day fill Rome with corpses.`,
    whyItMatters: `The Jugurthine War mattered less for Africa than for what it did to Roman politics. It made Marius's career and gave Sulla his start. Worse, it turned "the nobility is for sale" into an argument that won elections, and it established that the people could take the Senate's most jealously guarded privilege, the assignment of military commands, and hand a command to their favorite. The extraordinary commands of the next generation, from Pompey's pirate war to Caesar's Gaul, all came through the door opened in 107.`,
    control: { numidia: 'contested' },
    connects: ['zama-202bce', 'carthage-corinth-146bce'],
    sources: [
      { author: 'Sallust', work: 'The Jugurthine War', note: 'Our main narrative, written decades later by a partisan of Caesar. The corruption of the nobility is his thesis as much as his finding.' },
      { author: 'Plutarch', work: 'Life of Marius' },
      { author: 'Adrian Goldsworthy', work: 'In the Name of Rome' },
    ],
  },
  {
    id: 'cimbri-teutones-113bce',
    year: -113,
    yearEnd: -101,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Cimbri and Teutones',
    headline: 'Migrating peoples from the north destroy five Roman armies in twelve years, and at Arausio Rome loses more men in a day than it lost at Cannae.',
    tags: ['military'],
    body: `In 113 BCE a Roman army was mauled at Noreia, in the eastern Alps, by peoples no Roman had heard of. These were the Cimbri and Teutones, whole nations on the move with wagons, families and herds, probably from the Jutland peninsula, though the sources wrote long afterward and were guessing. For the next decade they wandered along Rome's northern margins, and every army sent against them was beaten. The catastrophe came in 105 at Arausio (Orange), in the new Gallic province. Two consular armies were there, under an arrogant noble and a new man the noble refused to obey, and they camped apart and were destroyed separately. Ancient figures claim eighty thousand dead or more. We can't check the numbers, but even discounted, Arausio stands with Cannae. And this time there was no Hannibal to negotiate with, only a moving wall of people who might turn toward Italy in any season.

Rome panicked in a very old way. The terror of the Gauls who had burned the city in 390 came back to life and attached itself to the newcomers. In the short run Rome was saved by luck, because the victors turned toward Spain instead of Italy, buying years Rome had done nothing to earn. Over the longer run, oddly enough, the panic itself saved it, because it swept constitutional scruples aside. Marius, the people's general, was re-elected consul year after year, in absentia and against law and custom, to rebuild the army.

The disaster had casualties at home too. The noble commander at Arausio, Caepio, was already notorious for the disappearance of a fabulous captured treasure, the Gold of Tolosa. He was stripped of his imperium and later convicted, and his fortune was confiscated. Aristocratic incompetence now carried a political price, and the assemblies were willing to exact it.`,
    whyItMatters: `Rome accepted Marius's serial consulships and his volunteer legions of men without property because of Arausio, far more than because of any reformer's argument. Fear for the state's survival suspends constitutional habits, and the things an emergency makes normal usually stay that way. The invasion also fixed a picture in the Roman mind of the north as a bottomless reservoir of huge, terrifying peoples, and that picture shaped policy for centuries. When Caesar needed a pretext against the Helvetii and Ariovistus in 58, he could still reach for the Cimbri.`,
    control: { 'germania-magna': 'rival-germanic' },
    markers: [
      { type: 'battle', label: 'Arausio, 105 BCE', at: [4.81, 44.14] },
    ],
    connects: ['gallic-sack-390bce', 'narbonensis-121bce'],
    sources: [
      { author: 'Livy', work: 'Periochae 67', note: 'The summary preserves the casualty figure. Ancient battle numbers on this scale are usually inflated.' },
      { author: 'Plutarch', work: 'Life of Marius', note: 'He wrote two centuries later, and by then his picture of the invaders was already half legend.' },
    ],
  },
  {
    id: 'marius-reform-107bce',
    year: -107,
    era: 'late-republic',
    weight: 3,
    reliability: 'well-attested',
    title: 'Marius Recruits the Head Count',
    headline: 'Short of troops for Africa, with the usual pool of conscripts used up, Marius enrolls volunteers who own nothing, and the legions begin their long drift from the state’s army to somebody’s army.',
    tags: ['military', 'constitutional', 'social'],
    body: `In 107 BCE the new consul Gaius Marius, raising troops for the war against Jugurtha, set aside the property qualification that had always defined the Roman levy and took volunteers from the capite censi, the "head count", citizens with nothing to their name but themselves. It looked like an administrative change. I'd call it the most consequential single decision of the late Republic, because it began turning Rome's citizen militia into a professional army whose loyalty followed whoever paid it.

There was a logic to the property qualification. The Republic's army was a militia of stakeholders: men fought because they owned a piece of what was being defended, equipped themselves, and went home to their farms when the campaign ended. But the rule assumed a countryside of smallholders, and that countryside had been wearing away for a century, eaten by the spread of slave-worked estates, by ruinously long service in Spain and by migration to the city. The censors had already lowered the property threshold several times during the second century, so in a sense Marius just stopped pretending the rule still described anything. Modern scholars debate how deep the population crisis really ran, since the census figures may record a failure to register more than a failure to exist. Either way, the recruiting officer's problem in 107 was real.

What Marius created was a career. His volunteers served for years on end, with sixteen or more becoming normal, as long-service professionals equipped by the state. The reforms that went with it, completed over the following decade, made the profession recognizable. The cohort replaced the maniple as the tactical unit, the silver eagle became each legion's single sacred standard, and the soldier's pack was redesigned so an army could move without a mule train, which is why the men called themselves Marius's mules. For a man from the head count the bargain was real: pay, however thin, a share of plunder, a trade, and a place in a unit that became his family. Set against a rented room in the insulae and day labor at the docks, sixteen years under the eagle could look like a rise in the world.

The Senate never created any regular pension for discharged veterans, and that omission proved fatal. Land for old soldiers had to be fought through as partisan measures, one bitter bill at a time, and Marius needed the demagogue Saturninus to force his veterans' settlements through in 100, at the cost of riots. So every general who wanted his men provided for had to extort the provision himself, from a hostile Senate, by political muscle. A soldier's future depended on his commander's success far more than on Rome, and the soldiers understood this perfectly.`,
    whyItMatters: `We usually tell this as Marius's doing, but the Senate's inaction is the half of the story that killed the Republic. Opening the legions to the poor changed who served. It was the refusal to pay for their discharge that decided whose side they would be on. For the next seventy years the army was a string of private followings wearing the state's insignia, and every showdown, Sulla's march and Caesar's Rubicon among them, was at bottom a pension negotiation conducted with legions. No law of the old constitution was repealed. The incentives beneath it turned upside down, which is why no one could point to the moment the Republic broke. On paper, nothing had changed.`,
    misconception: {
      claim: "The Roman legions were always a professional standing army of career soldiers.",
      correction: "That's how we tend to picture them, but for nearly four centuries the legions were a conscript militia of property-owning citizens who supplied their own gear and went home after the campaign. The career volunteer army only begins here, in 107 BCE, and it took more than a century, until Augustus, to build the state pension system that made such an army safe to have.",
    },
    control: {},
    spatialFocus: ['latium', 'numidia'],
    connects: ['latifundia-crisis-180bce', 'gracchus-tiberius-133bce', 'cimbri-teutones-113bce', 'jugurthine-112bce'],
    sources: [
      { author: 'Sallust', work: 'The Jugurthine War', note: 'Nearly contemporary, and hostile to the senatorial nobility. He presents the enrollment as ambition at work and gives necessity little room.' },
      { author: 'Plutarch', work: 'Life of Marius' },
      { author: 'P. A. Brunt', work: 'Italian Manpower 225 BC–AD 14', note: 'He argues that the census evidence undermines the simple story of a destroyed peasantry, and that the reform made a long drift official more than it broke a dam.' },
    ],
  },
  {
    id: 'marius-consulships-104bce',
    year: -104,
    yearEnd: -100,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Five Consulships in a Row',
    headline: 'With the Cimbri loose in the west, Rome re-elects Marius year after year, and saves itself by getting used to an indispensable man.',
    tags: ['military', 'constitutional'],
    body: `From 104 to 100 BCE Gaius Marius held the consulship five years running, six times in all counting 107. That flatly broke the rules on repeating the office, and at first he was elected in absentia, which was supposed to be impossible too. Nobody pretended this was regular; the only defense was that Marius alone could stop the Cimbri, and Rome accepted it. He used the years to finish remaking the army: cohort tactics, the eagle standards, standardized state-issued equipment, the marching pack. Then he delivered. In 102 the Teutones were wiped out at Aquae Sextiae in southern Gaul, the ground reportedly so enriched by the dead that the local vineyards became famous. In 101, at Vercellae in northern Italy, Marius and his noble colleague Catulus destroyed the Cimbri. That ended the northern terror, but the fight between the two commanders over the credit was just beginning.

Numidia, meanwhile, was settled in the usual Roman way, with no annexation and a compliant client on the throne, and King Bocchus of Mauretania was rewarded for betraying Jugurtha with a slice of the kingdom.

Victory left Marius with the problem his own reform had created: thousands of landless veterans who were owed farms. The Senate wouldn't act, so Marius allied with the tribune Saturninus, a genuine street-fighting demagogue, whose land bills passed through intimidation and riot. In 100 the alliance went sour. Saturninus's men clubbed a rival candidate to death in open assembly, the Senate passed the emergency decree, and Marius, the people's hero, found himself obliged to suppress his own allies. Saturninus and his followers surrendered into Marius's custody and were lynched anyway, under a hail of tiles torn from the roof of the Senate house. Marius's political credit died with them, and he spent the next decade in eclipse.`,
    whyItMatters: `The five consulships showed that the Republic would trade any rule for security. The ban on repeating the office, election in absence, the equality of colleagues: all were waived out of fear, and all for one man rather than for an institution. The sordid end of 100 BCE finished the lesson that began in 133. Land for veterans couldn't pass without violence, the Senate would honor no promise it could evade, and the emergency decree could devour even the men who had ridden the mob. Sulla served under Marius through these years and missed none of it.`,
    control: { numidia: 'client' },
    markers: [
      { type: 'battle', label: 'Aquae Sextiae, 102 BCE', at: [5.44, 43.53] },
    ],
    connects: ['marius-reform-107bce', 'cimbri-teutones-113bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Marius', note: 'He is hostile to Marius’s later ambition, and the arc from savior to spent force is Plutarch’s own tragic design.' },
      { author: 'Mary Beard', work: 'SPQR' },
    ],
  },
  {
    id: 'social-war-91bce',
    year: -91,
    yearEnd: -88,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Social War',
    headline: 'Refused citizenship for a generation, Rome’s Italian allies secede and build a rival state called Italia, and they win the franchise by losing the war.',
    tags: ['military', 'constitutional', 'social'],
    body: `In 91 BCE the tribune Livius Drusus proposed giving citizenship to Rome's Italian allies, the socii who had supplied half or more of every Roman army for two centuries, and he was assassinated for it. The allies had watched citizenship proposals raised and strangled since the Gracchi, and now they stopped asking. Across the central and southern peninsula, among the Marsi, the Samnites, the people of Picenum and the other hill peoples who had fought Rome's wars, a confederacy declared itself. It was called Italia, with a capital at Corfinium renamed Italica, a senate of its own, and coins showing the Italian bull goring the Roman wolf. The war that followed was among the deadliest Rome ever fought, against armies trained, equipped and led exactly like Rome's own, because they had been Rome's own.

The allies' grievance was precise. They paid conquest's price in blood without its protections: no vote, no appeal against a Roman magistrate's rods, and confiscation of their land whenever Roman politics demanded it. Rome won the war by giving way on the issue that had started it. The lex Julia of 90 offered citizenship to allies who had stayed loyal, and the lex Plautia Papiria of 89 extended it to those who laid down their arms. The coalition split, the Samnites fought on alone and bitterly, and by 88 nearly every free Italian south of the Po was a citizen, which made the peninsula Roman in the fullest sense.

The sequel came at once. The new citizens were to be registered in a rigged handful of voting tribes, watering their votes down to nothing. The fight over enrolling them fairly became the issue on which the tribune Sulpicius and the consul Sulla collided in 88, with consequences no one imagined.`,
    whyItMatters: `Rome's citizenship is often praised as uniquely open, and it was, but the decisive extension was forced out of Rome at swordpoint, conceded as strategy to split a coalition that was winning. The war unified Italy politically. Within a generation "Roman" stopped meaning a city and started meaning a nation, and the armies of the coming civil wars were recruited from these new citizens, many with fresh memories of fighting Rome. The detail left unresolved, how fully to count the new voters, lit the fuse for Sulla's march on Rome.`,
    misconception: {
      claim: "Rome generously shared its citizenship as it expanded, and that openness built the empire.",
      correction: "There's truth in it at the edges, since freed slaves became citizens and elites were co-opted. But the one mass enfranchisement of the Republic came only after the allies revolted and Rome was losing. The Senate had blocked every peaceful citizenship proposal for forty years, so the franchise was a weapon of war before it was a gift.",
    },
    control: {},
    spatialFocus: ['samnium', 'picenum', 'campania'],
    connects: ['alliance-system-300bce', 'gracchus-gaius-123bce', 'latifundia-crisis-180bce'],
    sources: [
      { author: 'Appian', work: 'Civil Wars I', note: 'Our only continuous narrative, written two and a half centuries later and heavily compressed.' },
      { author: 'Henrik Mouritsen', work: 'Italian Unification', note: 'He argues that the allies fought for independence from Rome rather than admission to it, and that the story of their demand for citizenship may be a Roman reading after the fact.' },
    ],
  },
  {
    id: 'sulla-march-88bce',
    year: -88,
    era: 'late-republic',
    weight: 3,
    reliability: 'well-attested',
    title: 'Sulla Marches on Rome',
    headline: 'Stripped of his command by a vote in the assembly, Sulla asks his legions to march on their own city, and though his officers refuse almost to a man, the soldiers go.',
    tags: ['military', 'constitutional'],
    body: `In 88 BCE the consul Sulla held the command every Roman general wanted, the war against Mithridates, king of Pontus, who had just overrun Roman Asia. It was the richest war in a generation. The tribune Sulpicius Rufus, needing muscle for his bill to enroll the new Italian citizens fairly, struck a bargain with the aging Marius: Marius's street support in exchange for a law transferring the Mithridatic command to him. The law passed. Sulla left Rome for his army, six legions besieging Nola in the last embers of the Social War, and put the situation to the troops. His officers were career aristocrats, and all but one quaestor refused to march on Rome. The soldiers stoned the military tribunes Marius had sent to take over the legions, and marched.

The soldiers' arithmetic was simple. The Asian war meant plunder that would set a man up for life, and under Marius it would go to Marius's veterans. These were Marian-model volunteers with no farms behind them, so their futures rested on Sulla, and they chose their futures. The officers, whose careers ran through the Senate and its norms, held back. Two kinds of loyalty were pulling inside one army, and the newer one won.

No army had ever entered Rome under arms. The city had no garrison and no walls that mattered, so resistance was improvised, with Marius promising freedom to slaves who would fight and finding almost no takers. Sulla took the city in a day and had Sulpicius's laws annulled as passed by violence. Then he pushed through something without precedent. Twelve men, Marius and Sulpicius at their head, were declared hostes, public enemies, which made them Roman citizens formally stripped of legal existence and killable on sight. Every faction would reuse the device for the next sixty years. Sulpicius was hunted down and killed, betrayed by a slave whom Sulla freed for the service and then had thrown from the Tarpeian Rock for the treachery. Marius escaped south on a fugitive's odyssey the Romans never tired of retelling. He hid in the marshes at Minturnae, and when a slave was sent into his cell to kill him, Marius faced him down and the man fled, crying that he could not kill Gaius Marius.

Then, having seized Rome, Sulla did something very strange. He held elections, which promptly returned his enemies, extracted oaths he must have known were worthless, and sailed east to fight Mithridates anyway. Anyone could now follow the precedent he left behind.`,
    whyItMatters: `The march put what 107 BCE had done to a real test, and the result left no doubt. When the constitution and the army's interest pointed in opposite directions, the army followed its interest. In the end, everything constitutional in Rome rested on "no one would ever", and now someone had, at no cost to himself, because the state had no force that could stop a Roman army except another Roman army. Within months Cinna reopened the road, and within a decade Sulla had taken it twice. Caesar's Rubicon in 49 re-enacted something already done, and every actor in between, the Senate included, planned around the new fact that political defeats could be reversed by whoever kept legions.`,
    control: {},
    spatialFocus: ['campania', 'latium'],
    connects: ['marius-reform-107bce', 'social-war-91bce', 'marius-consulships-104bce'],
    sources: [
      { author: 'Appian', work: 'Civil Wars I', note: 'The fullest account, written two and a half centuries later.' },
      { author: 'Plutarch', work: 'Life of Sulla', note: 'He draws heavily on Sulla’s own memoirs, so much of what we “know” about 88 is Sulla explaining himself.' },
      { author: 'Mary Beard', work: 'SPQR' },
    ],
  },
  {
    id: 'mithridates-88bce',
    year: -88,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Asiatic Vespers',
    headline: 'On a single prearranged day, Mithridates of Pontus has tens of thousands of Roman and Italian residents of Asia massacred, and the Greek cities help willingly.',
    tags: ['military', 'economic'],
    body: `In 88 BCE Mithridates VI Eupator, the Hellenistic king of Pontus on the Black Sea coast of Asia Minor, swept Roman power out of the east in a single season. Rome had invited the war. A senatorial commission had pushed the king of Bithynia into raiding Pontic territory, confident Mithridates would swallow it, and the Romans discovered too late that Pontus had spent years building an army and a fleet while Rome bled itself in the Social War. Bithynia fell, then the province of Asia, where cities opened their gates to the king as a liberator. Then Mithridates sent sealed letters to the cities, ordering them to kill every Roman and Italian among them on an appointed day, men, women, children and freedmen alike. Tradition puts the dead at eighty thousand; one source says one hundred fifty thousand. We can't check those figures, but nobody doubts the scale, the coordination or the participation. Ordinary Greeks dragged neighbors out of temple sanctuaries to kill them. Slaves who killed their Italian masters were freed, and debtors who killed their creditors had half their debt forgiven.

The massacre was deliberate policy, because sharing the guilt for an atrocity bound the cities to the king for good. But the enthusiasm people brought to it was a verdict on Rome. Two generations of tax-farming by the publicani, debt at compound interest, and governors who partnered with the extractors had made Roman rule in Asia hated, to a degree Rome had never bothered to notice.

Mithridates' armies crossed to Greece, where Athens declared for him. Rome's answer was Sulla's five legions, and at that moment they were marching on Rome itself.`,
    whyItMatters: `The Vespers made the eastern command the most valuable prize in Roman politics, with wealth, glory and vengeance in one package, and in that same year Sulla and Marius were willing to break the state to hold it. The massacre is also the clearest measure of what Roman provincial government had become. The first great revolt against the empire was aimed at Roman businessmen more than Roman armies, and it found a hundred thousand willing hands. Rome eventually punished Asia savagely, and changed almost nothing about the way it was taxed.`,
    control: { 'bithynia-pontus': 'rival-hellenistic', asia: 'contested' },
    connects: ['pergamon-133bce', 'publicani-140bce', 'delos-166bce'],
    sources: [
      { author: 'Appian', work: 'Mithridatic Wars', note: 'The death tolls, 80,000 in one tradition and 150,000 in another, are ancient guesses. No census of the victims ever existed.' },
      { author: 'Adrienne Mayor', work: 'The Poison King', note: 'A sympathetic modern portrait of Mithridates, and useful for exactly that reason, since she reads the massacre from the provincial side.' },
    ],
  },
  {
    id: 'household-slavery-80bce',
    year: -85,
    dateNote: 'c.',
    era: 'late-republic',
    weight: 1,
    reliability: 'reconstructed',
    title: 'The Slaves in the House',
    headline: 'Urban slavery runs on proximity, skill and a real prospect of freedom, which makes the system more durable without making it any gentler.',
    tags: ['slavery', 'daily-life'],
    body: `Alongside the chain gangs of the estates, Rome ran a second slave system with a different logic. The urban household of any substantial family was staffed by slaves: cooks, secretaries, tutors, midwives, doctors, business agents, child-minders. They lived close to their owners and could be trained, trusted, even loved; Cicero's letters to his slave secretary Tiro are genuinely affectionate. Yet they lived under the same absolute power as any field hand. Sale, beating, sexual use and torture were all legal, and a slave's testimony in court was admissible only under torture.

What set the urban system apart was the way out. Roman owners freed slaves at a rate that startled Greek observers, and, uniquely in the ancient world, a slave formally freed by a citizen became a citizen. Many slaves could hold a peculium, an informal fund with which they might eventually buy their freedom. The freedman stayed bound to his former master as a client, carrying his name and owing him services. So manumission turned property into loyal dependents, and it gave every enslaved secretary and shopkeeper a reason to cooperate for years.

We should remember that almost everything we know comes from the owners, from their letters, laws and epitaphs. The enslaved left no account of their own.`,
    whyItMatters: `Manumission is a large part of why Rome, a society more dependent on slavery than almost any in history, never produced an argument for abolishing it. The system co-opted its ablest victims, and successful freedmen became slaveholders themselves. It also transformed the citizen body. Within a few generations a substantial share of Rome's citizens were descended from slaves, a fact about Roman identity worth carrying through the rest of this story.`,
    misconception: {
      claim: "Roman slavery was like Atlantic slavery, organized around race.",
      correction: "Roman slavery had no racial theory: slaves came from every people Rome defeated, Greeks and fellow Italians included, and a freed slave became a Roman citizen whose descendants bore no legal mark. That didn't make it any milder, because its logic was total ownership, justified by conquest and misfortune rather than by ancestry.",
    },
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium', 'campania'],
    connects: ['slavery-captives-195bce', 'latifundia-crisis-180bce', 'carthage-corinth-146bce'],
    sources: [
      { author: 'Cicero', work: 'Letters', note: 'His warmth toward Tiro sits right beside an ownership he never questioned. Our sources for slavery are the masters’ own words.' },
      { author: 'Keith Bradley', work: 'Slavery and Society at Rome', note: 'He reconstructs the slave’s-eye view from evidence written almost entirely by owners, and he is candid about the limits of doing so.' },
    ],
  },
  {
    id: 'marius-cinna-87bce',
    year: -87,
    yearEnd: -86,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Marius and Cinna Take Rome Back',
    headline: 'A year after Sulla’s march, the men he outlawed re-enter Rome behind an army of their own and hunt his friends through the streets.',
    tags: ['military', 'constitutional'],
    body: `Sulla had barely sailed east in 87 BCE when his settlement collapsed. The consul Cinna, driven from the city for reviving the new citizens' cause, did what Sulla had taught everyone to do: he raised an army, recruiting heavily among the newly enfranchised Italians. Old Marius came back from his African exile with a scratch force and a grievance, and together they blockaded Rome, starved it and took it. Then they did something new and purged the city. Sulla's friends and Marius's old enemies were hunted down, and for the first time the severed heads of senators and consuls were displayed on the speaker's platform in the Forum, where Romans were used to seeing their leaders' faces alive. Plutarch describes Marius's bodyguard of freed slaves killing anyone whose greeting Marius failed to return.

Marius entered his seventh consulship in January 86, fulfilling an old prophecy he had carried for decades, and died in bed within three weeks, at seventy. Cinna ruled for the next three years through repeated consulships without real elections, a period contemporaries called the Cinnae dominatio. Rome outlawed Sulla, confiscated his property and stripped him of his command. Sulla, with five legions and the Mithridatic war in hand, ignored the decrees entirely and kept fighting on his own authority. In practice, a Roman army abroad now answered to no one but its general.`,
    whyItMatters: `Within eighteen months Sulla's march had stopped being an outrage and become a standard move, open to both sides. The heads on the rostra mattered as much as the armies. Once political defeat meant death rather than retirement, no armed man could ever again safely disarm on the strength of a legal promise, and that logic runs straight through Sulla's return, the proscriptions and Caesar's refusal to surrender his province in 49.`,
    control: {},
    connects: ['sulla-march-88bce', 'social-war-91bce', 'marius-consulships-104bce'],
    sources: [
      { author: 'Appian', work: 'Civil Wars I' },
      { author: 'Plutarch', work: 'Life of Marius', note: 'The lurid detail of the terror is Plutarch’s tragic climax for Marius. The killing was real, but selective rather than general.' },
    ],
  },
  {
    id: 'sulla-athens-86bce',
    year: -86,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Athens Falls to Sulla',
    headline:
      "Athens sides with Mithridates, and Sulla starves it, storms it by night, spares what is left for the sake of its dead, and carries Aristotle's books off to Rome.",
    tags: ['military', 'culture'],
    body: `When Mithridates' armies crossed into Greece in 88 BCE, Athens went over to him, led by Aristion, a philosopher who made himself tyrant of the city with the king's soldiers behind him. Sulla landed in Greece the next year with five legions and besieged Athens and its harbor, the Piraeus, through the winter of 87 to 86. He needed timber for his siege engines, and cut down the groves of the Academy and the Lyceum, where Plato and Aristotle had taught. He needed money, and took the treasures of Delphi, Olympia and Epidaurus. When the man he sent to Delphi wrote back that he had heard the god's lyre playing in the shrine, Plutarch says, Sulla replied that music was a sign of joy, not anger, and told him to take the treasure with confidence.

Inside the walls people boiled leather and ate the weeds that grew on the Acropolis, while Aristion, Plutarch says, feasted and jeered at Sulla from the walls. On the night of 1 March 86 the Romans broke in where the wall was low, between the Piraeus Gate and the Sacred Gate, and the killing in the streets went on until Athenian exiles and Roman senators in Sulla's camp begged him to stop it. He did, saying that he forgave the few for the sake of the many, the living for the sake of the dead. Aristion held out on the Acropolis until thirst made him surrender, and the Piraeus fell soon after.

Sulla then beat Mithridates' army at Chaeronea, on the plain where Philip II had beaten Athens and Thebes 252 years before. On his way home in 84 he was initiated into the Mysteries at Eleusis, and he took the library of a collector called Apellicon, which held most of the treatises Aristotle wrote for his own school. Strabo tells how the books had lain for generations in a damp cellar in Asia Minor, hidden from the kings of Pergamon, who were hunting books for their library. At Rome Greek scholars sorted them, and Andronicus of Rhodes edited them. The story of the cellar may be too good to be true, but the edition was real, and nearly every word of Aristotle we read goes back to it.`,
    whyItMatters: `The sack of Athens shows both sides of Rome's dealings with Greece in a single season. Sulla cut down Plato's trees, emptied Apollo's treasury and turned his soldiers loose on the city every educated Roman revered, then spared it for the sake of its famous dead and took its books home. That was the pattern for centuries, as Greek art, libraries and teachers went to Rome as spoils of war and became the furniture of a Roman education. Athens never counted as a power again, and it went on as the place where Romans finished their schooling: Cicero studied there seven years later. Sulla also took columns from the unfinished temple of Olympian Zeus for Jupiter's temple on the Capitol, and the Athenian temple had to wait two more centuries for Hadrian to finish it.`,
    control: {},
    spatialFocus: ['achaea'],
    markers: [
      { type: 'siege', label: 'Athens', at: [23.73, 37.97] },
      { type: 'battle', label: 'Chaeronea', at: [22.85, 38.5] },
    ],
    sources: [
      {
        author: 'Plutarch',
        work: 'Life of Sulla 12–14, 26',
        note: "He drew on Sulla's own memoirs, so the jokes and the act of mercy reach us the way Sulla wanted them told.",
      },
      { author: 'Appian', work: 'Mithridatic Wars 28–41' },
      {
        author: 'Strabo',
        work: 'Geography 13.1.54',
        note: "The tale of Aristotle's books in the cellar at Scepsis. Modern scholars think it exaggerates how lost they ever were.",
      },
      {
        author: 'Pliny the Elder',
        work: 'Natural History 36.45',
        note: "Sulla's columns from the temple of Olympian Zeus.",
      },
    ],
    connects: ['mithridates-88bce', 'sulla-march-88bce', 'socrates-399bce', 'chaeronea-338bce'],
  },
  {
    id: 'sulla-returns-83bce',
    year: -83,
    yearEnd: -82,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Sulla Comes Back',
    headline: 'Having beaten Mithridates and let him off lightly on purpose, Sulla lands in Italy with a veteran army, wins the first full Roman civil war, and posts lists of citizens anyone may kill for a reward.',
    tags: ['military'],
    body: `Sulla ended the Mithridatic war in 85 BCE on terms that scandalized Rome. The king who had massacred eighty thousand Italians paid an indemnity and surrendered his conquests and part of his fleet, but he kept his throne. Sulla was honest about why: he wanted to go home and settle accounts. Asia was made to pay instead, twenty thousand talents in back taxes and indemnities, with troops billeted on households, and the squeeze drove the province's cities into debt to Roman financiers for a generation. The province returned to Roman control, and its punishment for the massacre was to be taxed harder by the same system that had provoked it.

In 83 Sulla landed at Brundisium with five veteran legions and marched on Rome for the second time in five years. What followed showed how thoroughly the rules had dissolved. Young men brought him private armies. One was Marcus Crassus, whose father had died in the Marian terror. Another was Pompey, twenty-three years old and holding no office whatever, who raised three legions from his father's clients in Picenum and was saluted imperator by a man with no more legal authority than himself. One government army went over to Sulla whole when its general's soldiers simply walked across to his camp. The war ended at the Colline Gate, at the very wall of Rome, in November 82, in a night battle against the last Marian army and its Samnite allies, who were fighting, as their commander put it, to tear out the wolf's throat at last. Sulla won it, barely.

Then Sulla invented proscription. Lists posted in the Forum named citizens whom anyone could kill, for a reward from the state; their property was confiscated and auctioned, and their sons and grandsons were barred from office. The lists grew by the day, enemies first and then simply the rich, added for their estates. Crassus laid the foundation of the largest private fortune in Rome buying proscribed property at auction prices. Several thousand died, though the sources' figures wobble. While prisoners from the Colline Gate were being executed within earshot of the temple where Sulla was addressing the Senate, he advised the senators to attend to his words, since the noise was only some criminals being dealt with.`,
    whyItMatters: `The proscriptions turned political murder into an administrative procedure, with paperwork, price lists and a share of the profits, and so gave thousands of ordinary Romans a financial stake in the new order lasting. Every buyer of a dead man's farm was now a Sullan partisan. The war was just as corrosive in what it revealed about legitimacy. Armies defected to the likely winner, young men with client networks outranked magistrates with laws, and the state's authority proved to be whatever the strongest army said it was. The Republic was restored in name the following year, and every ambitious man in Italy had watched how.`,
    control: { asia: 'provincial' },
    markers: [
      { type: 'battle', label: 'Colline Gate, 82 BCE', at: [12.5, 41.92] },
    ],
    connects: ['sulla-march-88bce', 'marius-cinna-87bce', 'mithridates-88bce', 'sulla-athens-86bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Sulla', note: 'He leans heavily on Sulla’s own memoirs, so the drama at the Colline Gate and the famous one-liners reach us through Sulla’s portrait of himself.' },
      { author: 'Appian', work: 'Civil Wars I', note: 'He gives the fullest account of the proscriptions. His casualty figures differ from other sources, and none of them can be checked.' },
    ],
  },
  {
    id: 'sulla-dictator-82bce',
    year: -82,
    yearEnd: -79,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Dictator Without a Time Limit',
    headline: 'Sulla revives an emergency office unused for 120 years, removes its six-month limit, and rewrites the constitution to stop anyone like himself from rising again.',
    tags: ['constitutional', 'legal'],
    body: `In late 82 BCE a cowed assembly passed the lex Valeria, naming Sulla dictator "for writing laws and settling the state" with no term of office. The dictatorship itself was ancient and legal, a six-month emergency magistracy Rome had used for centuries and shelved after the war with Hannibal. What was new was the missing time limit, and the fact that the office was created for him by a law passed under the eyes of his army. Every form was observed, and on purpose. Sulla wanted his settlement to rest on law rather than on occupation.

The settlement aimed to make the last fifty years impossible to repeat. The tribunate, the office of the Gracchi, of Saturninus and of Sulpicius, was gutted. It lost its power to initiate laws, its veto was trimmed, and its holders were barred from all higher office, which made it a career dead end no ambitious man would touch. The Senate, thinned by war and terror, was doubled to six hundred with Sulla's men, and the juries went back to senators. The ladder of offices was fixed in law, with minimum ages, mandatory intervals and no repeated consulships within ten years. Governors were forbidden to lead armies out of their provinces or start wars on their own authority, which is precisely the crime Caesar would one day commit at the Rubicon.

Outside the law courts, Sulla secured the settlement by filling Italy and the city with his own people. Something like a hundred thousand of his veterans were planted in colonies across Italy, on land confiscated from communities that had opposed him, Etruria and Samnium above all, which were punished almost to ruin. Ten thousand freed slaves of the proscribed, all bearing his name, became a personal voting bloc in the city. What really guaranteed the constitution was this armed and propertied class of beneficiaries, salted through the peninsula.`,
    whyItMatters: `Sulla's reforms diagnosed the Republic's sickness as wicked tribunes and disobedient governors, and both were symptoms. The thing actually dissolving the Republic was the client army that had carried him to power twice, and he left it intact and even expanded it, because it was his instrument. His veteran colonies made the personal army a permanent feature of Italian life. The constitution he built to be permanent was dismantled within a decade by his own lieutenants, Pompey and Crassus. What endured was the demonstration that the whole sequence of march, terror and legalization could be run from start to finish, with the state's institutions ratifying each step.`,
    misconception: {
      claim: "Sulla seized the title of dictator, an illegal tyranny Rome had banned.",
      correction: "Rome had banned kings, but the dictatorship was a legal emergency office with a six-month limit, used routinely for centuries and last held in 202 BCE. Sulla's was created by a duly passed law with the time limit removed, and that legality is the real lesson, because it showed the constitution could be made to license its own suspension.",
    },
    control: {},
    connects: ['sulla-returns-83bce', 'sulla-march-88bce', 'marius-reform-107bce'],
    sources: [
      { author: 'Appian', work: 'Civil Wars I' },
      { author: 'Plutarch', work: 'Life of Sulla' },
      { author: 'Arthur Keaveney', work: 'Sulla: The Last Republican', note: 'He reads Sulla as a sincere, if brutal, restorer of senatorial government. It’s a useful corrective to the portrait of a pure cynic, though not everyone is convinced.' },
    ],
  },
  {
    id: 'sulla-resigns-79bce',
    year: -79,
    era: 'late-republic',
    weight: 3,
    reliability: 'well-attested',
    title: 'Sulla Resigns and Dies in Bed',
    headline: 'The man who marched on Rome twice lays down supreme power, walks the Forum as a private citizen and dies of natural causes, which shows the whole enterprise can be survived.',
    tags: ['constitutional'],
    body: `Having rebuilt the state to his own design, Sulla did the one thing nobody expected and gave power back. He resigned the dictatorship (the exact year is argued, somewhere from 81 to 79, with his second consulship in 80 bridging the change), dismissed his lictors and walked in the Forum as a private citizen. By the convention of the old office, he offered to answer for his acts to anyone who asked. No one asked. He retired to a villa in Campania to hunt, drink with actors and finish his memoirs, the last lines written, the tradition insists, days before the end. He died there in 78, probably of liver failure, in his bed. The state gave him the grandest funeral in its history. His veterans carried the body, there were two thousand golden crowns, and the matrons gave so much incense that the procession smelled of it for miles. His monument on the Campus Martius carried an epitaph he composed himself, saying that no friend had ever outdone him in kindness and no enemy in harm.

Appian preserves the perfect coda. A boy followed the retired dictator through the streets hurling abuse, unpunished, and the man who had posted death lists shrugged that this loudmouth would keep any future holder of such power from ever laying it down. The story is almost too good, written by a man who knew what Caesar did next, so enjoy it with some suspicion. Still, it distills what Rome concluded.

The most hated man in the Roman world could simply walk away because the terror had been so thorough. His enemies were dead, exiled or ruined. His veterans held their farms by his settlement and would fight for it, his freedmen filled the city, and his laws bound the courts. By then the dictatorship had become redundant, so resigning took confidence more than restraint. The retirement was safe precisely because nothing about the five years before it had been.

The men who mattered drew their conclusions in different directions. Pompey built a career on the Sullan template minus the terror, with extraordinary commands, extorted ratifications and sheer indispensability. Caesar was a young survivor of the proscription era whom Sulla had spared over the objections of his own advisers, remarking, the story goes, that there were many Mariuses in that boy. Decades later Caesar concluded that the resignation only showed Sulla had never understood power, and one or the other of them was right.`,
    whyItMatters: `Sulla's quiet death was among the most consequential natural deaths in Roman history, because it certified the precedent his life had set. The recorded penalty for seizing the Roman state by force was now to die rich, old and honored. Constitutions deter usurpation by making it fatal, and after 78 BCE the worst documented outcome was a comfortable retirement. Every gambler who came after, Catiline, Caesar and the dynasts after him, ran his odds against that example. The bitter joke of the Sullan settlement is that its author legislated obsessively against future Sullas while being himself the proof that it could be done.`,
    control: {},
    connects: ['sulla-dictator-82bce', 'sulla-march-88bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Sulla', note: 'The deathbed and funeral scenes draw on Sulla’s memoirs and on Sullan tradition, so the serenity may have been arranged for posterity.' },
      { author: 'Appian', work: 'Civil Wars I', note: 'He tells the story of the boy in the street knowing what Caesar did later, and prophecy after the fact is cheap.' },
      { author: 'Suetonius', work: 'Life of the Deified Julius', note: 'Our source for Caesar’s verdict that Sulla was a political illiterate for resigning, reported two centuries later.' },
    ],
  },
  {
    id: 'sertorius-80bce',
    year: -80,
    yearEnd: -72,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Sertorius: The Other Rome',
    headline: 'A Marian survivor builds a rival Roman state in Spain, complete with its own senate, and outfights every army sent against him for eight years.',
    tags: ['military', 'constitutional'],
    body: `Quintus Sertorius, a one-eyed Sabine soldier of real brilliance and a survivor of the Marian cause, escaped Sulla's victory to Spain. In 80 BCE, at the invitation of the Lusitanians, he returned to build something Rome had never seen, a rival Roman government in the provinces. He organized a counter-senate of three hundred Roman exiles, appointed magistrates with Roman titles, and founded a school at Osca where the sons of Iberian chiefs learned Latin and the toga. It was partly integration and partly a supply of well-treated hostages, and Sertorius saw no contradiction. To his Iberian followers he was something close to a holy leader. He kept a tame white fawn, a gift he presented as his line to the goddess Diana, and used its "prophecies" with cheerful cynicism to steady morale.

As a soldier he was the finest guerrilla commander Rome ever produced, and he fought Rome's own methods to a standstill. Metellus Pius, one of Sulla's best marshals, could not corner him. In 77 the Senate reinforced Spain with Pompey, a private citizen in his twenties who had held no elected office, given proconsular command because he had troops and prestige and could not safely be refused. Sertorius handled them both roughly for years. At one point he negotiated an alliance with Mithridates, taking the king's money and ships while refusing, so Plutarch insists, to cede Roman Asia to him. Even his treason had constitutional scruples, then, or else his biographer wanted it that way.

In the end it was his own side that killed him. In 73 his lieutenant Perperna, a jealous aristocrat, murdered him at a banquet. Most of the army melted away rather than follow the assassin, and Pompey destroyed Perperna within weeks. Then, in the shrewdest stroke of the war, Pompey burned Sertorius's captured correspondence unread, destroying the evidence of how many prominent men in Rome had been writing to the rebel.`,
    whyItMatters: `Sertorius showed, more than three centuries early, a way the empire would fail again and again. Put a capable Roman commander together with a provincial base and a personal army, and you get a working rival Rome, the same formula as the breakaway Gallic and Palmyrene empires of the third century. The way Rome beat him pointed ahead too. To defeat a warlord who claimed legality, the Senate handed an extraordinary command to a young man with no legal standing at all. Suppressing Sertorius meant normalizing Pompey, and the cursus honorum, the regular ladder of offices, never recovered its monopoly on military power.`,
    control: {
      lusitania: 'breakaway',
      'hispania-tarraconensis': 'breakaway',
      'hispania-interior': 'breakaway',
    },
    connects: ['marius-cinna-87bce', 'sulla-returns-83bce', 'sulla-dictator-82bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Sertorius', note: 'Our only full narrative, and openly romantic, with Sertorius cast as the last honest Roman. The fawn, the scruples and the pathos belong to Plutarch’s portrait.' },
      { author: 'Sallust', work: 'Histories (fragments)', note: 'A contemporary account, but only scraps of it survive.' },
    ],
  },
  {
    id: 'archimedes-tomb-75bce',
    year: -75,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Cicero Finds the Tomb of Archimedes',
    headline:
      'A young Roman official in Sicily goes looking for the grave the Syracusans have forgotten, and finds it under the brambles by a sphere and a cylinder carved on a column.',
    tags: ['culture'],
    body: `In 75 BCE Cicero, thirty-one and serving as quaestor in western Sicily, went looking for a grave. Archimedes, the mathematician who had held the Roman army off from Syracuse for two years, was killed when the city fell in 212, and the Syracusans had let his tomb disappear; they told Cicero it no longer existed. Cicero knew some verses said to be carved on it, which mentioned a sphere and a cylinder, the shapes of the proof Archimedes was proudest of, that a sphere holds two thirds of the volume of the cylinder that just encloses it. Outside the Agrigentine Gate, in a thicket of brambles, he spotted a small column with the two shapes on it. He had men clear it with sickles, and found the inscription, with the second half of every line worn away.

Cicero was very pleased with himself. One of the noblest cities of Greece, he wrote, would never have known the tomb of its cleverest citizen if a man from Arpinum had not shown it to them. Archimedes had already given Rome something else. When Marcellus took Syracuse, Cicero says elsewhere, the only thing he kept for his own house out of all the plunder was a sphere Archimedes had made, which showed the sun, the moon and the planets moving in their courses.`,
    whyItMatters: `The scene is small, and Cicero tells it to show himself off, but it catches something true about Rome and Greece in his day. Romans had killed Archimedes, carried off his sphere and sacked his city, and a hundred and thirty-seven years later it was a Roman official who cared enough to find his grave, while the Greeks of Syracuse had forgotten where it was. Roman reverence for Greek learning was real, and it was the reverence of the people who now owned it. The tomb has been lost again since, and has never been found.`,
    control: {},
    spatialFocus: ['sicilia'],
    markers: [{ type: 'political', label: 'Syracuse', at: [15.29, 37.06] }],
    sources: [
      {
        author: 'Cicero',
        work: 'Tusculan Disputations 5.64–66',
        note: 'His own account, written thirty years later, and he is not modest about it.',
      },
      {
        author: 'Cicero',
        work: 'On the Republic 1.21–22',
        note: "Marcellus and Archimedes' sphere, told in a dialogue Cicero set in 129 BCE.",
      },
      {
        author: 'Plutarch',
        work: 'Life of Marcellus 14–19',
        note: "Archimedes' machines, the different stories of his death, and his wish for a sphere and a cylinder on his grave.",
      },
    ],
    connects: ['capua-syracuse-215bce', 'syracuse-733bce', 'greek-absorption-160bce'],
  },
  {
    id: 'spartacus-73bce',
    year: -73,
    yearEnd: -71,
    era: 'late-republic',
    weight: 2,
    reliability: 'contested',
    title: 'Spartacus',
    headline: 'Seventy gladiators break out of a barracks in Capua and become an army of tens of thousands, and ending the revolt takes both future triumvirs and six thousand crosses.',
    tags: ['slavery', 'military'],
    body: `In 73 BCE about seventy gladiators broke out of a training barracks in Capua armed with kitchen implements. They were Thracians, Gauls and Germans, led by a Thracian named Spartacus who had reportedly once served with Roman forces. They seized a wagonload of gladiatorial weapons and camped on Vesuvius. When a Roman force blockaded the only path, they climbed down the cliffs on ladders of vine rope and destroyed it. The victory drew the enslaved of the Campanian and Lucanian estates in a flood. Within a year Spartacus commanded tens of thousands (ancient figures run to 120,000, and like all such numbers they can't be checked) and had beaten four Roman armies, including those of both consuls of 72.

We honestly don't know what the rebels wanted, because no account from their side exists. They marched north to the Alps as if to disperse homeward, then turned back into Italy, a decision the sources cannot explain and neither can we. Perhaps the men preferred plunder in Italy to poverty beyond the mountains, or perhaps crossing was never the plan. A deal with Cilician pirates to ferry a force to Sicily, where two earlier slave wars had burned, collapsed when the pirates took the payment and sailed off.

Rome's response shows how frightened it was. Command went to Marcus Crassus, the richest man in Rome, with six new legions. He revived decimation, the beating to death of every tenth man of a unit that had fled, to remind his soldiers that he was more dangerous than the enemy, and he walled the rebels into the toe of Italy with a ditch and rampart across the peninsula. Spartacus broke out, but in 71 the army was cornered in Lucania and destroyed. Spartacus died in the fighting, reportedly cutting his way toward Crassus himself, and his body was never identified. Six thousand prisoners were crucified at intervals along the Appian Way from Capua to Rome, a hundred and twenty miles of warning. Pompey, marching back from Spain, slaughtered a column of fugitives and wrote to the Senate that he had finished the war at its roots, a claim Crassus never forgave.`,
    whyItMatters: `The revolt terrified a republic of slave owners because it exposed the arithmetic underneath. Italy now held slaves in the millions, concentrated on the estates the conquest economy had built, and they had just shown they could beat consular armies. Yet what tells us most is that no reform followed and no rethinking, only crosses, so the system answered its largest revolt with a display meant to be seen. The war left a political mark too. It handed Crassus and Pompey armies, glory and a rivalry at exactly the moment they could turn all three into a joint consulship in 70.`,
    misconception: {
      claim: "Spartacus led a revolution to abolish slavery.",
      correction: "It's a stirring idea, but no ancient source gives him any aim of abolishing slavery. The rebels wanted escape, revenge and plunder, and reportedly forced Roman prisoners to fight as gladiators for their amusement. The freedom-fighter Spartacus is a modern creation of Enlightenment pamphlets, then Marx, then Hollywood; antiquity had slave revolts but never produced an argument against slavery itself.",
    },
    control: {},
    spatialFocus: ['campania', 'lucania-bruttium'],
    connects: ['slavery-captives-195bce', 'latifundia-crisis-180bce', 'household-slavery-80bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Crassus', note: 'Spartacus survives only as an episode in the lives of his enemies, so every detail we have passed through hostile hands.' },
      { author: 'Appian', work: 'Civil Wars I' },
      { author: 'Barry Strauss', work: 'The Spartacus War', note: 'A full modern reconstruction, and honest that it is built from perhaps a dozen pages of ancient text.' },
    ],
  },
  {
    id: 'games-politics-70bce',
    year: -70,
    dateNote: 'c.',
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Games as Political Currency',
    headline: 'Roman politicians borrow fortunes to stage spectacles, because the crowd’s memory is the one constituency money can reliably buy.',
    tags: ['spectacle', 'social'],
    body: `Rome had no political parties and no campaign advertising, and its electorate ran to hundreds of thousands. What it had instead was the aedileship, the junior magistracy in charge of staging the public games, and an unwritten rule that a man's generosity in that office would be remembered when he stood for higher ones. The state's budget for the festivals was deliberately too small, and the shortfall was the candidate's opportunity. An ambitious aedile borrowed ruinously, staged games the city talked about for years, and planned to recoup the debt later from a provincial command. In the end, then, the provincials paid to entertain the Roman voter.

Caesar's aedileship of 65 BCE became the standard case. He put on three hundred and twenty pairs of gladiators in silvered armor, nominally as funeral games for a father twenty years dead, so even commemoration was bent into campaigning. There were theatrical shows and banquets as well, all on credit, and Crassus stood behind much of the debt. The Senate was alarmed enough to cap by law the number of gladiators one man could keep in the city. The stated fear was armed slaves so soon after Spartacus, but nobody missed the political arithmetic of one man owning a small army of trained killers.

The shows themselves ranged from chariot racing and stage plays at the state festivals to gladiatorial munera. In this period the munera were still technically private funeral offerings, though the dead were really a pretext for electioneering.`,
    whyItMatters: `At the games, private wealth, mass politics and spectacular violence fused into one instrument. High office became an investment made with borrowed money and recouped by squeezing provinces, which made plunder abroad a by-product of electioneering at home. The emperors later took the mechanism over, with an imperial near-monopoly on the great games and bread and circuses as statecraft, and in doing so they bought out the competitors who had once bid for the crowd.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    connects: ['client-patron-460bce', 'insulae-urban-100bce'],
    sources: [
      { author: 'Suetonius', work: 'Life of the Deified Julius', note: 'He reports the scale of Caesar’s games and the Senate’s cap on gladiators. Suetonius loves gossip, but the legislation is solid.' },
      { author: 'Mary Beard', work: 'SPQR' },
    ],
  },
  {
    id: 'pompey-crassus-70bce',
    year: -70,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Consulship of Pompey and Crassus',
    headline: 'Two Sullan generals keep their armies camped outside Rome, take the consulship together, and repeal the Sullan constitution they rose under.',
    tags: ['constitutional'],
    body: `In 71 BCE the two victorious generals of the moment, Pompey back from Spain and Crassus from the slave war, both declined to disband their armies. They kept them camped outside the city "awaiting triumphs" while their candidacies for the consulship went forward. Pompey was under age, had held none of the required offices, and wasn't even a senator. The requirements were waived by special dispensation, since the alternative didn't bear thinking about. The two men despised each other and cooperated anyway, and their joint consulship of 70 took apart what was left of Sulla's political architecture. The tribunate's full powers were restored, and the courts were recomposed with mixed juries of senators, equestrians and a third property class, ending the Senate's monopoly. The same year's censors expelled sixty-four senators and at last enrolled the new Italian citizens in all the voting tribes, keeping the Social War's promise eighteen years late.

That year's great show trial pointed the same way. Cicero's prosecution of Verres, the plundering governor of Sicily, laid out in humiliating documentary detail what provincial government had become, and it made the orator's career. Spain, meanwhile, was reorganized after Sertorius's fall and returned to ordinary provincial administration.

Sulla's constitution had lasted barely ten years, and the men who knocked it down were his own two most successful lieutenants.`,
    whyItMatters: `The restored tribunate is the turning point hidden inside this unglamorous year. Every extraordinary command of the next decade, from Gabinius's pirate law and Manilius's eastern law to Vatinius's Gallic law for Caesar, would be tribunician legislation, pushed through the assemblies over senatorial objection on behalf of a dynast. Pompey and Crassus restored the tribunate because it was the tool their kind of career required, and in passing they proved that Sulla's parchment barriers meant nothing to men with armies at the gates.`,
    control: {
      lusitania: 'provincial',
      'hispania-tarraconensis': 'provincial',
      'hispania-interior': 'provincial',
    },
    connects: ['sulla-dictator-82bce', 'sertorius-80bce', 'spartacus-73bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Pompey' },
      { author: 'Cicero', work: 'Against Verres', note: 'A prosecutor’s brief, so hardly neutral, but nothing else preserves the documentary detail of provincial extortion the way it does.' },
    ],
  },
  {
    id: 'lex-gabinia-67bce',
    year: -67,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Lex Gabinia',
    headline: 'Handed the whole Mediterranean and unprecedented resources against the pirates, Pompey wins in three months a war Rome had fumbled for thirty years.',
    tags: ['military', 'constitutional'],
    body: `By the 60s BCE piracy had grown from a nuisance into a strategic threat. The pirate fleets were based in the coves of Cilicia and Crete, fattened by decades of war in the east and by Rome's own bottomless appetite for the slaves they supplied. They kidnapped magistrates on the Appian Way, raided Ostia itself and burned a consular fleet in harbor, and choked the grain routes until the city went hungry. Every conventional command, short and local, had failed.

In 67 the tribune Gabinius proposed a command shaped like the problem: one commander for three years over the entire sea and fifty miles inland, with hundreds of ships, thousands of troops, twenty-four senior legates and an enormous budget. The Senate fought it with something close to panic, because this was a kingdom of the sea and everyone knew it had been drawn up for Pompey. The assembly passed it anyway, and grain prices reportedly fell the day the law carried, on confidence alone. Pompey then ran the most efficient campaign in Roman history. He swept the sea clear from west to east in about three months and reduced the pirate strongholds in Cilicia. His most original stroke was to resettle thousands of captured pirates inland as farmers instead of crucifying them, on the theory that men become pirates from desperation and stop when given something better. Crete, already half subdued by Metellus in a rival command, was folded into the provincial system alongside Cilicia.

Rome drew the obvious conclusion, the one it could least afford, that concentrated power worked.`,
    whyItMatters: `The pirate war made the case for one-man rule as a live demonstration. The Republic's committee of annual amateurs had failed for a generation, and a single commander with wide powers and a long clock fixed the problem in a season. The next year the same coalition handed Pompey the whole eastern war on the same logic, and the Principate, when it came, was institutionally the Gabinian formula made permanent. What worried the Senate was that the command would succeed, and about that they were exactly right.`,
    control: { creta: 'provincial', cilicia: 'provincial' },
    connects: ['pompey-crassus-70bce', 'mithridates-88bce', 'slavery-captives-195bce', 'delos-166bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Pompey', note: 'The instant fall in grain prices is the kind of perfect detail that improves with every retelling.' },
      { author: 'Cicero', work: 'On the Command of Gnaeus Pompeius', note: 'A campaign speech for extending Pompey’s powers, so it is contemporary evidence and open advocacy in the same document.' },
      { author: 'Philip de Souza', work: 'Piracy in the Graeco-Roman World', note: 'He argues that “pirate” was partly a label Rome applied to seafaring communities it found inconvenient. The enemy was real, and so was the framing.' },
    ],
  },
  {
    id: 'pompey-east-66bce',
    year: -66,
    yearEnd: -62,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Pompey Reorganizes the East',
    headline: 'Given the Mithridatic war by the Manilian law, Pompey finishes it in two campaigns and then redraws the political map of the eastern Mediterranean on his own say-so.',
    tags: ['military', 'economic'],
    body: `In 66 BCE the tribune Manilius, following the Gabinian template exactly, transferred the war against Mithridates to Pompey, folding in the eastern provinces and armies wholesale. Cicero, praetor that year and minding his own prospects, supported it in a speech that survives. The senators who objected were the same men making the same argument as the year before, and they lost the same way. The previous commander, Lucullus, had in fact broken the power of Pontus in years of brilliant, unrewarded campaigning, but his discipline denied his soldiers plunder, and with political encouragement from Rome they mutinied. Pompey inherited a nearly won war and won it. Mithridates was beaten on the Lycus and fled to his Crimean holdings. He died in 63, ordering a bodyguard to run him through because a lifetime of taking poison as a precaution had made poison useless, a detail too perfect to trust entirely. Tigranes of Armenia laid his diadem at Pompey's feet and got it back as a Roman client.

Then, for four years, Pompey governed as a state of one. He annexed Bithynia-Pontus and Syria, extinguishing the last ghost of the Seleucid monarchy on the grounds that no one worth taking seriously still held it. When Judaea's civil war invited him in, he took Jerusalem after a three-month siege of the Temple mount and walked into the Holy of Holies, touching nothing, and Judaea became a client under a high priest of his choosing. Galatia, Cappadocia, Armenia and a dozen lesser thrones went to kings he picked. He founded or refounded some forty cities, set tribute schedules, and nearly doubled Rome's annual public revenue. All of it was arranged on his sole authority, subject to a ratification at Rome that everyone assumed would be a formality.

Across the Euphrates now stood Parthia, the Iranian empire that had absorbed everything between Roman Syria and India. Pompey's settlement made the two empires neighbors with no buffer worth the name.`,
    whyItMatters: `For four years one Roman made war and peace, kings, cities and tax law across half the known world by personal decision, and it worked. His eastern settlement outlived the Republic and shaped Rome's east for centuries. I think that durability was the most subversive fact of the age, because it showed that personal rule could govern better than the Senate's rotation of annual amateurs, just as the pirate war had hinted. The settlement also created the Parthian frontier by stripping away every buffer state, and that border would kill Crassus at Carrhae and occupy Roman armies for three hundred years. There was one loose thread, though, because all of it still needed the Senate's signature.`,
    control: {
      'bithynia-pontus': 'provincial',
      syria: 'provincial',
      judaea: 'client',
      galatia: 'client',
      cappadocia: 'client',
      commagene: 'client',
      armenia: 'client',
      cyrenaica: 'provincial',
      cyprus: 'provincial',
      'rhodes-aegean': 'provincial',
      'parthia-core': 'rival-parthia',
      media: 'rival-parthia',
      mesopotamia: 'rival-parthia',
      'middle-euphrates': 'rival-parthia',
    },
    connects: ['lex-gabinia-67bce', 'mithridates-88bce', 'sulla-returns-83bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Pompey', note: 'The set-piece deaths and the diadem scene come through an admiring tradition. The administrative facts stand on firmer ground than the theater.' },
      { author: 'Josephus', work: 'The Jewish War', note: 'Our source for the Temple siege, a Judaean author writing under Roman patronage a century and a half later.' },
      { author: 'Robin Seager', work: 'Pompey the Great' },
    ],
  },
  {
    id: 'catiline-63bce',
    year: -63,
    era: 'late-republic',
    weight: 2,
    reliability: 'contested',
    title: 'Cicero, Catiline, and the Executions',
    headline: 'A bankrupt aristocrat turns to insurrection, and the consul Cicero exposes him, then has five citizens strangled without trial on the strength of a Senate vote.',
    tags: ['constitutional', 'legal'],
    body: `Lucius Sergius Catilina, a patrician and former Sullan enforcer who had twice been defeated for the consulship, ran in 63 BCE on the one platform the Roman establishment could never tolerate, the cancellation of debts. His coalition was the wreckage of the past twenty years: Sullan veterans who had failed at farming and mortgaged their allotments, dispossessed Etrurians, and indebted aristocrats with nothing left but pedigree. Defeated again, he turned to arms, with a rising in Etruria under his lieutenant Manlius and, allegedly, plans for arson and murder in the city. The consul Cicero, working from informers, could prove little until the conspirators made the mistake of recruiting envoys of the Allobroges, a Gallic people in Rome to complain about debt, who reported everything and obligingly collected signed, sealed letters. Once those were seized at the Milvian Bridge, suspicion became evidence.

Cicero had already driven Catiline from the city with the speech every Roman schoolchild would later memorize, quo usque tandem, "how long will you abuse our patience?" Now he held five ranking conspirators, including a sitting praetor. On December 5 the Senate debated their fate. Julius Caesar, in the speech that made his political persona, argued against execution and for imprisonment instead, with a warning about precedents created in fear. Cato the Younger answered for death and carried the house. Cicero had the five strangled in the Tullianum that evening and announced their deaths to the crowd with a single euphemistic word, vixerunt, "they have lived". In January Catiline died in battle at Pistoria, found far forward among the enemy dead. Even Sallust, who was hostile to him, gave him that.

The legal problem never went away. The Senate's ultimate decree was not a court, and provocatio, the citizen's right of appeal against execution, was the oldest liberty Rome claimed. Five years later a tribune named Clodius drove Cicero into exile for killing citizens uncondemned, and the savior of the Republic watched his house demolished and a shrine to Liberty erected on the lot.`,
    whyItMatters: `The Catilinarian affair brought the emergency-decree problem of 121 to its sharpest point. The Republic's only remedy for conspiracy from within was to suspend the very citizen rights that defined it. The man who applied the remedy was ruined for it within five years, which shows that the constitution could neither tolerate the cure nor agree it was legal. Caesar's December speech deserves attention, because the future dictator built his popular credit as the defender of due process against summary killing by the Senate, an irony that would shape the politics of the next twenty years. And the whole episode reaches us through Cicero's own megaphone, since he spent the rest of his life advertising his consulship, so we genuinely don't know the conspiracy's true scale.`,
    control: {},
    connects: ['gracchus-gaius-123bce', 'sulla-dictator-82bce'],
    sources: [
      { author: 'Cicero', work: 'Against Catiline', note: 'The prosecution’s own press release, delivered in the middle of the crisis by the man who gained most from it.' },
      { author: 'Sallust', work: 'The Conspiracy of Catiline', note: 'A moral essay on Roman decline dressed as history. He is hostile to Catiline, yet he grants him a hero’s death.' },
      { author: 'Mary Beard', work: 'SPQR', note: 'She points out how completely our Catiline is Cicero’s creation, and how little independent evidence survives to check the consul’s account.' },
    ],
  },
  {
    id: 'pompey-disbands-62bce',
    year: -62,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Pompey Disbands His Army',
    headline: 'The most powerful man in the world comes home and dismisses his legions as the law requires, and the Senate spends the next two years making sure he regrets it.',
    tags: ['constitutional', 'military'],
    body: `When Pompey landed at Brundisium late in 62 BCE, Rome braced for a replay of Sulla's return, with a conquering general, a veteran army and a state with no force to oppose him. Instead he dismissed his legions on the dock and traveled up the Italian roads as a private citizen, mobbed by well-wishers. It was the Republican constitution working exactly as designed, with the greatest imperator of the age choosing to become a civilian again. His triumph in 61 lasted two days, paraded the names of conquered nations from Spain to the Caucasus, and displayed a giant portrait of himself made of pearls. He had no rival, and he knew it.

He asked the Senate for two ordinary things: ratification of his eastern settlement as a package, and land for his discharged veterans. The optimates, the Senate's conservative core, refused both. Their leaders were Lucullus, nursing the grudge of his stolen command; Cato, on inflexible principle; and Metellus Celer, avenging Pompey's divorce of his half-sister. The settlement would be examined clause by clause, which meant never, and the land bills were talked out and died. The same clique also alienated Crassus by refusing the Asian tax contractors a renegotiation of a contract they had overbid. Then they blocked Caesar, back from a governorship in Spain, from standing for the consulship in absentia while he waited for a triumph, forcing him to choose. He gave up the triumph, entered the city, and began talking to the two other men the Senate had just taught a lesson.

Cato and his allies believed they were defending the Republic by humbling its over-mighty citizens, and each refusal could be defended on its own. Together, though, they showed the three most powerful men in Rome that the constitution, worked in this spirit, was a machine for denying them everything they had earned, as long as they stood apart.`,
    whyItMatters: `I'd call this the Republic's great unforced error. Pompey disbanding his army was the system's dream outcome, the indispensable man submitting to law, and the Senate punished him for it, which taught every observer that obeying cost you your leverage and extortion paid. The First Triumvirate is often told as a conspiracy against a healthy constitution, but the optimates themselves manufactured it, taking three men with separate grievances that could each have been satisfied and welding them into a bloc. Cato's principled obstruction, aimed at saving the Republic from dynasts, is what created the dynasts' cartel, and it's the cleanest demonstration in Roman history that a constitution which cannot say yes will be bypassed by men who can.`,
    control: {},
    markers: [{ type: 'political', label: 'Brundisium', at: [17.94, 40.64] }],
    connects: ['pompey-east-66bce', 'marius-reform-107bce', 'sulla-march-88bce'],
    sources: [
      { author: 'Plutarch', work: 'Life of Pompey', note: 'He shapes the return as the tragedy of a man too respectful of rules his rivals ignored.' },
      { author: 'Cassius Dio', work: 'Roman History, Book 37', note: 'He wrote more than 250 years later with the Principate in full view, and his hindsight makes the drift to monarchy look tidier than it was.' },
      { author: 'Erich Gruen', work: 'The Last Generation of the Roman Republic', note: 'He argues that the system was still working in the 60s and that the triumvirate was ordinary coalition politics, a deliberate brake on the story of doom this event otherwise tells.' },
    ],
  },
];

