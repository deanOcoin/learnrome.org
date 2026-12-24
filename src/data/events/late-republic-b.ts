// 60-44 BCE, triumvirate to the Ides

import type { RomeEvent } from '../../types';

export const LATE_REPUBLIC_B_EVENTS: RomeEvent[] = [
  {
    id: 'triumvirate-60bce',
    year: -60,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The First Triumvirate',
    headline:
      "Pompey, Crassus and Caesar, each blocked by the Senate on his own, find that it can't block the three of them together, and Roman politics moves into a private house.",
    tags: ['constitutional'],
    body: `In 60 BCE the three most powerful men in Rome found out that the Senate could stop each of them on his own and had no answer when they stood together. Pompey had come home from the East in 62 and disbanded his army, as the law required, only to watch the Senate refuse to ratify his settlement or vote land for his veterans. Crassus, the richest man in the city, couldn't win relief for the tax syndicates that had overbid for their contracts in Asia. Caesar, back from a governorship in Spain, wanted both a triumph and the consulship, and Cato arranged the procedure so that he would have to give up one to have the other. Caesar gave up the triumph, which says a good deal about how he weighed the future against the past, and then he brokered the deal.

The terms were that Pompey and Crassus would make Caesar consul for 59, and once in office Caesar would deliver what each of them was owed. No law created the arrangement and no office went with it, and at the time it didn't even have a name. Romans called this sort of thing amicitia, friendship, which was their ordinary word for a political alliance. People who disliked it called it the Three-Headed Monster, after a pamphlet by Varro. What was new about this friendship was that it pooled the three different kinds of power that counted in the late Republic: Pompey's veterans and prestige, Crassus's money, and Caesar's willingness to break procedure. In 59 they sealed it in the traditional way, with a wedding, when Julia, Caesar's only child, married Pompey.

Cato said afterward that what ruined the Republic was the friendship between Caesar and Pompey, rather than their eventual quarrel. He was in a position to know. It was his own strategy of total obstruction, aimed at all three men at once, that taught them they needed one another.`,
    whyItMatters: `The Senate's weapons (the veto, the religious technicality, the filibuster) were built to stop individuals, and they worked so well that they pushed power outside the constitution altogether. A body that could humiliate the conqueror of the East, the richest man in Rome and the rising Caesar one at a time could do nothing against the three of them together, because their partnership did its business in a dining room, where no veto could reach. After 60 the assemblies and the Senate more and more often ratified decisions that had already been made in private. The Republic's institutions kept meeting, but the real deciding happened elsewhere, and the men who blocked everything had helped bring about the very thing they feared.`,
    misconception: {
      claim: 'The First Triumvirate was an official three-man government that ruled Rome.',
      correction:
        "It's an easy assumption, given the name we use for it now, but it was a private bargain with no legal standing, no office and no name of its own. People at the time called it a friendship or a conspiracy, depending on how they felt about it. The formal, legal board of three came later, with the Second Triumvirate of 43 BCE, which was a real magistracy ratified by law.",
    },
    control: {},
    sources: [
      { author: 'Cicero', work: 'Letters to Atticus', note: 'Written as events happened. Cicero was invited to join and refused, and you can watch his letters swing between contempt and temptation.' },
      { author: 'Suetonius', work: 'Divus Julius', note: 'He wrote 180 years later, knowing how it all ended, so the pact looks more deliberate in his pages than it did in 60.' },
      { author: 'Erich Gruen', work: 'The Last Generation of the Roman Republic', note: 'Gruen argues that the alliance was an ad hoc fix rather than a planned march toward autocracy, which is a useful check on the conspiracy reading this story invites.' },
    ],
    connects: ['pompey-disbands-62bce', 'pompey-crassus-70bce', 'catiline-63bce'],
  },
  {
    id: 'caesar-consul-59bce',
    year: -59,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: "Caesar's Consulship",
    headline:
      "Caesar forces the pact's program through every obstruction, while his colleague Bibulus spends eight months indoors watching the sky for omens.",
    tags: ['constitutional'],
    body: `As consul in 59, Caesar paid the pact's debts in full. Pompey's veterans got a land law, the eastern settlement was ratified, and Crassus's friends had a third knocked off the price of their Asian tax contracts. When the Senate balked, he took the bills straight to the assembly, where Pompey's veterans filled the Forum. His colleague Marcus Bibulus tried to block the voting, was pelted with dung and had his fasces, the consul's rods of office, smashed. He withdrew to his house for the remaining eight months of the year and announced that he was watching the sky for omens, a religious device meant to make every law passed in the meantime invalid. Wits took to dating documents to "the consulship of Julius and Caesar."

Caesar's own reward came through a tribune's law. The Lex Vatinia gave him Cisalpine Gaul and Illyricum for five years, with three legions, and when the governor of Transalpine Gaul conveniently died, the Senate itself added that province and a fourth legion, reasoning that it was better to give what would otherwise be seized. But everything passed over Bibulus's omens could be challenged in law, and Caesar's enemies said openly that they would put him on trial the moment he laid down his imperium, his legal power of command. He could no longer afford to become a private citizen.`,
    whyItMatters: `The year 59 built both halves of the trap that springs in 49. It gave Caesar the command that let him create an army, and it left behind a pile of challengeable acts that made surrendering that army legal suicide. The final crisis wasn't improvised, since the trap was set a decade early and both sides watched it close in slow motion. The standoff at the Rubicon grows straight out of this consulship.`,
    control: {},
    sources: [
      { author: 'Suetonius', work: 'Divus Julius', note: "He tells the year's scandals with relish, and hostile gossip and fact can't always be pulled apart." },
      { author: 'Cassius Dio', work: 'Roman History 38', note: 'He was writing 250 years later, but he keeps the procedural detail.' },
    ],
    connects: ['triumvirate-60bce', 'pompey-disbands-62bce'],
  },
  {
    id: 'grain-dole-58bce',
    year: -58,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Clodius Makes the Grain Dole Free',
    headline:
      'A tribune makes the state grain ration free, and feeding the capital becomes a permanent political obligation that no later ruler can cancel.',
    tags: ['economic', 'social'],
    body: `As tribune in 58, Publius Clodius made the grain distribution free. Rome had been selling subsidized grain ever since Gaius Gracchus, at a fixed low price, to adult male citizens who lived in the city. Clodius did away with the price altogether, and what had been a subsidy became an entitlement. The rolls swelled. By the time Caesar audited them a decade later they carried 320,000 names, and he cut the list to 150,000. The cost was enormous, a fifth of the state's revenue on some estimates, and that same year Rome took Cyprus from its king, a brother of the king of Egypt, partly to pay for it.

You could hardly find a purer piece of Roman politics. Free grain bound the urban plebs, the ordinary citizens of the city, to whoever provided it, and in 58 that meant Clodius, whose organized street gangs made him the most powerful man inside the city walls for several years. It also turned the food supply into a strategic matter. The capital now lived permanently on ships from Sicily and Africa, so any commander who could get a hand on the grain routes had Rome by the throat. The annona, the whole system of supply that later stretched as far as Egypt, gets its political weight from this law.`,
    whyItMatters: `The free dole permanently changed what rulers owed the city of Rome. Augustus thought about abolishing it and decided he couldn't. Every emperor after him counted the grain fleet among the foundations of his rule, and the annexation of Egypt was in large part a decision about who would control Rome's breakfast. A tribune's bid for street power in 58 hardened into an obligation the Roman state carried for six centuries.`,
    misconception: {
      claim: '"Bread and circuses" means the Roman masses lived idle on free government handouts.',
      correction:
        "The dole was a fixed monthly ration for a closed list of adult male citizens living in Rome. That was a fraction of the city, and there was nothing at all for the rest of Italy or the provinces. It was a perk of citizenship and a tool of politics rather than poor relief, and the people on the list still had to earn everything except the wheat.",
    },
    // Clodius's law of 58 and Cato's mission after it (Strabo 14.6.6). until then the island is the
    // Ptolemies', and the world layer draws it so
    control: { cyprus: 'provincial' },
    spatialFocus: ['latium', 'sicilia', 'aegyptus'],
    sources: [
      { author: 'Cicero', work: 'Pro Sestio', note: 'Cicero is about the least neutral witness we could have, since Clodius drove him into exile that same year.' },
      { author: 'Peter Garnsey', work: 'Famine and Food Supply in the Graeco-Roman World', note: 'Good on how large the dole was and where its limits lay; paraphrased here.' },
    ],
    connects: ['gracchus-gaius-123bce', 'sicilia-province-241bce'],
  },
  {
    id: 'gallic-wars-58bce',
    year: -58,
    yearEnd: -53,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Gallic Wars',
    headline:
      'Caesar turns a frontier governorship into the unauthorized conquest of Gaul, paying for the war and narrating it himself while it devastates the people he conquers.',
    tags: ['military'],
    body: `In the spring of 58 the Helvetii began migrating west across Gaul. Caesar had just arrived as governor, with enormous debts and a need for glory, and he declared them a danger to the Roman province and attacked, destroying them at Bibracte and marching the survivors home. Before the year was out he had also crushed the German warlord Ariovistus, whom the Senate had recently named a friend of Rome. Within two seasons he was fighting hundreds of miles beyond his province. He took on the Belgae in 57, and the battle on the Sambre nearly killed him. In 56 it was the seafaring Veneti. In 55 he threw a bridge over the Rhine in ten days, crossed it, made his point and took it down again. He raided Britain in 55 and again in 54, and storms nearly wrecked both landings. Then, in the winter of 54–53, came the revolt of Ambiorix, which wiped out fifteen cohorts in their winter quarters, the worst Roman loss of the whole war.

Nobody had asked him to do any of this. His command was to govern two frontier provinces. The conquest was his own idea, paid for by plunder and the slave trade, and on his own authority he grew the army from four legions to ten. One of them, the Alaudae, was recruited from Gauls who weren't citizens and paid out of his own pocket. When he massacred two German tribes during a truce in 55, Cato proposed in the Senate that Caesar be handed over to the enemy.

The scale is the thing to hold onto. Plutarch gives a million killed and a million enslaved, out of a population of perhaps five million. Those are propaganda figures, but the archaeology of abandoned settlements and the glut in the slave markets tell us the order of magnitude isn't fantasy. For the Gauls this conquest was a demographic catastrophe, and Rome cheered it on in installments.`,
    whyItMatters: `In Gaul you can see Marius's reform working at full scale. For a decade a proconsul recruited his own legions, paid them and made them rich, until the army was his in every way that mattered. The war turned a bankrupt politician into the richest man in Roman politics and its most experienced general, with ten veteran legions that had never belonged to the Senate. It also moved Rome's center of gravity for good. After Caesar the Roman world reached to the Rhine, well beyond the Alps, and that would shape European history for five centuries.`,
    misconception: {
      claim: 'Julius Caesar conquered Britain.',
      correction:
        'He did land there, which is where the idea comes from, but only on two raids, in 55 and 54 BCE. He took hostages and a promise of tribute and left no garrison. Britain stayed outside the empire for nearly another century, until Claudius invaded in 43 CE.',
    },
    control: {
      'gallia-lugdunensis': 'contested',
      'gallia-belgica': 'contested',
      'gallia-aquitania': 'contested',
      // the Helvetii and Ariovistus first, in what is Upper Rhine here, and the Eburones on the lower
      'germania-superior': 'contested',
      'germania-inferior': 'contested',
      'britannia-south': 'rival-celtic',
    },
    sources: [
      { author: 'Caesar', work: 'Commentarii de Bello Gallico', note: 'The only continuous account of the war comes from Caesar himself, in dispatches written to justify it.' },
      { author: 'Plutarch', work: 'Life of Caesar', note: 'This is where the figure of a million dead comes from. Ancient casualty numbers are rhetoric as much as counting.' },
      { author: 'Adrian Goldsworthy', work: 'Caesar: Life of a Colossus', note: 'A modern narrative with a sober look at the numbers; paraphrased here.' },
    ],
    connects: ['caesar-consul-59bce', 'narbonensis-121bce', 'cimbri-teutones-113bce', 'marius-reform-107bce'],
  },
  {
    id: 'commentarii-56bce',
    year: -58,
    yearEnd: -50,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Commentarii: War as Serial Publication',
    headline:
      'While he conquers Gaul, Caesar also writes it up, in seven books of plain third-person prose aimed squarely at the Roman reader and voter.',
    tags: ['culture'],
    body: `While Caesar conquered Gaul, he also wrote it up. The Commentarii de Bello Gallico run to seven books, one for each campaigning year, apparently released while the war went on, and they're written in plain, fast prose in the third person. "Caesar" does things, and the author never says "I." The choice of genre was part of the trick. A commentarius was a magistrate's raw field notes, a form that claimed to have no art in it, just the record, while every sentence was in fact built for effect. Cicero, no friend of the project, called the books naked, straight and graceful, and said they had scared off anyone who might write the history properly.

Not everyone was taken in. Asinius Pollio, who fought under Caesar and later wrote his own history, said the Commentarii were put together carelessly and without much regard for the truth, and that Caesar meant to rewrite them. The technique is still easy to spot. Enemy numbers swell, the defeat at Gergovia becomes a subordinate's mistake, and the massacre of German migrants during a truce becomes a regrettable necessity. Rome had no press, so this was the news from Gaul, and the man who wrote it was also the man it was about.`,
    whyItMatters: `For ten years the most talked-about man in Rome was five hundred miles away, and that was a literary achievement before it was a military one. The Commentarii kept Caesar's glory fresh and his enemies on the defensive, and they made his version the standard one, so when the war over his legitimacy began in 49, half of Italy knew the Gallic war only as Caesar had told it. That should give us pause too, because most of what anyone "knows" about the conquest of Gaul comes from the weapon itself.`,
    control: {},
    sources: [
      { author: 'Cicero', work: 'Brutus', note: 'The famous praise, from a rival stylist who had his own reasons to flatter in 46 BCE.' },
      { author: 'Suetonius', work: 'Divus Julius', note: "He passes on Pollio's verdict that the books are careless with the truth. That's a dissent from an officer who served under Caesar, and it undercuts the whole account." },
    ],
    connects: ['gallic-wars-58bce', 'caesar-consul-59bce'],
  },
  {
    id: 'cicero-thought-55bce',
    year: -55,
    dateNote: 'c.',
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Cicero Builds Latin Philosophy',
    headline:
      'Pushed aside by the dynasts, Cicero starts turning Greek philosophy into Latin books and coins words that Europe still thinks with.',
    tags: ['culture'],
    body: `By the mid-50s Cicero, the most famous voice in Rome, had found that a voice wasn't enough in a politics run by three men. Pushed to the margins, he began writing books instead. De Oratore came in 55, on what an orator needs to know, and De Re Publica soon after, a dialogue on the best constitution, by which he meant Rome's old one, written while that constitution was visibly failing. Over the next decade, much of it spent in the leisure that Caesar's dictatorship forced on him, he produced the body of work that made philosophy speak Latin. Where no word existed he coined one: qualitas, moralis and dozens more, which survive in every European language as "quality," "morals" and their relatives.

He did this quite deliberately. Greek philosophy had been in Rome for a century, but as something that belonged to the Greeks, studied in Greek with Greek tutors. Cicero set out to claim it for Latin, and he said so, arguing that Rome shouldn't have to borrow its thinking. At the same time he was polishing a second creation, his own image. His speeches were published, passed around and studied as models, and he is the first politician in Western history whose collected words amount to his career.`,
    whyItMatters: `Cicero couldn't save his Republic, but he changed the language. Through his dialogues Greek thought reached Augustine, the medieval schools and the Renaissance (Petrarch's rediscovery of Cicero's letters is a plausible starting point for humanism), so when Europe does ethics or politics in Latin-derived categories, it is still thinking through him. There's a sadder lesson here too, about what the 50s were doing to the Republic. Its greatest orator turned to books because speech had stopped mattering, and the books outlived every army in this part of the story.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    sources: [
      { author: 'Cicero', work: 'De Oratore; De Re Publica', note: "The self-portrait is part of what's being sold. Cicero was always his own best publicist." },
      { author: 'Plutarch', work: 'Life of Cicero', note: 'Fond of anecdotes and of moral lessons, and writing a century and a half later.' },
    ],
    connects: ['greek-absorption-160bce', 'catiline-63bce', 'triumvirate-60bce', 'philosophers-155bce'],
  },
  {
    id: 'julia-dies-54bce',
    year: -54,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Julia Dies',
    headline:
      "Julia, Caesar's daughter and Pompey's wife, dies in childbirth, and with her goes the marriage that held the two men together.",
    tags: ['social', 'constitutional'],
    body: `In 54 Julia died in childbirth, and the baby followed her within days. She was Caesar's only child, married to Pompey to seal the pact of 60, and what had begun as pure politics had become, by every account, a real attachment. Pompey had scandalized senatorial opinion by preferring his young wife's company to his provinces. The Roman crowd understood what her death meant. People seized the funeral procession and buried her on the Campus Martius, the field of honor, over the magistrates' objections. In effect the crowd gave a marriage a state funeral, because it sensed the peace depended on it.

Caesar, away in Gaul, proposed a new tie at once, offering another dynastic marriage. Pompey said no. In 52 he married Cornelia instead, the daughter of Metellus Scipio, one of Caesar's most determined enemies, and took her father as his colleague in the consulship. Nobody needed that signal explained. Once Crassus died at Carrhae, the year after Julia's death, nothing connected the two surviving dynasts except memory and a fading account book of favors.`,
    whyItMatters: `By the 50s the Republic's real constitution was a web of personal bonds, and Julia shows it more clearly than anyone. One death in childbirth moved Rome measurably closer to civil war, because a marriage had been doing work the institutions could no longer do. When historians say the late Republic had shrunk into private hands, this is what they mean in concrete terms. The peace of the Roman world had a single point of failure, and it was a young woman of twenty-two.`,
    control: {},
    sources: [
      { author: 'Plutarch', work: 'Life of Pompey', note: 'Plutarch makes a romance of the marriage, and the politics underneath the sentiment are our inference.' },
      { author: 'Velleius Paterculus', work: 'Roman History 2', note: 'Brief, and written under the emperors with hindsight built in.' },
    ],
    connects: ['triumvirate-60bce', 'caesar-consul-59bce'],
  },
  {
    id: 'carrhae-53bce',
    year: -53,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Carrhae: Crassus Destroyed',
    headline:
      "Crassus invades Parthia for glory he hasn't earned, loses seven legions to horse archers who never run out of arrows, and dies at a parley.",
    tags: ['military'],
    body: `In 53 Crassus invaded Parthia with seven legions and a cavalry force that was outnumbered and outclassed. He was sixty years old and richer than the state, and he wanted a military reputation to match his partners'. There was no cause worth the name. Parthia had a treaty with Rome, and the tribune Ateius Capito had formally cursed the expedition at the city gate. Near Carrhae, in the dry country of upper Mesopotamia, the Parthian commander Surena met him with ten thousand horse archers and a thousand cataphracts, horsemen in heavy armor, and with the thing that decided the battle, a camel train carrying spare arrows, so the shooting never stopped. The legions formed a square and stood all day under archery they couldn't answer. Crassus's son Publius led the Gallic cavalry out to drive the archers away and was cut off and killed, and his head came back on a spear point. Perhaps twenty thousand Romans died and ten thousand were marched into captivity, and the legionary eagles were taken.

Crassus himself was forced by his own mutinous survivors to go to a parley, where a scuffle broke out and he was killed. The story that molten gold was poured down his throat is a later embellishment. What Plutarch does report is that his head reached the Parthian court while the king was watching Euripides' Bacchae, and that it was carried on stage as a prop. I can't think of a better single picture of the eastern Mediterranean in the first century BCE than that Greek tragedy, performed for a Parthian king, with a Roman triumvir's head in it.

For the first time, Rome had a neighbor it couldn't swallow. The frontier settled on the Euphrates, and the lost eagles became a standing national humiliation that Roman policy spent three decades trying to redeem.`,
    whyItMatters: `Carrhae fixed Rome's eastern limit for seven centuries. Parthia, and Persia after it, is the one rival in this whole story that never goes away. At the same time Carrhae broke the balance of Roman politics. The triumvirate had been stable because it was a triangle, and with Crassus dead it was two men, one of whom was bound to end up first. Julia's death and Carrhae, twelve months apart, undid the pact of 60 more thoroughly than anything the Senate ever tried. The road to 49 runs through a cloud of Mesopotamian dust.`,
    control: {},
    markers: [{ type: 'battle', label: 'Carrhae', at: [39.03, 36.87] }],
    sources: [
      { author: 'Plutarch', work: 'Life of Crassus', note: 'Plutarch shapes it as a morality play about greed, and the Bacchae scene is almost too good to check.' },
      { author: 'Cassius Dio', work: 'Roman History 40', note: 'Dio passes on the molten-gold story and is careful to call it a story.' },
    ],
    connects: ['triumvirate-60bce', 'pompey-east-66bce', 'julia-dies-54bce'],
  },
  {
    id: 'clodius-52bce',
    year: -52,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Clodius Murdered; the Senate House Burns',
    headline:
      "Rome's gang politics ends with Clodius dead on the Appian Way and the Senate House burned down as his funeral pyre, and so the Senate hands the city to Pompey alone.",
    tags: ['constitutional', 'social'],
    body: `In January 52 Clodius met his rival gang leader Milo on the Appian Way near Bovillae. Their escorts started brawling, and it ended with Clodius dragged out of an inn and finished off. His followers carried the body to the Forum and cremated it inside the Senate House itself, which burned to the ground along with the pyre. Rome had already failed to hold elections for the year, because rioting had prevented them. Now, with the Curia in ashes and no magistrates in office, the Senate turned to the one man with soldiers and made Pompey sole consul. The office had no precedent in the Republic. It was invented on the spot, because "dictator" was the word everyone was avoiding.

Pompey restored order his own way. Milo was tried for the murder under a new emergency procedure, with troops ringing the court. Cicero, who was defending him, lost his nerve in front of the soldiers, and Milo went into exile at Massilia. There, the story goes, he said he was glad Cicero had never actually delivered the speech he later published, or he would never have tasted the local mullet. For years the city's politics had been fought out between organized street armies, and by now the Republic could no longer hold an election or a trial, or even a funeral, without one man's legions standing by.`,
    whyItMatters: `The year 52 is a dress rehearsal for monarchy, staged by the people who would later oppose the monarchy. The same constitutionalists who refused Caesar everything set aside the Republic's oldest rule, that there are always two colleagues, the moment order required it, and they found that government by one indispensable man worked. Every argument they later made against Caesar had already been given up in Pompey's case. What 52 taught Rome was that legality bends to whoever is indispensable, and both dynasts were taking notes.`,
    control: {},
    markers: [{ type: 'political', label: 'Bovillae', at: [12.62, 41.76] }],
    sources: [
      { author: 'Asconius', work: 'Commentary on the Pro Milone', note: 'Dry and drawn from the official record, which makes this the best-documented street murder in Roman history.' },
      { author: 'Cicero', work: 'Pro Milone', note: "The polished speech we have isn't the one that faltered in court. Even the defense comes to us revised." },
    ],
    connects: ['grain-dole-58bce', 'julia-dies-54bce'],
  },
  {
    id: 'alesia-52bce',
    year: -52,
    era: 'late-republic',
    weight: 3,
    reliability: 'well-attested',
    title: 'Alesia',
    headline:
      'Caesar walls Vercingetorix inside Alesia, walls himself in against the relief army, and wins the two-front siege that decides Gaul and, in the long run, the shape of western Europe.',
    tags: ['military'],
    body: `In 52 BCE, while Caesar's back was turned, Gaul finally rose against him as one enemy. Vercingetorix of the Arverni united tribes that had never cooperated, burned Gaul's own towns to starve the legions, and handed Caesar his first clear defeat of the war at Gergovia. Then, after losing a cavalry battle, he shut himself and eighty thousand men inside the hilltop town of Alesia. Caesar set his legions digging. They built a wall right around the town, eleven miles of double trench, rampart, palisade and towers. Then word came that all Gaul was raising an army to relieve the town, so Caesar built a second wall facing outward, thirteen miles of the same, and put his army between the two, besieging and besieged at once. When the relief force arrived, the fighting ran along both walls at the same time. At the crisis Caesar led his last reserves in person, easy to spot in his red commander's cloak, and his German cavalry broke the attackers from behind. The relief army melted away and Alesia starved. Vercingetorix rode out, circled his enemy once on horseback, and laid down his arms at Caesar's feet. Gaul never again fought Rome as one.

The campaign that led there was savage on both sides. The revolt began with the massacre of Roman traders at Cenabum. Caesar stormed Avaricum and killed, by his own account, nearly everyone in it. Vercingetorix's scorched-earth strategy was the coldest kind of arithmetic, trading Gallic towns for Roman hunger. Why he retreated into Alesia is still the war's great puzzle, since a leader who fought a war of movement chose to accept a siege. Presumably he meant to pin Caesar in place until the relief army could crush him against the walls, and it very nearly worked.

The siege works deserve their fame. Beyond the double ring stood twenty-three forts, and in front of the lines the legions laid belts of traps that the soldiers named with gallows humor: "lilies," sharpened stakes in covered pits, and "stimuli," barbed iron spikes. The grimmest episode comes from Caesar's own account. The Mandubii of Alesia drove their women and children out of the town to save food, Caesar refused to let them through, and they starved to death in the no-man's-land between the walls. Our source for this is the man who watched it and wrote it down as sound procedure.

Vercingetorix was kept alive for six years to walk in the triumph of 46, and then he was executed in the prison beneath the Capitol. Caesar spent the next two seasons pacifying Gaul, with conspicuous mercy for the great tribes and, at Uxellodunum, the severed hands of every defender who had borne arms. By 50 Gaul was disarmed, assessed for tribute and governed as conquered territory. On the globe it turns provincial here, though the formal provinces had to wait for Augustus.`,
    whyItMatters: `Alesia decided that western Europe would become part of the Mediterranean world, Latin-speaking, living under Roman law and organized around towns, instead of staying Celtic. The reason France speaks a Romance language today goes back to what happened on those two walls, and it's hard to name another single Roman battle with cultural consequences that deep. For Rome, the victory also closed a trap. Caesar now had a finished conquest, a fortune in plunder, ten veteran legions with nothing left to fight, and enemies at home openly sharpening prosecutions for the day his command ran out. Alesia didn't cause the civil war, but it ended every future in which Caesar could safely go back to being ordinary. After 52 the only question was timing.`,
    control: {
      'gallia-lugdunensis': 'provincial',
      'gallia-belgica': 'provincial',
      'gallia-aquitania': 'provincial',
      // all of Gaul as far as the Rhine (Suetonius, Divus Julius 25): the land the two Germanies
      // were later made of stood empty on the map until Drusus
      'germania-inferior': 'provincial',
      'germania-superior': 'provincial',
    },
    markers: [{ type: 'siege', label: 'Alesia', at: [4.5, 47.54] }],
    sources: [
      { author: 'Caesar', work: 'Commentarii de Bello Gallico 7', note: "The figure of a quarter of a million men in the relief army is the victor's own. Excavation of the siege works at Alise-Sainte-Reine has confirmed the engineering, but it can't vouch for the arithmetic." },
      { author: 'Plutarch', work: 'Life of Caesar', note: 'Plutarch supplies the surrender scene, and the ride around Caesar on horseback may be literary staging.' },
      { author: 'Adrian Goldsworthy', work: 'Caesar: Life of a Colossus', note: 'Good on the logistics and on what the numbers could plausibly have been; paraphrased here.' },
    ],
    connects: ['gallic-wars-58bce', 'commentarii-56bce', 'caesar-consul-59bce'],
  },
  {
    id: 'standoff-50bce',
    year: -50,
    yearEnd: -49,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Standoff',
    headline:
      'The Senate votes 370 to 22 for Caesar and Pompey to disarm together, and the twenty-two get their way.',
    tags: ['constitutional'],
    body: `Through 50 BCE the crisis looked, on the surface, like a technicality. Could Caesar go straight from his Gallic command into a second consulship, without a spell as a private citizen in between? That spell mattered, because his enemies had publicly promised to prosecute him during it, and Cato had sworn to it in so many words. A law of 52 allowed Caesar to stand in absentia, without coming back to Rome, and Pompey's own legislation the same year had muddied that. Everyone understood the real stakes beneath the lawyers' argument, since conviction meant exile and political extinction. The tribune Curio, whom Caesar had lately won over at great expense, proposed the even-handed solution that both dynasts disarm at once, and in December 50 the Senate voted for it 370 to 22. Then the presiding consul dismissed the meeting, spread the rumor that Caesar was already marching, and handed Pompey a sword. The twenty-two had beaten the three hundred and seventy.

In the first days of January 49, Caesar's last compromise offers, which by the end had shrunk to one province and a single legion, were turned down without a vote. The Senate passed its ultimate decree, the emergency resolution. The tribunes Antony and Cassius vetoed, were threatened, and fled north to Caesar disguised in a hired cart. So the man who was about to cross the Rubicon now had a constitutional grievance, because the tribunate, the sacrosanct office of the plebs, had been violated.`,
    whyItMatters: `What failed in the Republic, as the standoff shows, was arbitration. The Senate's own vote for peace was overwhelming, but no institution could bind Caesar, Pompey and the irreconcilables all at once, so a dozen men who wanted a reckoning could shut every legal exit on a majority that wanted nothing of the kind. We expect wars to start when great forces collide, but this one started because a small group kept using the law as a weapon until there was no neutral ground left in it.`,
    control: {},
    sources: [
      { author: 'Cicero', work: 'Letters to Atticus', note: 'Despair from the inside, day by day. Cicero judged that whichever side won, the result would be a master.' },
      { author: 'Caesar', work: 'Bellum Civile 1', note: "It opens with the case that the law had been broken against Caesar, and it's advocacy from the first sentence." },
      { author: 'Appian', work: 'Civil Wars 2', note: 'He preserves the December vote count.' },
    ],
    connects: ['caesar-consul-59bce', 'alesia-52bce', 'clodius-52bce'],
  },
  {
    id: 'rubicon-49bce',
    year: -49,
    dateNote: 'January',
    era: 'late-republic',
    weight: 3,
    reliability: 'well-attested',
    title: 'The Rubicon',
    headline:
      "Caesar leads one legion across a small stream into Italy, and it's that step, rather than the decade of conquest behind it, that makes him an outlaw.",
    tags: ['military', 'constitutional'],
    body: `On a January night in 49 Caesar led the Thirteenth Legion across the Rubicon, the small stream that divided his province of Cisalpine Gaul from Italy proper. A proconsul who crossed into Italy at the head of troops became a public enemy with that single step. Suetonius has him pause on the bank and say that the die was cast, alea iacta est. Plutarch has him say it in Greek, quoting a gambler's line from a comic playwright. However much of the scene is staging, it puts the crime in the right place, at the crossing itself. His command had been legally voted and legally extended, and his conquests, however far they went beyond what anyone had authorized, had been absorbed and celebrated. What no law could forgive was an army coming home still attached to its general. The property-less legions of Marius had made exactly that outcome structurally likely forty years before, and Sulla had shown it in practice twice.

From then on, speed was the strategy. Caesar had one legion in Italy and the winter on his side. Towns opened their gates, garrisons went over to him, and recruits came in faster than he could march. Pompey's strength was real but lay elsewhere, in Spain's legions and the East's money and fleets. He had boasted that he had only to stamp his foot in Italy for armies to rise, and none did. The government abandoned Rome in such a panic that it left the treasury behind, and at Corfinium Caesar took the first opposing army whole and then let everyone go, commanders included, with their money. That set the tone for the whole war. Clementia, mercy, was a policy, advertised as the opposite of Sulla's way, with no proscription lists and no confiscations, and it worked well enough that Italy didn't fight him.

In March Caesar reached Brundisium and tried to bottle up the harbor with a mole, a causeway built out into the water, but Pompey slipped past and ferried his forces across to Greece. It made strategic sense, because the East was Pompey's world of clients, full of his money and his fleets and of kings who owed him their thrones, and Sulla had shown that a general could lose Italy and come back with the East behind him. The politics were ruinous all the same. The Republic's champion had left the Republic's homeland to its invader, and sixty days had settled Italy without a single pitched battle. When Caesar entered Rome a few weeks later and a tribune barred him from the treasury, he brushed the veto aside and took the gold, although his declared cause was the sanctity of the tribunes. The mask of legality was thin, and he wore it anyway, summoning what was left of the Senate and insisting on the proper forms.`,
    whyItMatters: `The Rubicon squeezes the structural failure of the Republic into one act. Look at the incentives. For Caesar, laying down his command meant prosecution and exile, and keeping it meant war, with a veteran army that was personally his. The constitution itself had arranged those choices. The Senate had made compromise impossible and the courts had made retirement fatal, while the legions' loyalty followed whoever paid them. Sulla's march had shown the way, and what happened to Sulla afterward showed that it could be made legal later. You don't have to think Caesar uniquely wicked to explain any of this. One amendment and one precedent at a time, Rome had built a system in which the rational move for its most successful servant was to invade it.`,
    misconception: {
      claim: 'Caesar broke the law by conquering Gaul without authorization.',
      correction:
        "It's a natural reading, since his aggression went well beyond his mandate and outraged his opponents, but the Gallic command itself was legally granted, by the Lex Vatinia and an addition from the Senate, and then extended. The act that made Caesar an outlaw was crossing the Rubicon into Italy under arms in 49.",
    },
    control: {},
    markers: [{ type: 'political', label: 'Rubicon', at: [12.4, 44.09] }],
    sources: [
      { author: 'Suetonius', work: 'Divus Julius', note: 'The scene on the riverbank is drama written 170 years later, and even which stream it was is disputed.' },
      { author: 'Caesar', work: 'Bellum Civile', note: "Caesar's own narrative never mentions the Rubicon at all. The one illegal step is missing from the account of the man who took it." },
      { author: 'Plutarch', work: 'Life of Caesar' },
    ],
    connects: ['standoff-50bce', 'sulla-march-88bce', 'marius-reform-107bce', 'alesia-52bce'],
  },
  {
    id: 'ilerda-49bce',
    year: -49,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Ilerda',
    headline:
      "Caesar destroys Pompey's Spanish armies almost without a battle, using maneuver, thirst and the promise that it is safe to surrender to him.",
    tags: ['military'],
    body: `With Pompey gone across the Adriatic, Caesar turned west, saying (we have the line from his own partisans) that he was off to fight an army without a general, and would then deal with a general without an army. Pompey's legates Afranius and Petreius held five legions in northeastern Spain, around the town of Ilerda. Caesar beat them almost without fighting. He outmaneuvered them, survived a flood that cut his own supply lines, and then stripped the countryside and blocked their retreat until thirst and desertion had done the work of a battle. Partway through, the two armies simply started fraternizing, with soldiers wandering between the camps looking for friends, until Petreius put a stop to it by executing the Caesarians caught in his lines. When the surrender came, Caesar killed no one. He sent the rank and file home and took the willing into his own legions.

That same season his officers took Massilia by siege, and Further Spain changed sides without a fight. Within a year of the Rubicon, Caesar held Italy, Gaul and Spain, the whole western Mediterranean. The almost bloodless Spanish campaign was his best advertisement, competence and clemency set against a party that was promising proscriptions.`,
    whyItMatters: `Ilerda showed that a civil war could be won with logistics and mercy instead of massacre, and the discovery was a weapon in itself. Every soldier Caesar released walked home as living proof that surrender was survivable, and that dissolved enemy armies before any battle could happen. It also took away Pompey's oldest recruiting ground, since his Spanish clients dated back to the Sertorian war, and it made sure the decisive campaign of 48 would be fought on a single front, on ground Caesar chose.`,
    control: {},
    markers: [{ type: 'battle', label: 'Ilerda', at: [0.62, 41.62] }],
    sources: [
      { author: 'Caesar', work: 'Bellum Civile 1', note: "The only detailed account is the winner's own, and the theme of clemency is as much its argument as its record." },
      { author: 'Appian', work: 'Civil Wars 2' },
    ],
    connects: ['rubicon-49bce', 'sertorius-80bce'],
  },
  {
    id: 'pharsalus-48bce',
    year: -48,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Dyrrhachium, Pharsalus, and a Beach in Egypt',
    headline:
      "Beaten at Dyrrhachium, Caesar destroys Pompey's great army at Pharsalus, and Pompey is murdered by his own clients as he comes ashore in Egypt.",
    tags: ['military'],
    body: `Caesar crossed the Adriatic in midwinter through Pompey's blockade, gambled on besieging a larger army at Dyrrhachium, and lost, so badly that he remarked the enemy would have won the war that day if their commander had known how to win. Pompey didn't follow it up. Weeks later, on 9 August 48, the armies met on a plain in Thessaly near Pharsalus. Pompey had some forty-five thousand men and a mass of cavalry under Labienus, and Caesar had barely half that number, all veterans. Pompey's plan was orthodox and good, to swamp Caesar's right with seven thousand horsemen. But Caesar had hidden a fourth line of cohorts behind his own, with orders to hold on to their javelins and use them as spears, thrusting at the riders' faces. The young aristocratic cavalry broke, the exposed flank was rolled up, and by evening Caesar's men were in Pompey's camp, among the dinner services laid out for a victory. Looking over the Roman dead, Caesar said, "They would have it so," and added that after all he had done, he would have been condemned if he hadn't turned to his army. The line comes from Asinius Pollio, who heard it.

Pompey rode off the field before the end and made for Egypt, whose boy-king owed his throne to Pompey's patronage. The king's regents worked it out the way clients do. A defeated patron is a liability, and the winner was on his way. As Pompey's boat ran in to the beach at Pelusium, the day before his fifty-eighth birthday, a Roman officer who had once served under him stabbed him, while his wife and son watched from the ship. The head was kept for Caesar, who wept at the sight of it, or put on a show of weeping. The scene reaches us through his own partisans.`,
    whyItMatters: `Pharsalus ended any chance of a restored Pompeian republic, and the beach at Pelusium showed how little gratitude had to do with the system of client kings. It ran on a constant reckoning of Roman power, updated the moment the news arrived. From here on the war was Caesar against the remnants, and the big political question changed. It was clear by now who would win. The open question was what the winner would be. Rome spent the next four years discovering that nobody, Caesar included, had an answer, and the Ides of March is what an unanswered question looks like.`,
    control: {},
    markers: [{ type: 'battle', label: 'Pharsalus', at: [22.38, 39.3] }],
    sources: [
      { author: 'Caesar', work: 'Bellum Civile 3', note: 'Advocacy from start to finish, and Dyrrhachium gets remarkably little space.' },
      { author: 'Plutarch', work: 'Life of Pompey', note: "Plutarch shapes the murder as a tragedy, with the family looking on. It's moving, and we have no way to check it." },
    ],
    connects: ['rubicon-49bce', 'ilerda-49bce', 'pompey-east-66bce'],
  },
  {
    id: 'alexandrian-war-48bce',
    year: -48,
    yearEnd: -47,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Alexandrian War and Cleopatra',
    headline:
      "Handed Pompey's head, Caesar stays on in Alexandria, backs Cleopatra in the Ptolemaic civil war, survives a six-month siege, and leaves behind a client queen and a son.",
    tags: ['military'],
    body: `Caesar reached Alexandria a few days behind Pompey, with four thousand men, and was presented with his rival's head. Instead of leaving, he stayed, to collect old Ptolemaic debts and to arbitrate the dynasty's civil war between the boy-king Ptolemy XIII and his sister Cleopatra. Cleopatra had herself smuggled through the siege lines to reach him, hidden in bedding. Plutarch says it was a laundry sack, and the rolled-up carpet is a later decoration. Caesar backed her claim, and the king's faction and the Alexandrian mob penned him into the palace quarter for six months of street fighting. During the fighting a fire spread from the harbor and burned part of the great Library's stock of books in the dockside warehouses, and at one point Caesar had to swim for his life in the harbor. A relief army from the east broke the siege in 47. Ptolemy XIII drowned in the Nile, and Caesar installed Cleopatra, with a younger brother as nominal co-ruler, before sailing off after a Nile cruise that scandalized Rome. In June 47 she bore a son, Ptolemy Caesar, whom the Alexandrians called Caesarion.

Egypt was pointedly left unannexed, and Caesar even gave the dynasty back Cyprus, which Rome had taken from it ten years before. Egypt was the richest prize in the Mediterranean, and that was exactly the problem, because any senator sent to govern its grain and treasure would instantly become a rival. A client queen bound to Caesar was safer than a Roman governor, and Augustus later came to the same judgment in his own way.`,
    whyItMatters: `Two long fuses are lit here. Egypt's wealth enters the arithmetic of Rome's civil wars as a private resource, one man's to use, and that calculation runs straight to Antony, Actium and annexation. Then there is Caesarion. A son of Caesar's body would one day stand against a son of Caesar's name, and the boy's execution in 30 BCE finishes the sum that starts here. For all its romance, the Alexandrian episode is where Rome discovered that whoever held Egypt held a private empire.`,
    misconception: {
      claim: 'Cleopatra was an Egyptian queen.',
      correction:
        "She ruled Egypt, so it's an easy assumption, but she was a Macedonian Greek, the last of the Ptolemies, the dynasty founded by Alexander's general three centuries earlier. Plutarch says she was the first of her line to bother learning the Egyptian language. Her pharaonic imagery was statecraft.",
    },
    // Cyprus to the royal house late in 48 (Dio 42.35.5). Cleopatra's governor holds it in 43 (Appian,
    // Civil Wars 4.61), a freedman of Antony's choosing for a while about 39 (Dio 48.40.6), and she again after
    control: { aegyptus: 'client', cyprus: 'client' },
    sources: [
      { author: 'Plutarch', work: 'Life of Caesar', note: "The smuggling story is irresistible, and there's no way to check it." },
      { author: 'Unknown officer', work: 'Bellum Alexandrinum', note: "A continuation of Caesar's commentaries by someone on his staff. It's partisan, but it is an eyewitness record of the war." },
      { author: 'Cassius Dio', work: 'Roman History 42', note: 'Our source for the return of Cyprus. He puts it down to fear of the Alexandrians, and he was writing more than two centuries later.' },
    ],
    connects: ['pharsalus-48bce', 'pompey-east-66bce', 'alexandria-331bce', 'library-alexandria-285bce'],
  },
  {
    id: 'zela-47bce',
    year: -47,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Zela: Veni, Vidi, Vici',
    headline:
      'Caesar destroys the son of Mithridates in a few hours and sums up the whole war in three words.',
    tags: ['military'],
    body: `While Caesar was pinned down in Alexandria, Pharnaces II, son of Mithridates the Great, came down from his Crimean kingdom to take back his father's Pontus. He crushed a Roman army at Nicopolis and mutilated the Roman prisoners. In August 47 Caesar met him at Zela, in the same hills where Mithridates had slaughtered a Roman army a generation before. According to Suetonius, the campaign was over within five days of Caesar's arrival, and the battle within four hours of sighting the enemy. Pharnaces attacked uphill, scythed chariots against entrenched veterans, and by midday his army had ceased to exist. He fled, and within the year he was dead at the hands of a rebellious governor.

Plutarch says Caesar reported the victory in a letter to a friend in Rome with three words, veni, vidi, vici, "I came, I saw, I conquered," and the same words were later carried on placards in the Pontic triumph of 46. They were wit, and they were policy too. Pompey had spent years, and a career's worth of glory, subduing Mithridates, and Caesar's dispatch said, more or less, that what had taken the great Pompey a decade had taken him a morning.`,
    whyItMatters: `Zela closed the Mithridatic account for good, and it also gave Rome a new way of announcing victory. A war reported as a personal epigram, with the state nowhere in the sentence and three first-person verbs with no subject but the commander, is the imperial voice arriving early. Set veni, vidi, vici beside the Republic's old formula of commander, Senate and people, and the gap between them measures how far military glory had become one man's private property.`,
    control: {},
    markers: [{ type: 'battle', label: 'Zela', at: [35.88, 40.3] }],
    sources: [
      { author: 'Suetonius', work: 'Divus Julius', note: 'Suetonius puts the three words on placards in the triumph. The phrase may have been coined after the battle it sums up.' },
      { author: 'Plutarch', work: 'Life of Caesar' },
    ],
    connects: ['pompey-east-66bce', 'mithridates-88bce', 'alexandrian-war-48bce'],
  },
  {
    id: 'thapsus-cato-46bce',
    year: -46,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Thapsus, and Cato at Utica',
    headline:
      'Caesar destroys the republican army in Africa, and Cato, refusing even to be pardoned, kills himself at Utica and gives the dead Republic its martyr.',
    tags: ['military', 'constitutional'],
    body: `The republican cause regrouped in Africa. Metellus Scipio had ten legions, King Juba of Numidia had his own army and his war elephants, the defector Labienus was there, and Cato held the city of Utica. In April 46 Caesar brought them to battle at Thapsus. His slingers and archers panicked the elephants, which trampled back through their own lines (the Fifth Legion took the elephant as its emblem for standing against the charge), and the battle became a rout and then a massacre. Caesar's soldiers were hardened past the point of obeying orders. They butchered perhaps ten thousand men, many of them trying to surrender, and even cut down a few officers on their own side whom they suspected of going soft. The clemency of Ilerda was fraying. Scipio died at sea, and Juba died in a suicide pact, fighting a duel with a Roman companion. Numidia was annexed as the province of Africa Nova, and its first governor was the historian Sallust, who plundered it thoroughly.

Cato, in command at Utica, refused the one thing Caesar was still offering, a pardon. To accept Caesar's mercy would have meant admitting that Caesar had the right to grant it. He spent his last evening at dinner arguing over Stoic paradoxes, read Plato's dialogue on the soul, slept, and stabbed himself before dawn. His household found him still alive, and a physician stitched up the wound. He waited, and then tore it open with his hands. When Caesar arrived he said, "Cato, I begrudge you your death, as you begrudged me the saving of your life."

The pamphlet war began at once. Cicero published a eulogy called Cato, and Caesar answered with an Anticato, arguing with a ghost and losing. Under the emperors Cato became the great example of republican virtue, the one it was safe to praise precisely because he was dead.`,
    whyItMatters: `Thapsus won Caesar the war in Africa, but at Utica he lost the argument, and he never got it back. By refusing a pardon, Cato showed what clemency really was, a sovereign's power that turns whoever accepts it into a subject, and he made his own corpse the one position Caesar couldn't capture. The Republic's longest afterlife was this moral one. For centuries, under emperors who ruled everything else, Cato remained the standard by which they could be silently judged. Martyrdom turned out to be the one republican institution Caesar couldn't dissolve.`,
    control: { numidia: 'provincial' },
    sources: [
      { author: 'Plutarch', work: 'Life of Cato the Younger', note: "Hagiography, written by a Platonist. The deathbed is staged as a philosophical passion play, and it's best read as one." },
      { author: 'Unknown officer', work: 'Bellum Africum', note: "A Caesarian soldier's rough account of the campaign, with no sympathy for the other side." },
    ],
    connects: ['pharsalus-48bce', 'catiline-63bce', 'ilerda-49bce'],
  },
  {
    id: 'calendar-46bce',
    year: -46,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Julian Calendar',
    headline:
      'Caesar stretches 46 BCE to 445 days to repair a calendar the priests had politicized into nonsense, and every date since runs on his clock.',
    tags: ['religious', 'culture'],
    body: `The Roman year was 355 days long, kept roughly in step with the sun by an extra month inserted whenever the pontiffs chose, and the pontiffs were politicians. Intercalation, as this was called, could stretch a friendly consul's term or shorten an enemy's, and in the chaos of the civil wars it had lapsed. By 46 the civic calendar ran some three months ahead of the seasons, with harvest festivals falling in what the sky insisted was spring. Caesar had been pontifex maximus, the chief priest, for seventeen years, and as dictator he could now act on what every pontifex had known. He brought in the Alexandrian astronomer Sosigenes and rebuilt time. The year 46 was stretched to 445 days, with two extra months wedged in (Romans called it the last year of confusion), and from 1 January 45 the year was 365 days long, with one day added every fourth year. With one later trim, it's the calendar every date in this app is written in.

The rollout had some Roman touches. The month Quintilis was renamed Julius, our July, while its namesake was still alive. After his death the priests botched the leap-year rule by counting inclusively, adding a day every third year, and Augustus had to suspend leap years to drain the error away. The leftover eleven minutes a year piled up for sixteen centuries, until Pope Gregory trimmed them in 1582.`,
    whyItMatters: `If you want a small, concrete answer to what a dictatorship was for, and why parts of it were welcomed, the calendar is the best one I know. Rome's competitive politics could never have fixed time, because time itself was a partisan tool, and the reform needed someone with nothing to gain from cheating on the length of a year. It is also the one conquest of Caesar's that never needed a garrison. The empire fell and Latin died in the streets, and still January kept coming.`,
    control: {},
    sources: [
      { author: 'Suetonius', work: 'Divus Julius' },
      { author: 'Macrobius', work: 'Saturnalia', note: 'Our clearest technical account, though it was written some 450 years after the reform.' },
    ],
    connects: ['augury-priesthoods-650bce', 'alexandrian-war-48bce'],
  },
  {
    id: 'munda-45bce',
    year: -45,
    era: 'late-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Munda',
    headline:
      'The last army of the civil war dies in a frontal slog in southern Spain, in a battle Caesar says he fought for his life.',
    tags: ['military'],
    body: `The war's last army gathered in southern Spain around Pompey's sons Gnaeus and Sextus and the defector Labienus. It had thirteen legions, many of them full of men Caesar had already beaten and pardoned once or twice before, which is why nobody expected mercy this time. At Munda, on 17 March 45, there was no room left for maneuver, only a frontal fight uphill, the ugliest of the whole war. The line wavered so badly that the sources describe Caesar grabbing a shield and fighting in the front rank, and he said afterward that he had often fought for victory, but at Munda he had fought for his life. It ended in annihilation, with some thirty thousand dead on the Pompeian side. Labienus was killed on the field, and Gnaeus was hunted down and executed within weeks. Only Sextus escaped, to become the next generation's problem.

Back in Rome, Caesar celebrated a triumph, officially over "Spain." The city wasn't fooled, and didn't like it. His earlier triumphs had worn fig leaves (Gaul, Egypt, Pontus, "Juba's" Africa), and this one celebrated Romans killing Romans, with Pompey's own sons on the other side. Even friendly observers recorded the resentment. After Munda, Caesar had eleven months left to live.`,
    whyItMatters: `Munda ended the fighting and settled nothing else. Total victory removed the last outside check on Caesar, and with it the last excuse for putting off the constitutional question. With no enemy left to define him, somebody had to answer "what is Caesar now?", and the avalanche of honors and the perpetual dictatorship followed within months. Once the battlefield went quiet, the only ways left to oppose him were arguments and daggers.`,
    misconception: {
      claim: 'Caesar came back from Gaul, took over Rome, and that was that.',
      correction:
        "It's often told that way, but between the Rubicon and unchallenged power lie four years of civil war across the whole empire, in Italy, Spain twice, Greece, Egypt, Pontus and Africa. It ended only at Munda in March 45, eleven months before his assassination.",
    },
    control: {},
    markers: [{ type: 'battle', label: 'Munda', at: [-4.55, 37.29] }],
    sources: [
      { author: 'Unknown soldier', work: 'Bellum Hispaniense', note: "An eyewitness account in the roughest Latin to survive from antiquity. It's vivid and partisan, and its author was barely literate." },
      { author: 'Plutarch', work: 'Life of Caesar', note: 'Our source for the remark about fighting for his life, and for the resentment at the triumph.' },
    ],
    connects: ['pharsalus-48bce', 'thapsus-cato-46bce', 'ilerda-49bce'],
  },
  {
    id: 'dictator-perpetuo-44bce',
    year: -44,
    era: 'late-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Dictator Perpetuo',
    headline:
      "The emergency office becomes permanent, a living Roman's face appears on the coins for the first time, and at the Lupercalia Caesar makes a show of refusing a crown.",
    tags: ['constitutional'],
    body: `Early in 44, Caesar's dictatorship, an office that was legal precisely because it ran out, was made perpetual, dictator perpetuo. The mint struck silver bearing his portrait, the first time a living Roman's face had appeared on Rome's coins, where gods and dead ancestors belonged. A Senate competing with itself in servility piled up the honors: a month renamed for him, a statue among the old kings, a gilded chair, his person declared sacrosanct, and a priesthood for his cult with Antony as its priest. These were divine honors trembling on the edge of the explicit. At the Lupercalia festival on 15 February, Antony, consul that year, offered him a royal diadem three times in front of the crowd. The crowd groaned. Caesar refused it, had the refusal entered in the public record, and sent the diadem to Jupiter, the only king in Rome. Whether the scene was a test of opinion, a staged refusal or Antony improvising has been argued from that afternoon to this one.

What Caesar intended is the oldest open question in Roman history, but we know a good deal about what he actually did. He filled magistracies years in advance by naming the men himself. He expanded the Senate to nine hundred with his officers and even Gauls (graffiti joked about senators in trousers asking the way to the Senate House), and he deposed two tribunes who had removed a diadem from his statue. He is reported to have said that Sulla showed himself a political illiterate by resigning the dictatorship, and that the Republic was a name without a body. Elections became ratifications, and the Senate met to find out what it had decided. On top of all this he was about to leave, with his departure for a three-year Parthian war fixed for 18 March, after which Rome would be governed by dispatch from the East.`,
    whyItMatters: `The word perpetuo dissolved the one distinction the Roman constitution had kept through every earlier upheaval, the line between emergency and normal times. Sulla had taken unlimited power and given it back. Caesar took it for good, and in doing so he stripped away a fiction that had held the structure up for four and a half centuries, that the Republic's institutions were only sleeping. The assassination follows from the title as much as from the power. Senators had put up with the substance of one-man rule for years. What told them they couldn't simply wait any longer was the permanence of it, wrapped in royal and divine symbolism and about to become government by a ruler who wasn't even there.`,
    misconception: {
      claim: 'Julius Caesar was the first Roman emperor.',
      correction:
        "Caesar was never emperor, since no such office existed. He was dictator, a republican emergency magistracy whose time limit he removed, and he publicly refused a king's diadem. The imperial system was built a generation later by Augustus, who learned from the Ides to take Caesar's power while avoiding Caesar's titles.",
    },
    control: {},
    sources: [
      { author: 'Suetonius', work: 'Divus Julius', note: 'He lists the honors with hostile relish, and some of them may be senatorial flattery that Caesar never asked for.' },
      { author: 'Cicero', work: 'Philippics 2', note: 'Our fullest account of the Lupercalia, told as an attack on Antony by a witness with a war to win.' },
    ],
    connects: ['munda-45bce', 'sulla-dictator-82bce', 'sulla-resigns-79bce'],
  },
  {
    id: 'assassination-44bce',
    year: -44,
    dateNote: 'March 15',
    era: 'late-republic',
    weight: 3,
    reliability: 'well-attested',
    title: 'The Ides of March',
    headline:
      "Sixty senators kill the dictator at the foot of Pompey's statue, and within days they find they have a tyrant's corpse and no plan for the morning after.",
    tags: ['constitutional'],
    body: `On 15 March 44, at a meeting of the Senate in the Curia attached to Pompey's theater complex, some sixty senators killed the dictator with daggers they had carried in under their togas. Tillius Cimber gave the signal by pulling Caesar's toga down. Casca struck first, a glancing blow, and cried out for his brother, and then the rest crowded in. Caesar took twenty-three wounds and fell at the base of Pompey's statue. Suetonius reports the Greek words "you too, child?" only as a rumor, and "Et tu, Brute" is Shakespeare's line, which no Roman source gives us. The conspirators were led by Brutus and Cassius. Most were Pompeians Caesar had pardoned, and several were his own trusted officers. They marched to the Capitol proclaiming liberty restored, and the city didn't rise to join them. Within days an uneasy compromise gave the assassins an amnesty while confirming every one of Caesar's acts, so the murder was condemned and ratified in a single motion. Within a week his funeral had raised a mob that burned the body in the Forum, and firebrands drove the liberators out of Rome.

The plot brought together men Caesar had pardoned and men he had disappointed, and what set it off was the calendar as much as the crown. Caesar was leaving for Parthia on 18 March, and after that he would be out of reach for years, governing Rome by dispatch. The famous warnings (the soothsayer Spurinna, Calpurnia's dream, the sacrifices gone wrong) are dramatic scaffolding put up by the sources, but they do preserve something real, which is that the conspiracy leaked and only haste saved it. It was Decimus Brutus, a conspirator Caesar trusted like family, who talked him out of staying home.

Brutus gave the plot its fatal shape, and he did it on principle. He meant this to be the execution of a tyrant, with nothing about it that looked like a coup. Antony was to be left alone (Brutus overruled the proposal to kill him too), no treasury would be seized, no legions summoned, and no part of the machinery of government taken in hand. Underneath it all was an assumption, the most expensive political misjudgment in Roman history, that once the tyrant was dead the res publica would start up again by itself, like a spring released.

The morning after belonged to other men. Antony was consul, alive, and holding Caesar's papers and his war chest. Lepidus had troops on the Tiber island, and tens of thousands of veterans in Italy held land titles that depended on Caesar's acts remaining law. At the funeral, Antony's speech did the rest, along with a wax effigy of the body, raised on a mechanism and turned to show all twenty-three wounds, as Appian describes it. The reading of the will finished the job. Caesar left his gardens to the public and a cash gift to every citizen, and he adopted his eighteen-year-old great-nephew Octavian, who was away across the Adriatic, as his son. Cicero, who had applauded the killing, wrote its epitaph within weeks. It had been done, he said, with the courage of men and the planning of children.`,
    whyItMatters: `The assassination is the strongest evidence Roman history offers that a structural problem can't be solved by treating it as a personal one. The conspirators believed autocracy came down to one man's ambition. By 44 it was a structure: client armies tied to their paymasters since Marius, the Sullan precedent for marching on the city, veterans owed land that only an autocrat could deliver, provinces working as private power bases, and a capital bound to its patrons by grain and games. Killing the man left the structure standing and only advertised the vacancy. Thirteen more years of civil war produced a better autocrat, Augustus, who studied the corpse and took the power without the title. Remove a tyrant without changing the incentives that produced him, and you have scheduled the next one.`,
    misconception: {
      claim: 'By 44 BCE the Senate and the Republic were long dead anyway, so the assassination changed nothing.',
      correction:
        "The machinery was still running. Caesar was killed at a meeting of a working Senate, in a city with sitting courts and scheduled elections, however managed. The murder mattered enormously, and what it couldn't do was what its authors intended, because the Republic's problem was structural rather than personal.",
    },
    control: {},
    markers: [{ type: 'political', label: 'Rome', at: [12.48, 41.89] }],
    sources: [
      { author: 'Suetonius', work: 'Divus Julius', note: 'His death scene is pieced together from rumors, and Suetonius himself flags them as such.' },
      { author: 'Cicero', work: 'Letters to Atticus', note: 'His reactions as they happened, exultant in March and despairing by April. The verdict on the planning is his.' },
      { author: 'Appian', work: 'Civil Wars 2', note: "The fullest account of the funeral and of the crowd's turn, though it was written two centuries later." },
    ],
    connects: ['dictator-perpetuo-44bce', 'rubicon-49bce', 'sulla-resigns-79bce', 'marius-reform-107bce'],
  },
];
