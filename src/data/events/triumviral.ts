// 44-27 BCE

import type { RomeEvent } from '../../types';

export const TRIUMVIRAL_EVENTS: RomeEvent[] = [
  {
    id: 'caesars-will-44bce',
    year: -44,
    era: 'triumviral',
    weight: 2,
    reliability: 'well-attested',
    title: "Caesar's Will Names a Teenager",
    headline:
      "Caesar's will passes over Antony and adopts an unknown eighteen-year-old great-nephew, leaving him the one name that can out-argue an army.",
    tags: ['succession', 'constitutional'],
    body: `A few days after the Ides, Caesar's will was unsealed and read at Mark Antony's house. Antony was consul, he had been Caesar's cavalry commander, and he was the obvious heir, but the will passed him over. The principal heir was Gaius Octavius, Caesar's great-nephew, a sickly eighteen-year-old whom almost nobody knew, and who was away across the Adriatic at Apollonia with the army assembling for Parthia. The will adopted him as Caesar's son and gave him three-quarters of an enormous estate. It left Caesar's gardens beyond the Tiber to the Roman people and 300 sesterces to every citizen, and, in a detail nobody missed, it listed Decimus Brutus, one of the assassins, among the secondary heirs. Antony, who controlled Caesar's papers and treasure, declined to release the money.

Being adopted in the will made the young man Gaius Julius Caesar, and the name mattered far more than the money. His stepfather advised him to turn it down, warning that a legacy like this would get him killed. Octavius crossed to Italy anyway, took the name, and began paying the dead dictator's bequests himself, out of loans, auctions of his own property, and money that may have been Caesar's war chest. The veterans and the urban plebs, the ordinary people of the city, noticed which of the two claimants was honoring Caesar's promises and which was sitting on the funds.

Nearly everyone misread him. Antony sneered at a boy who owed everything to a name. Cicero planned to use him against Antony and then discard him. The young man, Cicero said in a remark preserved in his correspondence, was to be praised, honored, and removed, a pun on a Latin word that can mean either "raised up" or "done away with." Cicero was dead within two years, and Antony within fifteen.`,
    whyItMatters: `The will turned a private estate into a political weapon. In the Rome Marius had left behind, the things that actually gave a man power were the loyalty of soldiers, the affection of the plebs, and a network of colonies and clients, and all of that was personal property, which can be left to an heir. The Republic had no office anyone could inherit, and as it turned out, the heir didn't need one. Legions would go over to the name Caesar for the next decade and a half, and the constitutional settlements to come were built by the man who owned it. I sometimes think of the civil wars of the next fourteen years as a probate dispute settled with legions.`,
    misconception: {
      claim: "Caesar's will made Octavian his political successor.",
      correction:
        "A will could only pass on property and a name. The dictatorship couldn't be inherited and the Republic had no throne, so what Octavian actually received was money and a claim, and turning the claim into power took fourteen years of civil war. That a claim was enough at all tells you how personal Roman power had already become.",
    },
    control: {},
    sources: [
      {
        author: 'Suetonius',
        work: 'The Deified Augustus',
        note: 'Written about 160 years later by a man with access to the archives. Hostile anecdote and court tradition sit side by side in it, so take each story on its own merits.',
      },
      {
        author: 'Nicolaus of Damascus',
        work: 'Life of Augustus',
        note: "A courtier's work of praise, written under Augustus. It gives us the authorized version of the loyal heir's story.",
      },
      { author: 'Appian', work: 'The Civil Wars' },
    ],
    connects: ['assassination-44bce', 'dictator-perpetuo-44bce', 'alexandrian-war-48bce'],
  },

  {
    id: 'mutina-43bce',
    year: -43,
    era: 'triumviral',
    weight: 1,
    reliability: 'well-attested',
    title: 'Mutina and the March on Rome',
    headline:
      "The Senate arms Caesar's teenage heir against Antony, both consuls die in the victory, and the heir marches eight legions on Rome and comes away consul at nineteen.",
    tags: ['military', 'constitutional'],
    body: `By early 43 the Senate had declared war on Antony in all but name, spurred on by the Philippics, Cicero's speeches attacking him. Antony was besieging Decimus Brutus, one of Caesar's assassins, at Mutina to wrest Cisalpine Gaul from him. Both consuls, Hirtius and Pansa, marched north, and the Senate made Octavian's private army of Caesarian veterans legal by giving the nineteen-year-old a command with the rank of propraetor. In two battles that April Antony was beaten and driven over the Alps, but both consuls were dead, Hirtius in the fighting and Pansa of his wounds. That left Octavian in northern Italy in effective command of eight legions, the only army the Republic had.

Then the Senate made every mistake it could. It gave honors and the supreme command to Decimus, who had helped kill Octavian's adoptive father. It trimmed the bounties promised to Octavian's soldiers, and it pointedly left the young man himself out. Octavian sent four hundred centurions to Rome to ask for the consulship for him, and when the Senate refused, one of them showed the senators the hilt of his sword and said this would do it if they would not. Octavian marched, took the city without a blow, and on 19 August was elected consul at nineteen, alongside his cousin Quintus Pedius. A law of Pedius condemned Caesar's assassins in their absence. Then the new consul went north again, this time to bargain with Antony.`,
    whyItMatters: `The Senate armed Octavian on the theory that legitimacy was the Senate's to grant and to withdraw, and Mutina disproved the theory inside four months. Cicero's plan to praise, honor, and remove the boy assumed the armies belonged to the state. They actually belonged to Caesar's memory, and the boy carried the name. Sulla had marched on Rome over a grievance. Octavian marched with an inheritance, and it was the soldiers, rather than the voters or the senators, who decided which claims to office were real. Every step of the next decade follows from that.`,
    control: {},
    markers: [{ type: 'battle', label: 'Mutina', at: [10.93, 44.65] }],
    sources: [
      {
        author: 'Cicero',
        work: 'Philippics',
        note: "Written at the time, and utterly partisan. The monstrous Antony of the later tradition is largely Cicero's creation, and it soon cost him his head.",
      },
      { author: 'Appian', work: 'The Civil Wars' },
    ],
    connects: ['caesars-will-44bce', 'assassination-44bce', 'sulla-march-88bce'],
  },

  {
    id: 'second-triumvirate-43bce',
    year: -43,
    era: 'triumviral',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Second Triumvirate and the Proscriptions',
    headline:
      'Antony, Octavian, and Lepidus have a five-year dictatorship by committee voted into law, then pay for their forty-three legions by posting the names of two thousand Romans whose lives and property are forfeit.',
    tags: ['constitutional', 'legal'],
    body: `In November 43 Antony, Octavian, and Lepidus met for two days on an island in a river near Bononia, with their legions watching from opposite banks, and carved up the Roman world. On 27 November the tribune Publius Titius carried a law that made them tresviri rei publicae constituendae, "three men for setting the state in order." It was a supreme magistracy for five years. They could legislate without the Senate or the assemblies, appoint magistrates years in advance, and judge without appeal. The First Triumvirate had been a private handshake with no legal existence. This time the constitution itself was amended, in due form, to suspend itself.

Their first act was the proscriptions. Lists went up in the Forum naming some 300 senators and 2,000 equestrians, the wealthy class just below the senators. Anyone listed could be killed and his property seized, and there were rewards for killers and informers, slaves informing on their masters among them. The motive was money as much as vengeance. Forty-three legions needed paying, and confiscation looked like revenue until the auctions flooded the market and prices collapsed. The shortfall brought new taxes, including one on 1,400 rich women, which led in turn to the extraordinary sight of Hortensia arguing the women's case in the Forum, successfully. Many of the proscribed escaped to Sextus Pompey's Sicily. Appian preserves pages of escapes and betrayals, and of wives who saved their husbands or sold them.

The most famous name on the lists was Cicero. He was killed on 7 December as his litter was carried toward the coast, and his head and right hand, the hand that had written the Philippics, were nailed to the Rostra, the speakers' platform he had so often spoken from. Later tradition made Antony the butcher of the proscriptions and played down Octavian's part. Keep in mind that the blame was sorted out by historians writing under the man who won.`,
    whyItMatters: `What I find most chilling is that it was all legal. Sulla's proscriptions had at least been a dictator's improvisation. The triumvirs got a statute, proposed by a tribune and voted by an assembly, in proper form. Every republican institution worked correctly, this once, to abolish republican government, which shows that constitutional forms don't defend themselves once the incentives beneath them have turned upside down. It also meant Octavian's power was never again technically illegal. From the lex Titia onward he could nearly always point to a lawful office, and that is exactly what would make his later claim to have restored the Republic so hard to refute, and so hollow.`,
    misconception: {
      claim: 'The triumvirates were backroom alliances between three powerful men.',
      correction:
        "That's a fair description of the First Triumvirate, which was a private bargain with no legal standing. The Second was a formal magistracy created by law, with near-absolute power for five years. That difference matters, because it means that by 43 BCE the machinery of the Republic could be run, in due form, to end the Republic.",
    },
    control: {},
    sources: [
      {
        author: 'Appian',
        work: 'The Civil Wars',
        note: 'Our fullest account of the proscriptions, though written two centuries later. The vivid escape stories may owe as much to literature as to the record.',
      },
      { author: 'Plutarch', work: 'Life of Cicero' },
      {
        author: 'Ronald Syme',
        work: 'The Roman Revolution',
        note: 'Reads the triumvirate as a party seizing the state. That analysis was shaped by watching the dictatorships of the 1930s, and it is an interpretation in its own right.',
      },
    ],
    connects: ['mutina-43bce', 'triumvirate-60bce', 'sulla-dictator-82bce'],
  },

  {
    id: 'philippi-42bce',
    year: -42,
    era: 'triumviral',
    weight: 2,
    reliability: 'well-attested',
    title: 'Philippi',
    headline:
      "Antony destroys the Republic's last army in two battles in Macedonia, while a sick and absent Octavian contributes a lost camp.",
    tags: ['military'],
    body: `In the autumn of 42 the war reached the Via Egnatia, the great Roman road across the Balkans. Brutus and Cassius had spent two years squeezing the eastern provinces. Rhodes was sacked, and the Lycian city of Xanthus destroyed itself rather than give in. They brought perhaps nineteen legions to a fortified position at Philippi in Macedonia, and Antony and Octavian brought as many against them, perhaps 200,000 men in all. It was the largest battle Romans ever fought against Romans, and it was decided by two engagements three weeks apart. In the first, Brutus's wing broke through and plundered Octavian's camp while Antony stormed Cassius's lines. Octavian himself was ill and absent, hiding in the marshes; his own memoirs claimed a friend's dream had warned him. Cassius, wrongly convinced that the whole day was lost, had his freedman kill him. In the second battle, on 23 October, Brutus's officers forced a fight he didn't want. His army broke, and he fell on his sword.

The aftermath showed the difference between the two winners. Antony laid his scarlet cloak over Brutus's body. Octavian, if we believe the hostile tradition, sent Brutus's head to Rome to be thrown at Caesar's statue, and told prisoners who begged for burial that the carrion birds would see to it. He had won nothing on the field, and the soldiers knew it. In the division of the spoils Antony took the rich East, with Parthia to avenge and tribute to raise. Octavian got Italy, and with it the job everyone dreaded, confiscating land in eighteen designated Italian towns to settle tens of thousands of discharged veterans.

One object catches the contradiction in the cause. Brutus paid his troops with a silver denarius showing daggers and the cap of liberty, and on the other face, his own portrait, which was just the kind of living ruler's vanity that had damned Caesar. The republican army fought for pay and land like everyone else's, so its coins had to advertise both the tyrant-killing and the paymaster.`,
    whyItMatters: `After Philippi, no Roman army would fight for the Republic as an idea again. The legions on both sides were Caesarian in origin and fought for pay, and once the tyrannicides' cause died along with its cash, no force anywhere fought for the old constitution. Then the division of the spoils set the shape of the final war, and it favored the man who seemed to have lost. Antony took the wealth. Octavian took on the hatred that came with confiscating land in Italy, and with it he got the land, the veterans, the recruiting grounds, and the stage on which Roman legitimacy was performed. The hated job turned out to be the prize.`,
    misconception: {
      claim: 'Augustus was a great general who conquered his way to power.',
      correction:
        "Octavian's record on the battlefield was poor. At Philippi he was ill and absent and lost his camp; Antony won the actual fighting, and Octavian's later wars were won by Agrippa. His genius was political: picking lieutenants, choosing his moments, and controlling the story afterward.",
    },
    control: {},
    markers: [{ type: 'battle', label: 'Philippi', at: [24.29, 41.01] }],
    sources: [
      { author: 'Appian', work: 'The Civil Wars' },
      {
        author: 'Plutarch',
        work: 'Life of Brutus',
        note: 'The tradition made Brutus a martyr for philosophy, and the nobility of his death scene is as much literature as record.',
      },
      {
        author: 'Suetonius',
        work: 'The Deified Augustus',
        note: 'The source of the stories of cruelty after the battle, drawn from pamphlets hostile to Octavian. They may be true, invented, or a bit of both.',
      },
    ],
    connects: ['assassination-44bce', 'second-triumvirate-43bce', 'pharsalus-48bce'],
  },

  {
    id: 'perusine-brundisium-41bce',
    year: -41,
    yearEnd: -40,
    era: 'triumviral',
    weight: 1,
    reliability: 'well-attested',
    title: 'Perusia Burns; Brundisium Divides the World',
    headline:
      "Antony's wife and brother go to war with Octavian over the veteran confiscations, Perusia starves and burns, and the armies force a peace sealed by marrying Antony to Octavia.",
    tags: ['military', 'social'],
    body: `Settling the veterans of Philippi meant evicting Italian smallholders by the town-full, and the evicted had champions. Antony's brother Lucius, consul for 41, and Antony's wife Fulvia raised an army between them, partly on behalf of the dispossessed and mostly against Octavian's grip on Italy. Octavian and Agrippa penned Lucius inside the old Etruscan hill town of Perusia through the winter. Archaeology gives us the mood of the siege. Lead sling bullets survive, inscribed with obscene messages addressed to Fulvia and to Octavian's backside. The town starved, surrendered in February 40, and burned. Lucius was spared and shipped off to a Spanish command, while Fulvia fled east and died. There is a darker story, that three hundred captured senators and equestrians were slaughtered at an altar of the Deified Julius on the Ides of March. It was doubted even in antiquity, but the fact that people told it shows what they believed Octavian capable of.

When Antony landed at Brundisium that autumn, the confrontation fizzled out. The legions on both sides refused to fight each other, and negotiators built the Treaty of Brundisium instead. The world was split at Scodra in Illyricum, with Antony taking the East, Octavian the West, and Lepidus tolerated in Africa, and the bargain was sealed by marrying Antony, who had just been widowed, to Octavian's sister Octavia. Poets hailed a new golden age, and it lasted about as long as such things usually do.`,
    whyItMatters: `Brundisium shows where power had really moved. The triumvirs wanted a war, and their own soldiers vetoed it, because Caesarian veterans would not kill Caesarian veterans while the pay and pensions kept flowing. Perusia shows why the veto held. Italy hated the confiscations, but that hatred couldn't turn into resistance, because the only armed men in Italy were the ones who had gained from them. Octavian took the blame and kept the asset, so when the last war came he would hold Italy's manpower, its oaths, and its grievances all at once.`,
    control: {},
    markers: [{ type: 'siege', label: 'Perusia', at: [12.39, 43.11] }],
    sources: [
      { author: 'Appian', work: 'The Civil Wars' },
      {
        author: 'Suetonius',
        work: 'The Deified Augustus',
        note: "Tells the altar-sacrifice story with visible hesitation. Atrocity stories attached themselves to Octavian's early career and were never fully sorted from fact.",
      },
    ],
    connects: ['philippi-42bce', 'second-triumvirate-43bce'],
  },

  {
    id: 'virgil-program-38bce',
    year: -38,
    dateNote: 'c.',
    era: 'triumviral',
    weight: 1,
    reliability: 'well-attested',
    title: 'Poets for the Coming Regime',
    headline:
      'Maecenas gathers a generation of poets scarred by the confiscations and the civil wars, and their workshop will write what Rome remembers about itself.',
    tags: ['culture'],
    body: `While the triumvirs fought, Octavian's friend Maecenas began collecting poets. He was a knight of Etruscan descent who never held office and never needed to. Virgil, whose family's land near Mantua lay inside the confiscation zone after Philippi or dangerously close to it, published the Eclogues around 39–38 and joined the circle. Through Virgil came Horace, who had fought for Brutus at Philippi as a young officer and come home to a confiscated farm and a clerk's desk. Maecenas gave Horace a Sabine estate and gave Virgil his protection, and he never asked for anything as crude as dictation in return. What held them together was patronage, the oldest Roman social bond, the tie of patron and client, stretched to cover literature at the very moment when literature would decide what the wars had meant.

You can feel the era inside the poems. The first Eclogue is a conversation between two herdsmen, one saved by a godlike young man in Rome, the other driven off his land into exile, so the confiscations are seen from both ends at once. The grief is real, and so is the gratitude, and the tension between them never resolves. Over the next two decades this circle would produce the Georgics and the Aeneid, and the regime that came out of the wars would be the first in Roman history with a curated literature.`,
    whyItMatters: `Octavian understood earlier than any of his rivals that a regime resting on ambiguous constitutional forms needs poets even more than a dynasty needs genealogists. The law couldn't say that the new order was ancient, fated, and pious, but epic could. The Aeneid would do for the Principate what no statute managed, giving one family's ascendancy the feel of destiny. The deeper consequence is ours, because when the modern world remembers Rome it largely remembers the version this workshop made. That's why the era's propaganda problem is built into the sources themselves.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    sources: [
      {
        author: 'Virgil',
        work: 'Eclogues',
        note: 'Eclogue 1 puts the confiscations on stage directly, holding the program and its human cost in a single poem.',
      },
      {
        author: 'Ronald Syme',
        work: 'The Roman Revolution',
        note: 'Reads the poets as instruments in an organization of opinion. Most Virgil scholars find more independence in the verse than Syme allowed, and more grief.',
      },
    ],
    connects: ['perusine-brundisium-41bce', 'philippi-42bce', 'cicero-thought-55bce', 'homer-750bce'],
  },

  {
    id: 'sextus-pompey-39bce',
    year: -39,
    yearEnd: -36,
    era: 'triumviral',
    weight: 1,
    reliability: 'well-attested',
    title: 'Sextus Pompey Starves Rome',
    headline:
      "Pompey's surviving son turns Sicily into a naval state and chokes the grain routes until the triumvirs come to dinner on his flagship.",
    tags: ['military', 'economic'],
    body: `Sextus Pompeius, the younger son of Pompey the Great and a survivor of Munda, had built a state out of the wreckage of the Republic. It rested on a great fleet based on Sicily, manned by his father's clients, republican die-hards, refugees from the proscriptions, and escaped slaves, and he held Sardinia and Corsica as well. Controlling the western sea lanes, he cut off the grain shipments, and Rome went hungry. When new taxes came on top of the hunger, rioters stoned Octavian in the Forum. In 39 the triumvirs had to negotiate. The Pact of Misenum confirmed Sextus in Sicily, Sardinia, Corsica, and the Peloponnese, promised him a consulship, and let the surviving proscribed come home. At the dinner to celebrate, aboard his flagship, his admiral Menodorus whispered an offer to cut the anchor cables and make him master of the world. Sextus answered that Menodorus should have done it without asking.

The peace barely lasted a year. Octavian's propaganda painted Sextus as a pirate chief at the head of a slave rabble. Set the slur aside and what remains is the last power in the West that wasn't Caesarian, the heir to Pompey's name, his clients, and his instincts for the sea. With some help from the weather, Sextus's fleets wrecked Octavian's first two attempts against him, and he held Rome's bread supply hostage for most of a decade.`,
    whyItMatters: `The blockade taught the coming regime the lesson it held onto longest, that whoever feeds Rome rules Rome. Octavian's later fixations (Egypt annexed and sealed off as his personal possession, the grain supply run by his own equestrian prefect) go straight back to the hungry years when a Pompey with a fleet could set the price of bread inside the capital. The war also created Agrippa's navy and made sea power a priority for the Roman state for the first time since Carthage. The fleet that would win at Actium was built to beat Sextus.`,
    control: { sicilia: 'breakaway', 'sardinia-corsica': 'breakaway' },
    sources: [
      {
        author: 'Appian',
        work: 'The Civil Wars',
        note: "Passes on Octavian's picture of Sextus as a pirate running slaves. The label did its work at the time, and it still distorts the record now.",
      },
      { author: 'Cassius Dio', work: 'Roman History' },
    ],
    connects: ['munda-45bce', 'second-triumvirate-43bce', 'grain-dole-58bce'],
  },

  {
    id: 'naulochus-36bce',
    year: -36,
    era: 'triumviral',
    weight: 1,
    reliability: 'well-attested',
    title: "Naulochus: Agrippa's Victory, Lepidus's Exit",
    headline:
      'Agrippa builds a fleet in an artificial harbor and destroys Sextus Pompey at Naulochus, and then Lepidus grabs Sicily and loses everything to a man who simply walks into his camp.',
    tags: ['military'],
    body: `Beating Sextus Pompey at sea was beyond Octavian, so the job went to Agrippa. Recalled from Gaul, Agrippa spent 37 building a training harbor, Portus Julius, by cutting through the narrow strips of land that separated Lake Avernus and the Lucrine lagoon from the sea. He built heavier ships and drilled the crews to use the harpax, a catapult-fired grappling hook of his own devising. On 3 September 36, off Naulochus on the north coast of Sicily, some 300 ships a side met. The grapples turned a sea battle into infantry fighting on the decks, the kind of fight Romans always won. Sextus escaped east with seventeen ships, and the next year he was executed in Asia by one of Antony's officers.

Lepidus, meanwhile, had landed in Sicily with fourteen legions for the campaign. He took the surrender of Sextus's land forces, claimed the island, and ordered Octavian out. Octavian instead walked into Lepidus's camp with a small escort and the name Caesar. The legions came over to the name, and Lepidus was left begging for his life in a borrowed cloak. He was stripped of the triumvirate, his provinces, and his armies, and kept only the office of pontifex maximus, Rome's chief priest. He lived out more than two decades at Circeii in comfortable, guarded irrelevance.`,
    whyItMatters: `That one month showed two things about the new politics. Competence could be delegated, for a start. Octavian never had to become a general, because Agrippa won the wars and handed over the credit, and no rival had a partnership like it, least of all Antony, who had no Agrippa. And armies now belonged, quite simply, to the name Caesar. Lepidus held an island, twenty-plus legions, and full legal equality, and he lost all of it in an afternoon to an unarmed man with the right name. The triumvirate was now a duumvirate, a partnership of two, and the last war had found its two sides.`,
    control: { sicilia: 'provincial', 'sardinia-corsica': 'provincial' },
    markers: [{ type: 'battle', label: 'Naulochus', at: [15.28, 38.22] }],
    sources: [
      { author: 'Appian', work: 'The Civil Wars' },
      {
        author: 'Velleius Paterculus',
        work: 'Roman History',
        note: "A loyalist officer who wrote history, and his Octavian walks into Lepidus's camp as a hero. It may just as well have been the gamble of a man out of options.",
      },
    ],
    connects: ['sextus-pompey-39bce', 'second-triumvirate-43bce', 'caesars-will-44bce'],
  },

  {
    id: 'antony-parthia-36bce',
    year: -36,
    era: 'triumviral',
    weight: 1,
    reliability: 'well-attested',
    title: "Antony's Parthian War Fails",
    headline:
      'Antony leads perhaps 100,000 men toward Parthia through the Armenian mountains and brings back a frostbitten remnant, in the same year his rival clears the board at sea.',
    tags: ['military'],
    body: `The campaign was meant to avenge Carrhae and crown Antony as the soldier of the age. He took one of the largest armies Rome had ever fielded in the East, sixteen legions with cavalry and allied contingents, perhaps 100,000 men. To avoid the Mesopotamian plain that had been the death of Crassus, he swung north through Armenia toward Media. Then, to move faster, he outran his own siege train, and the Parthians caught it and destroyed it along with the two legions escorting it. Without siege engines the assault on Phraaspa, the Median capital, stalled. The Armenian king Artavasdes read the omens and went home. The retreat began in early winter and became a disaster, twenty-seven days through the mountains with eighteen running battles, thirst, dysentery, and snow. Perhaps 24,000 men died, most of them not in combat. Cleopatra met the survivors on the Syrian coast with money and clothing.

Antony's dispatches announced a success. Rome heard otherwise, and couldn't help noticing that in the same season Octavian and Agrippa had destroyed Sextus Pompey and disarmed Lepidus.`,
    whyItMatters: `Besides killing a great many men, the failure turned the two partners' fortunes around in a single year. Antony's primacy had always rested on his being the proven commander. After 36 that credit was spent, while Octavian had Naulochus to show. Worse, rebuilding a shattered army without begging his rival for Italian recruits left Antony dependent on the one treasury open to him, which was Cleopatra's. Everything that follows comes through the door this dependence opened: the Donations, the marriage politics, and the ease with which the alliance could be painted as un-Roman. As at Carrhae, Parthia was where Roman ambition broke.`,
    control: {},
    spatialFocus: ['armenia', 'media'],
    sources: [
      {
        author: 'Plutarch',
        work: 'Life of Antony',
        note: 'His account of the retreat is powerful, and tragic by design. We have no way to check the casualty figures.',
      },
      { author: 'Cassius Dio', work: 'Roman History' },
    ],
    connects: ['carrhae-53bce', 'perusine-brundisium-41bce'],
  },

  {
    id: 'donations-34bce',
    year: -34,
    era: 'triumviral',
    weight: 2,
    reliability: 'contested',
    title: 'The Donations of Alexandria',
    headline:
      "In a ceremony in Alexandria's gymnasium, Antony hands out eastern thrones to Cleopatra's children and proclaims Caesarion the true son of Caesar.",
    tags: ['succession', 'constitutional'],
    body: `In 34 Antony fought a face-saving campaign and captured the Armenian king who had abandoned him, then paraded him through Alexandria in chains. What Rome heard was that Antony had celebrated a triumph outside Rome. After that he staged a ceremony in the city's gymnasium. He and Cleopatra sat on golden thrones, she dressed as Isis, and Cleopatra was proclaimed Queen of Kings, ruling Egypt and Cyprus jointly with her son Caesarion, who in the same breath was declared the legitimate son of Julius Caesar. Alexander Helios, her elder son by Antony, received Armenia, Media, and Parthia (which no one had conquered). The infant Ptolemy Philadelphus got Syria and Cilicia, and Cleopatra Selene got Cyrenaica. Much of this was territory that Rome governed as provinces, held as client kingdoms, or did not hold at all.

How much of the scene is real is honestly hard to say. Our accounts descend from Octavian's war propaganda, which needed exactly this picture, a Roman commander dissolving into an eastern court and giving Roman lands to a foreign queen's children. Antony's own defense, in his letters and through his allies, treated the arrangements as ordinary client-kingdom administration, ruling through dependent local kings as Rome had done in the East since Pompey, dressed in the ceremony the region expected. Both things can be true. Titles were cheap, and most of the thrones were paper.

The declaration about Caesarion was another matter. Octavian's entire position rested on being Caesar's son by adoption. A recognized son of Caesar's own body, co-ruler of the richest kingdom in the Mediterranean, was a standing counter-claim to the one asset Octavian could not share.`,
    whyItMatters: `The Donations mattered less for what they changed in the East, where client kings were reshuffled all the time, than for what they threatened in Rome. Set against a blood son of Caesar, backed by Egypt's wealth and Rome's greatest living general, Octavian's claim by adoption suddenly looked like the weaker Caesarism. That's why the propaganda war now escalated toward annihilation, and why, in 30, Caesarion could not be allowed to live. The ceremony also handed Octavian a war he could sell. After two decades of Romans killing Romans, he could at last frame the coming fight as Rome against a foreign queen, and that framing would carry him through Actium.`,
    misconception: {
      claim: 'Cleopatra was an Egyptian queen.',
      correction:
        "She ruled Egypt, but by descent she was Macedonian Greek, the last of the Ptolemies, the dynasty founded by one of Alexander's generals three centuries earlier. She was reportedly the first of her line even to learn the Egyptian language, and presenting herself as Isis was statecraft aimed at her subjects rather than a statement about her ancestry.",
    },
    control: { aegyptus: 'rival-hellenistic', cyprus: 'rival-hellenistic' },
    sources: [
      {
        author: 'Plutarch',
        work: 'Life of Antony',
        note: "Written about 130 years later, from sources shaped by Octavian's wartime propaganda.",
      },
      { author: 'Cassius Dio', work: 'Roman History' },
      {
        author: 'Adrian Goldsworthy',
        work: 'Antony and Cleopatra',
        note: 'Argues that much of the ceremony was routine client-kingdom administration, blown up by hostile reporting into an eastern coronation.',
      },
    ],
    connects: ['antony-parthia-36bce', 'alexandrian-war-48bce', 'caesars-will-44bce'],
  },

  {
    id: 'will-seized-32bce',
    year: -32,
    era: 'triumviral',
    weight: 1,
    reliability: 'contested',
    title: "Antony's Will and a War on Cleopatra",
    headline:
      "Octavian seizes Antony's will from the Vestal Virgins, reads the worst of it to the Senate, and declares war with an archaic ritual against Cleopatra alone.",
    tags: ['constitutional', 'religious'],
    body: `By 32 the triumvirate's legal term had lapsed, and legitimacy was up for grabs. Both consuls and some 300 senators left Rome to join Antony, who now formally divorced Octavia. Then two of Antony's senior men defected the other way and told Octavian where Antony's will was kept. It was deposited with the Vestal Virgins, who refused to give it up. Octavian took it by force, which was plain sacrilege, and read selections to the Senate: Caesarion affirmed as Caesar's true son, vast legacies to Cleopatra's children, and instructions that Antony be buried beside Cleopatra in Alexandria. We can't know whether the document was genuine, doctored, or honestly read, and doubts were raised even in antiquity. But the burial clause did its work. Rome could now believe that Antony had stopped being Roman.

What followed was carefully staged. Italy and the western provinces swore a personal oath of loyalty to Octavian ("of its own free will," his memoir insisted). War was declared by the old fetial rite, revived for the occasion, with a spear hurled into a symbolic patch of enemy ground before the temple of Bellona, and it was declared against Cleopatra alone. Antony was stripped of his place as consul-designate but was not named an enemy at all.`,
    whyItMatters: `I think the shape of the declaration is the cleverest thing here. A third round of Roman-on-Roman war in one generation was impossible to sell, so Octavian sold a national crusade against an eastern queen instead. Every war-weary Italian could join the winning side without killing fellow citizens, and Antony's supporters could change sides without technically committing treason. Octavian got the civil war he needed without ever legally fighting one, and the oath of 32 gave his position, which had no basis in the constitution, a personal, Italy-wide foundation that outlasted the war. Rebuilding power at home on an emergency abroad is a technique people have studied ever since.`,
    control: {},
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: "Reports the will's contents as Octavian published them. No independent text survives, so we can't rule out forgery or selective reading.",
      },
      { author: 'Plutarch', work: 'Life of Antony' },
      {
        author: 'Augustus',
        work: 'Res Gestae',
        note: "The winner's own memorial, which says all Italy swore the oath 'of its own free will.' The phrase protests a little too much.",
      },
    ],
    connects: ['donations-34bce', 'caesars-will-44bce', 'perusine-brundisium-41bce'],
  },

  {
    id: 'actium-31bce',
    year: -31,
    era: 'triumviral',
    weight: 3,
    reliability: 'contested',
    title: 'Actium',
    headline:
      'The last war of the Republic is decided less by the confused naval action at Actium than by the desertions before it and the story told after it.',
    tags: ['military'],
    body: `On 2 September 31 BCE, at the mouth of the Ambracian Gulf in western Greece, Antony's fleet tried to break out of a blockade that had been strangling it all summer. Cleopatra's squadron ran the gap with the war treasury and made for Egypt, and Antony followed with a fraction of his ships. The rest turned back and surrendered, and the land army he left behind, nineteen legions, gave up within days without a battle. The fighting itself was modest and one-sided, but politically Actium settled everything. The last force that could oppose Octavian dissolved, Egypt fell within a year, and Antony and Cleopatra were dead. Rome would remember it as the battle that founded a new age, and we should be honest from the start that nearly everything we know about it comes from the winner.

Antony had lost the battle before it was fought. In the spring Agrippa seized Antony's supply stations along the Greek coast while Octavian took up position north of the gulf, and all summer Antony's forces sat bottled up in a malarial anchorage. They suffered hunger and fever, and a steady bleed of desertions, client kings first and then Romans. One was his most senior ex-consul, who rowed over to the enemy while dying of fever (Antony sent his baggage after him). Another was the officer Dellius, who defected carrying the battle plans. By September Antony had burned the ships he could no longer crew.

Of the action itself we have only the outline, and the numbers are disputed. Antony's remaining fleet of heavier ships came out in line, and Agrippa's lighter and more numerous vessels stretched them. In the afternoon, when the sea breeze rose, Cleopatra's sixty ships under sail cut through the center and ran south. The sails give it away, because fleets that expected to stand and fight didn't carry them into battle, so the flight must have been planned. Antony transferred from his flagship to a smaller vessel and followed with a few dozen ships. The famous version, in which a besotted general chases his panicking queen and abandons his men, is the Augustan version. The sober reading is that this was a breakout attempted from a lost position, and it partly succeeded. The treasury escaped, and everything else was forfeit.

Then Octavian set about building the story, in stone as well as in words. He founded a Victory City, Nicopolis, on the site of his camp, with games, and a monument above it displayed the bronze rams of captured warships. You can still measure its empty sockets today, the physical residue of a propaganda program. Virgil set the battle on the shield of Aeneas, with Augustus, the Senate, the people, and the great gods of Rome on one side, and barbaric wealth, an Egyptian consort, and barking Anubis on the other. Horace's ode on Cleopatra calls her a fatal monster, then grants her a death so noble that it undercuts the slur. Within a decade, a civil war between two Roman warlords had been repainted as the salvation of the West from the East.

That's why this event is marked as one where the sources disagree. Nobody doubts that Octavian won, and won utterly, but the scale of the fighting, what the losers intended, and Cleopatra's role all reach us through accounts that descend from the victor's memoirs and the literature he sponsored.`,
    whyItMatters: `Actium matters in two ways. As an event, it ended the cycle of civil war that had been running, with pauses, since Sulla, and it did so without settling any constitutional question, simply by leaving exactly one man alive with an army. That turned out to be the only settlement that held. As a story, it became the new regime's founding myth. Octavian needed his victory to look like a refounding of Rome rather than a win for one faction, so Actium was built into temples, games, a city, and the best poetry in the Latin language, while Antony was written into caricature. That construction has worked for twenty centuries. The drunken Antony, the scheming queen, and the destined Augustus are still the version most of us reach for first. I can't think of an event in this whole story that shows more clearly how the winner takes the archive along with the spoils.`,
    misconception: {
      claim: 'Actium was a titanic naval battle that Antony lost when Cleopatra panicked and fled, and he abandoned his men to chase her.',
      correction:
        "That's the version we inherited, but it was really a breakout from a lost position by a starving force that was bleeding deserters. Cleopatra's departure with the treasury was almost certainly the plan, since her squadron carried sails into battle, which fleets expecting to stand and fight did not do. The panicked-flight story is Augustan propaganda that turned a strategic escape into a morality play.",
    },
    control: {},
    markers: [{ type: 'battle', label: 'Actium', at: [20.77, 38.96] }],
    sources: [
      {
        author: 'Plutarch',
        work: 'Life of Antony',
        note: "Partly family memory, since his great-grandfather was made to haul grain for Antony's fleet, but the narrative itself descends from Augustan-era accounts.",
      },
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'Our fullest narrative of the battle, written 250 years later and complete with invented speeches.',
      },
      {
        author: 'Adrian Goldsworthy',
        work: 'Antony and Cleopatra',
        note: 'Reads Actium as a breakout from a campaign already lost, which makes the battle an anticlimax and the myth the real event.',
      },
    ],
    connects: ['will-seized-32bce', 'donations-34bce', 'naulochus-36bce'],
  },

  {
    id: 'deaths-30bce',
    year: -30,
    era: 'triumviral',
    weight: 2,
    reliability: 'well-attested',
    title: 'Alexandria Falls: Antony, Cleopatra, Caesarion',
    headline:
      "Octavian takes Alexandria almost unopposed, Antony and Cleopatra choose their own deaths, and Caesar's son by blood is executed, since two Caesars are one too many.",
    tags: ['succession', 'military'],
    body: `There wasn't much of a final campaign. Octavian advanced through Syria in the summer of 30 while the East changed sides ahead of him. Herod of Judaea, who had been Antony's man for a decade, switched allegiance in person and kept his throne. On 1 August Alexandria fell, and Antony's remaining fleet and cavalry went over without fighting. On a false report that Cleopatra was dead, Antony fell on his sword. Dying, he was carried to the fortified mausoleum where she had barricaded herself in with her treasure, and he was hauled up through a window to die in her arms. Nine days later, after her negotiations with Octavian had failed (he wanted her alive, to walk in his triumph), Cleopatra died, in a manner that was uncertain even to people at the time. She was thirty-nine, had ruled for twenty-one years, and was buried beside Antony, as his will had asked.

The children were sorted by the threat they posed. Caesarion, seventeen, had been sent up the Nile toward the Red Sea and India. His tutor persuaded him to turn back, trusting Octavian's promises, and he was killed. One of Octavian's advisers supplied the justification with a Homeric pun: "no good thing, a multitude of Caesars." Antyllus, Antony's eldest son by Fulvia and the only other adult heir, was dragged from a shrine and beheaded. The younger children of Antony and Cleopatra were spared. They walked in the triumph and were raised in Rome by Octavia, of all people. Cleopatra Selene ended her days a queen in Mauretania.

Egypt itself passed to the conqueror on terms Rome had never seen before, and the next era opens with them. In 29 the doors of the temple of Janus, which stood open in time of war, were closed for the first time in two centuries.`,
    whyItMatters: `These killings show the logic of the new order before the order even had a name. After Actium, Octavian pardoned lavishly, since clemency was cheap once resistance was impossible. Caesarion and Antyllus still died, because the one asset the regime would never bargain over was its exclusive title to the name Caesar. That is the arithmetic of monarchy, worked out by a man who still called himself a magistrate of a republic. Someone who had opposed him in policy could be forgiven; a rival in blood could only be removed. The obsession with succession that would shadow the Principate for four centuries, and the violence that came with nearly every change of emperor, are already there in full in the strangling of a seventeen-year-old.`,
    misconception: {
      claim: 'Cleopatra killed herself with an asp smuggled past the guards in a basket of figs.',
      correction:
        "The snake is only one ancient account among several. Plutarch, our fullest source, already reports alternatives, such as poison hidden in a hollow hairpin, and notes that no snake was found in the room. Her death was uncertain within living memory, and the asp won out because it made the best image.",
    },
    control: {},
    markers: [{ type: 'political', label: 'Alexandria', at: [29.92, 31.2] }],
    sources: [
      {
        author: 'Plutarch',
        work: 'Life of Antony',
        note: 'The death scenes are the most novelistic pages in ancient biography, and Shakespeare lifted them nearly whole.',
      },
      { author: 'Cassius Dio', work: 'Roman History' },
    ],
    connects: ['actium-31bce', 'donations-34bce', 'caesars-will-44bce'],
  },
];
