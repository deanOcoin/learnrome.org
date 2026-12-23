// 180-284 CE. ids, years, weights and control deltas are fixed by manifest D

import type { RomeEvent } from '../../types';

export const CRISIS_EVENTS: RomeEvent[] = [
  {
    id: 'commodus-180ce',
    year: 180,
    yearEnd: 192,
    era: 'crisis',
    weight: 1,
    reliability: 'contested',
    title: 'Commodus',
    headline:
      'Marcus Aurelius is succeeded by his own son, who abandons the Danube war, fights in the arena as Hercules, and ends up strangled in his bath by his wrestling partner.',
    tags: ['succession', 'spectacle'],
    body: `Marcus Aurelius died in March 180, and his eighteen-year-old son Commodus succeeded him. He was the first emperor born while his father was on the throne, and the first son to follow his father as emperor in almost a century. Commodus quickly made peace on the Danube, walking away from a war his father had half won, and went back to Rome. Over the next twelve years he drifted from neglect into theater. He left the government to favorites, first the prefect Perennis and then the chamberlain Cleander, who sold offices so briskly that the year 190 had twenty-five consuls. Meanwhile the emperor renamed the months after his own titles, restyled Rome itself as Colonia Commodiana, and appeared in the arena as a left-handed gladiator and as Hercules in the flesh.

The senator Cassius Dio sat through one show in which Commodus cut the head off an ostrich and waved it at the senators' benches. Dio says he chewed laurel leaves from his garland to stop himself laughing, since laughing would have meant dying. The contempt in our sources is a senator's contempt. Commodus stayed popular with the plebs and the army far longer than he did with the men who wrote him down.

On 31 December 192 his mistress Marcia, his chamberlain Eclectus and the praetorian prefect Laetus, all reportedly on that night's execution list, had him poisoned. When he vomited up the wine, his wrestling partner Narcissus strangled him in his bath. The Senate damned his memory. Later Septimius Severus, who needed Antonine legitimacy, had him deified.`,
    whyItMatters: `The eighty-four years of adoptive succession before Commodus owed more to biology than to any principle. Four emperors in a row had no surviving son, so each of them chose a capable adult. Marcus had a son, and he did what nearly every Roman father with a son would have done. So Commodus matters less for his misrule than for what his accession shows, which is that the Antonine "system" never existed and the empire still had no answer to the question of who rules next. His murder reopened that question with the Praetorians standing closest to it, and the year 193 is the direct result.`,
    misconception: {
      claim:
        'Commodus seized the throne from Marcus Aurelius and was soon killed by a gladiator in the arena, roughly as the film Gladiator shows.',
      correction:
        "It's an easy picture to take away from the film, but Commodus was the legitimate heir, co-emperor with his father from 177, and he ruled for twelve years. He died in a palace conspiracy, poisoned and then strangled in his bath by his athletic trainer, nowhere near the arena. Marcus Aurelius had no plan to restore the Republic either, so the dying-wish subplot is fiction.",
    },
    control: {},
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'Dio was there, sitting in the Senate through the ostrich scene, but he was a hostile witness, and his history is partly the revenge of the class Commodus had humiliated.',
      },
      {
        author: 'Herodian',
        work: 'History of the Empire',
        note: "Another contemporary, given to moralizing and fond of a good scene. He's most useful where he and Dio disagree.",
      },
    ],
    connects: ['marcus-death-180ce', 'marcomannic-166ce', 'antonine-plague-165ce'],
  },

  {
    id: 'five-emperors-193ce',
    year: 193,
    era: 'crisis',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Year of the Five Emperors',
    headline:
      'The Praetorians murder one emperor and openly sell the throne to the highest bidder, and three frontier armies immediately outbid them.',
    tags: ['succession', 'constitutional'],
    body: `Commodus's murderers gave the throne to Pertinax, a distinguished former general and the son of a freedman. He tried to bring discipline and economy to a Guard used to neither, and after eighty-seven days the Praetorians stormed the palace and killed him. Then came the scene Cassius Dio made infamous, in which the empire was put up for sale. Pertinax's father-in-law Sulpicianus bid from inside the Praetorian camp, and the wealthy senator Didius Julianus bid from the ramparts outside. The price per guardsman kept rising until Julianus won at 25,000 sesterces a man. That was more than twenty years of a legionary's pay, promised to each of several thousand guards. The Senate, surrounded by swords, duly confirmed him.

The provinces were less obliging. Within weeks three army groups had proclaimed their own commanders: Septimius Severus in Pannonia, with the twelve Danube legions and the shortest road to Rome; Pescennius Niger in Syria; and Clodius Albinus in Britain, whom Severus kept quiet for the moment by offering him the rank of Caesar. Severus declared himself Pertinax's avenger and marched. Offered amnesty if they gave up the actual murderers, the Praetorians abandoned Julianus, and the Senate condemned him. He was killed in the palace after sixty-six days, asking, as Dio tells it, what evil he had done and whom he had killed.

The auction was less of a novelty than Dio's theater suggests. Accession donatives, the cash a new emperor handed the Guard, had been standard since Claudius paid them for the throne in 41. What was new was the openness, a public price per head with no pretense of merit or dynasty or a choice by the Senate. Everyone watching drew the same conclusion, including the armies, which then acted on it.`,
    whyItMatters: `The year 69 had shown that emperors could be made outside Rome. What 193 added was the price mechanism. Once the throne could openly be bought, the only questions that mattered were which army was largest, which was closest and which was angriest, and the Danube army was the answer to all three, in 193 and for the next century. The Praetorians also wrecked their own franchise. Severus's first act in Rome was to dismiss the Guard that had sold the empire and refill it with his own Danubian legionaries. The soldiers kept their bargaining power all the same. It passed to the frontier armies, which were far bigger and couldn't be dismissed.`,
    control: {},
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: "Dio was a senator in Rome that year, so he saw it happen. Still, the 'auction' is his set piece, and his contempt for Julianus shapes it. Donatives to the Guard were standard practice, and the scandal lay in paying one so openly.",
      },
      { author: 'Herodian', work: 'History of the Empire' },
    ],
    connects: ['commodus-180ce', 'four-emperors-69ce', 'standing-army-25bce'],
  },

  {
    id: 'severus-193ce',
    year: 193,
    yearEnd: 211,
    era: 'crisis',
    weight: 3,
    reliability: 'well-attested',
    title: 'Septimius Severus',
    headline:
      'A North African general wins the civil wars, raises the army above every other constituency, and pays for it by thinning the silver in every coin.',
    tags: ['military', 'economic', 'succession'],
    body: `Septimius Severus, governor of Pannonia Superior, was proclaimed emperor by the Danube legions in April 193 and entered Rome unopposed in June. He dissolved the Praetorian Guard that had auctioned off the throne, rebuilt it from his own legionaries, and then spent four years destroying his rivals. Pescennius Niger was crushed at Issus in 194, and Clodius Albinus at Lugdunum in February 197, in a battle between two Roman armies so large that Dio put them at 150,000 men a side. Nobody believes that figure, though everybody repeats it, because that is how big the battle felt. Severus was born at Lepcis Magna in Africa, of Punic descent, the first emperor from that continent. The dynasty he founded lasted until 235, and he wrote the operating manual the rest of the century would follow: pay the army first, frighten the Senate, and cut the coin when the money runs out.

After Lugdunum he executed twenty-nine senators for backing Albinus and confiscated property on a scale that needed a new department just to manage it. The Senate was left with no real place in the new order. Severus then declared himself the son of the deified Marcus. That was legitimacy by retroactive adoption, and however odd it looks, Roman law had no way to laugh at it.

Everything else went to the army. Severus raised a legionary's pay from 300 to roughly 450 denarii, the first raise since Domitian and a century of inflation overdue. He enlarged the army by three legions, stationed one of them, II Parthica, at Albanum outside Rome, the first legion ever garrisoned in Italy, and lifted the ancient ban on soldiers marrying. Centurions' careers now led on into the equestrian service and real command. Dio grumbled that the youth of Italy turned to banditry while uncouth Danubians swaggered through Rome. It's the complaint of a class watching the sword change hands.

The raise cost more than the empire earned, and Severus covered the gap at the mint. The denarius fell from roughly three-quarters silver to about half, the deepest single cut anyone had yet made. He did it as deliberate policy. The treasury he left was full, and the trick visibly worked, which was exactly the problem. Every successor now knew where the lever was, and Severus's own son would pull it harder within four years.

In the east Severus fought two Parthian campaigns, sacked Ctesiphon in 198, and organized Osroene and Mesopotamia as provinces, Mesopotamia with its capital at Nisibis and two new legions at Singara and Rhesaina, which pushed the Roman frontier to the Tigris basin. Dio's verdict was acid. The new provinces, he said, were a source of constant wars and enormous expense, and they entangled Rome with peoples who lived next to the heart of Persia and far from the heart of Rome. Twice Severus failed to take the desert fortress of Hatra, and he let the failure stand.

He died at Eboracum, modern York, in February 211, while campaigning in northern Britain. He left the empire to his sons Caracalla and Geta, with advice that Dio records: be harmonious, enrich the soldiers, and despise everyone else. They ignored the first part, and within the year Caracalla had Geta murdered in their mother's arms. The other two parts became the constitution of the third century.`,
    whyItMatters: `Severus gave an honest answer to the question 193 had raised. If armies make emperors, then the army is the only constituency that counts, and he governed that way openly, as policy, where his predecessors had at least pretended otherwise. The pay raise was arguably owed. How he paid for it is the part that did the damage. Debasement bought loyalty with money the treasury didn't have, and it set a ratchet turning: each emperor had to outbid the memory of the last, every bid thinned the coin a little more, and a thinner coin bought less loyalty per denarius. The crisis of 235–284 runs on exactly this mechanism. His other legacy made it worse. The Mesopotamian provinces lengthened Rome's most expensive frontier a generation before Persia changed management, so the same decades that drove up the army's price also multiplied its workload.`,
    // Severus's province of Mesopotamia: Nisibis and Singara in mesopotamia-north, Rhesaina and the
    // Khabur with Edessa in osroene. the app's mesopotamia is Babylonia, which he sacked in 198 and
    // never held, and assyria (Hatra, Adiabene) stays Parthian: he failed twice before Hatra
    control: { osroene: 'provincial', 'mesopotamia-north': 'provincial' },
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: "A contemporary who served under Severus and disliked the military monarchy he built. The deathbed advice, 'enrich the soldiers, despise the rest', comes to us only through Dio, and he was a hostile witness.",
      },
      { author: 'Herodian', work: 'History of the Empire' },
      {
        author: 'Anthony Birley',
        work: 'Septimius Severus: The African Emperor',
        note: 'The standard modern biography. Birley cautions that much of the Severan "militarization" continued trends already visible under Marcus.',
      },
    ],
    connects: ['five-emperors-193ce', 'four-emperors-69ce', 'trajan-parthia-114ce'],
  },

  {
    id: 'citizenship-212ce',
    year: 212,
    era: 'crisis',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Constitutio Antoniniana',
    headline:
      'Caracalla makes nearly every free inhabitant of the empire a Roman citizen, and citizenship, universal at last, loses most of what made it worth having.',
    tags: ['legal', 'social'],
    body: `In 212 the emperor Caracalla granted Roman citizenship to virtually every free inhabitant of the empire. That was many millions of people, the largest single grant of citizenship in ancient history. We know about it from one flat sentence by the jurist Ulpian, preserved in the Digest, from a sneering aside in Cassius Dio, and from a tattered Greek papyrus, P. Giss. 40, which seems to preserve the preamble of the edict itself. The preamble thanks the gods for the emperor's deliverance, and the deliverance in question was from the alleged plot of his brother Geta, whom Caracalla had murdered in their mother's arms a few months earlier.

Dio offers the unsentimental explanation, which is money. Citizens paid the inheritance tax and the manumission tax (charged when a slave was freed), and Caracalla doubled those at the same time. He had also just raised army pay by half again, and the arithmetic needed new taxpayers more than new Romans. I'd guess the pious language and the fiscal motive were both real. Roman government rarely kept the two apart.

The consequences went deeper than the motive. Every new citizen took the emperor's family name, which is why the inscriptions of the next century are thick with Aurelii. Roman private law, covering marriage, inheritance and guardianship, suddenly applied to millions who had lived under Greek, Egyptian or local law, and in the papyri you can watch provincial scribes wrestling with the change for decades. The army lost a recruiting lever. Auxiliary service had promised citizenship after twenty-five years, and that promise was now worthless. Legal privilege could no longer follow the line between citizens and everyone else, so it sorted itself along a new one. The honestiores, the respectable classes, faced fines and exile where the humiliores faced flogging, the mines and the beasts. Quietly, rank replaced citizenship as the boundary that counted.`,
    whyItMatters: `For seven centuries Rome's most unusual weapon had been the slow outward spread of membership. Athens and Sparta never did it, and it was the engine behind the Italian alliance, the settlement after the Social War, and Claudius's Gallic senators. The Constitutio completed that long process and, in doing so, used it up. Once everyone belongs, belonging can no longer be the reward that binds ambitious people to Rome, so the state would have to reach for other tools: rank, compulsion and religion. It's no accident that the first religious order covering the whole empire, Decius's universal sacrifice of 250, assumes exactly the universal citizen body this edict created. The roster drawn up in 212 is the one the late empire would take attendance from.`,
    misconception: {
      claim:
        "Roman citizenship was a rare, jealously guarded privilege throughout the empire's history.",
      correction:
        'That was true for a long time, but only until 212. After the Constitutio Antoniniana virtually every free inhabitant was a citizen, and the status lost most of its practical value. Privilege moved to the distinction between honestiores and humiliores instead, and rank took the place of citizenship as the line that decided how the law treated you.',
    },
    control: {},
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'A hostile contemporary. His claim that the grant was a pure tax grab is the cynical reading, and probably only part of the story.',
      },
      {
        author: 'Anonymous',
        work: 'Papyrus Giessen 40',
        note: 'A damaged Greek copy of what seems to be the edict itself. Frustratingly, the text is broken exactly where the exceptions are listed, and scholars have argued about the missing words for a century.',
      },
      {
        author: 'Mary Beard',
        work: 'SPQR',
        note: 'She ends her history in 212, treating it as the moment the Roman project of extending membership completed itself, for good and ill.',
      },
    ],
    connects: ['severus-193ce', 'social-war-91bce', 'romanization-west-75ce'],
  },

  {
    id: 'debasement-215ce',
    year: 215,
    yearEnd: 270,
    era: 'crisis',
    weight: 3,
    reliability: 'well-attested',
    title: 'The Debasement Spiral',
    headline:
      'In two generations the silver coinage sinks from half silver to a bronze disc with a silver wash, and the state stops trusting its own money before its subjects do.',
    tags: ['economic', 'daily-life'],
    body: `In 215 Caracalla introduced a new coin, the antoninianus. It was officially worth two denarii but held only about as much silver as one and a half, a default dressed up as a new denomination, and it set the pattern for the next fifty-five years. The denarius had been about 93 percent silver under Nero and about half under Severus. The antoninianus pushed it aside and then sank in its turn, to roughly 40 percent in the 240s and under 20 percent in the late 250s, until by 268–270 it was a bronze disc with a silver wash of under 5 percent that rubbed off in your hand. In two generations the Roman state's silver franchise, half a millennium old, simply died.

None of this was mysterious. Army pay had doubled between Severus and Caracalla. Every accession called for a donative, and the middle of the century produced accessions at the rate of one every two years, while plague, invasion and lost provinces ate the revenue. Mints multiplied, with Milan, Siscia, Antioch and others joining Rome, because each emperor needed coin now, wherever his army stood. Striking more coins from the same silver was the one tax that needed no assembly and no census, and it took no time at all.

Who paid? Our evidence for prices comes almost entirely from Egypt, and it shows a spiral that was slow and then sudden. Across the Severan decades prices roughly doubled, which was real inflation, but at a few percent a year it was survivable. The break came in the 260s, when trust in the coin collapsed outright. Egyptian wheat in the 270s cost around ten times what it had a generation earlier, and the old high-silver coins vanished into hoards the moment anyone touched them. That's Gresham's law, bad money driving out good, and you can see it in the ground wherever archaeologists dig up third-century Gaul.

For ordinary people, the damage depended on how they held their wealth. Anyone sitting on cash, such as a dowry, a burial club's fund or a veteran's discharge savings, watched it evaporate. Creditors were repaid in full, in name only. The endowments that kept civic life going, funds whose interest paid for oil at the baths, for teachers and for festivals, became worthless, which is one unglamorous reason why inscriptions recording civic generosity thin out over the century. Wage earners chased prices. Peasants who paid their rent in kind were partly sheltered, and the urban poor were not.

The most telling thing the state did was to run from its own currency. Taxes and army supply shifted toward requisition in kind, the annona militaris, and soldiers were paid more and more in rations and goods, with gold for special occasions. The silvered coin was kept for everyone Rome owed and didn't respect. By Diocletian's day the imperial budget would be reckoned in wheat, fodder and gold rather than in sesterces. Whatever the barbarians did, the monetized Mediterranean economy of the Principate was starved by the very state that issued its money.`,
    whyItMatters: `I'd argue that the debasement spiral changed what the empire was more lastingly than any battle of the century. It moved wealth from savers, lenders and cities to the state and its soldiers, and it dissolved the common currency that had made a single Mediterranean market possible. It also pushed the government into taxation in kind, requisition and compulsion, which became the skeleton of the Dominate, assembled piece by piece as a set of workarounds. When Diocletian builds his command economy of censuses, indictions and price edicts, he is codifying what the collapse of the coinage had already made necessary. Underneath it all is a lesson about trust. Rome found out that a currency is a promise, that promises can be spent, and that once they're spent you can't mint them again.`,
    misconception: {
      claim:
        "Emperors debased the coinage because they didn't understand basic economics.",
      correction:
        "They knew exactly what they were doing. Aurelian's reformed coin was stamped XXI, which most scholars read as its alloy declared openly, twenty parts to one, and for decades debasement worked as a deliberate bridge between fixed revenues and soaring army costs. What nobody had was a theory of the feedback (once markets repriced the coin, each cut yielded less and the next had to go deeper), and above all nobody had another tax that could be collected at the speed of a civil war.",
    },
    control: {},
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: "Reports Caracalla's remark that no one but he should have money, and that he should give it to the soldiers. It's hostile testimony, but the coins themselves confirm the budget it describes.",
      },
      {
        author: 'Kyle Harper',
        work: 'The Fate of Rome',
        note: 'Brings together the coin and price evidence. Bear in mind that nearly all the usable price data is Egyptian, and Egypt may not stand for the whole empire.',
      },
    ],
    connects: ['severus-193ce', 'denarius-211bce', 'antonine-plague-165ce'],
  },

  {
    id: 'elagabalus-218ce',
    year: 218,
    yearEnd: 222,
    era: 'crisis',
    weight: 1,
    reliability: 'contested',
    title: 'Elagabalus and the Black Stone',
    headline:
      "A fourteen-year-old priest of a Syrian sun god is made emperor on a rumor about his father, sets his god above Jupiter in Rome, and is killed by the guard four years later.",
    tags: ['succession', 'religious'],
    body: `In April 217 Caracalla was murdered on a road in Mesopotamia, and Macrinus, the praetorian prefect who had arranged it, became the first emperor who had never been a senator. He sent Caracalla's aunt, Julia Maesa, home to Emesa in Syria, modern Homs. It was a mistake. Maesa was rich, her family held the hereditary priesthood of the city's sun god, Elagabal, and her fourteen-year-old grandson, Varius Avitus Bassianus, was its high priest. A legion was camped close by at Raphanea, and its soldiers still thought fondly of Caracalla. Maesa let it be known that the boy was Caracalla's natural son, and on 16 May 218 the legion proclaimed him emperor under Caracalla's own name, Marcus Aurelius Antoninus. On 8 June his army beat Macrinus near Antioch. Macrinus fled, and was caught and killed.

The new emperor took more than a year to reach Rome, and he brought his god with him. Elagabal was worshipped as a black conical stone, probably a meteorite, and coins show it riding in a chariot. On the Palatine he built it a temple, ranked it above Jupiter, and danced before its altar in the silk robes of a Syrian priest while senators looked on. He married a Vestal Virgin, Aquilia Severa, which Roman religion counted as sacrilege, and he had at least three wives in four years. That much rests on coins, inscriptions and two writers who lived through it. The rest is harder to weigh. Cassius Dio, a senator who loathed him and was away from Rome for most of the reign, and the much later Historia Augusta fill their pages with stories about his bed and his dinners, the guests smothered under flowers among them. Most of it can't be checked, and a good part of the Historia Augusta's life of him is invention. Even the name we use is the god's, turned into a nickname after his death. He never bore it.

His grandmother saw where this was going. In 221 she had him adopt his twelve-year-old cousin Alexianus as his heir, under the name Alexander. When the emperor turned on the boy and tried to be rid of him, the praetorians, whom Alexander's mother had been paying, mutinied. In March 222 they killed Elagabalus and his mother, Julia Soaemias, in their camp, dragged the bodies through the streets and threw his into the Tiber. He was eighteen. The black stone went back to Emesa, his name was cut out of the inscriptions, and Alexander became emperor at thirteen, with Maesa and his own mother, Julia Mamaea, ruling for him.`,
    whyItMatters: `Two things in this short reign outlasted it. The first is how he came by the throne. One provincial legion, a rich family and a rumor about a dead emperor's son were enough, and the Senate had no say. The women who managed it, Maesa and her daughters Soaemias and Mamaea, held as much real power as any women in Rome before them, Livia and Agrippina included, and when Mamaea and her son were killed by their own soldiers in 235 the half century of soldier emperors began. The second is the god. Rome had taken in foreign cults for centuries, but never by an emperor's order and never at Jupiter's expense, and the attempt failed completely. Fifty years later Aurelian put a sun god at the head of the Roman state again, this time in Roman dress, with a temple in the city, senators for priests and games in its honor. That version lasted.`,
    control: {},
    markers: [
      { type: 'political', label: 'Emesa', at: [36.72, 34.73] },
      { type: 'battle', label: 'Antioch', at: [36.16, 36.2] },
    ],
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'A senator and a contemporary, and openly disgusted by him. He was away from Rome for most of the reign, so much of what he tells is hearsay from men who hated the emperor as he did. These books survive mostly in a later summary.',
      },
      {
        author: 'Herodian',
        work: 'History of the Empire after Marcus',
        note: "Another contemporary, less hostile and more interested in what could be seen: the priest's robes, the dancing, the midsummer procession in which the emperor ran backward before his god's chariot. Careless with dates.",
      },
      {
        author: 'Historia Augusta',
        work: 'Life of Elagabalus',
        note: 'Written about 170 years later. Its first part follows a decent lost source, and its second is a list of excesses that grows less believable as it goes. The guests smothered under flowers come from here.',
      },
    ],
    connects: ['citizenship-212ce', 'severus-193ce'],
  },
  {
    id: 'sassanids-224ce',
    year: 224,
    era: 'crisis',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Sassanids Replace Parthia',
    headline:
      "A Persian vassal king overthrows the Parthians and builds a centralized rival that besieges cities and keeps what it takes.",
    tags: ['military'],
    body: `In April 224, at Hormozdgan, Ardashir, a king from Persis (the old Achaemenid heartland), defeated and killed the last Arsacid ruler of Parthia, and within two years he was crowned King of Kings at Ctesiphon. For nearly three centuries Rome's eastern neighbor had been a loose feudal confederation, formidable in defense and only now and then interested in attack. In its place came something new, a centralizing Persian dynasty with a professional army at its core, a crown bound tightly to the Zoroastrian priesthood, and ambitions it described in the language of inheritance. Roman writers report Ardashir claiming everything as far as the Aegean as ancestral Persian land. Whether or not he really said it, the next four centuries of war went on as if he had.

You could see the difference at once in how they fought. Parthian armies had rarely managed to take a walled city, and Sassanid armies brought siege trains and engineers. Parthians raided and went home. The Sassanids annexed, garrisoned and deported, marching whole urban populations east to build royal cities, one of them named, with untroubled confidence, Better-than-Antioch-of-Shapur. Within fifteen years Ardashir had taken Nisibis and Carrhae from Rome, and the desert fortress of Hatra, which had defied both Parthia and Septimius Severus, fell to him around 240. Dura-Europos, Rome's outpost on the Euphrates, was besieged and wiped out in 256. Its excavated siege works include a countermine full of Roman dead, apparently gassed with sulfur fumes in the tunnel. Antioch itself, the second city of the Roman east, would be sacked in the 250s.

Rome's whole eastern posture had been calibrated to the old rival: a war every generation, fought over Armenia and prestige, ending in a treaty and a triumph. That calibration was now wrong. And the bill for Severus's forward provinces in Mesopotamia, a longer frontier closer to the enemy's heart, came due just as the enemy changed.`,
    whyItMatters: `For 250 years Rome's great strategic luck had been a weak neighbor in the east, and from 224 that luck was gone. A rival that could take cities, and meant to keep provinces, called for a standing imperial presence in the east, and the Roman constitution had no way to supply one except the emperor in person. Every season an emperor spent on the Euphrates was a season when the Rhine and Danube armies went unsupervised, and unpaid by his hand, and the usurpations of the third century run on exactly that geometry. It's no coincidence that the answers the empire eventually found (emperors ruling as colleagues, mobile field armies, a capital moved east) all address the problem Ardashir posed in 224.`,
    control: {},
    sources: [
      {
        author: 'Herodian',
        work: 'History of the Empire',
        note: "A contemporary, but his report that Ardashir demanded Rome's eastern provinces as an Achaemenid inheritance is Persia seen through Roman eyes. How the Sassanids described their own aims is much harder to know.",
      },
      {
        author: 'Beate Dignas and Engelbert Winter',
        work: 'Rome and Persia in Late Antiquity',
        note: 'Puts the Roman and Persian evidence side by side, including the Sassanid royal inscriptions.',
      },
    ],
    connects: ['severus-193ce', 'parthian-war-161ce', 'trajan-parthia-114ce'],
  },

  {
    id: 'crisis-begins-235ce',
    year: 235,
    yearEnd: 284,
    era: 'crisis',
    weight: 3,
    reliability: 'contested',
    title: 'The Crisis of the Third Century',
    headline:
      'Over fifty years roughly twenty-six emperors come and go, nearly all of them murdered, while plague, invasion and a dying currency almost split the empire into three states.',
    tags: ['succession', 'military', 'constitutional'],
    body: `In March 235, near Mogontiacum on the Rhine, mutinous troops murdered the young emperor Severus Alexander, the last of the Severans, along with his mother, who had been trying to buy peace from the Alamanni with money the soldiers considered theirs. In his place they raised Maximinus Thrax, a career officer of equestrian rank who never once visited Rome in a reign of three years. The half century that followed was unlike anything else in Roman history. Roughly twenty-six emperors were recognized in Rome between 235 and 284, plus dozens of provincial usurpers, and nearly all of them died violently, most at the hands of their own soldiers. The empire fought Persia and new Germanic coalitions at the same time. It lost one emperor in battle and another into captivity, watched its silver currency die and a pandemic burn through its cities, and in the 260s effectively split into three states. Yet by 284 it had been put back together, intact and transformed.

The instability ran in a loop, and bad luck had little to do with it. A frontier emergency demanded the emperor's presence. Whichever army he couldn't be with felt abandoned and unpaid, and raised up its own commander. The rivals then stripped the frontiers to fight each other, which invited the next invasion, which created the next emergency. Each turn of the loop taught every army group the lesson the Danube legions had learned in 193, that an emperor is something you can make.

The pressure from outside was real, and it was new. Beyond the Rhine and the Danube, the small tribes of the early empire had come together in larger confederations: the Alamanni, the Franks, and the Gothic peoples of the Black Sea coast, who took to the water and raided by fleet into the Aegean, sacking Athens in 267. Alamanni reached northern Italy around 260, and Frankish raiders got as far as Tarraco in Spain. In 248, with all this going on, the emperor Philip celebrated Rome's thousandth birthday with the Secular Games, and the anniversary was kept with full ceremony in the middle of the wreck.

We know all of this rather badly, and that is part of the story too. Dio's contemporary history stops in 229 and Herodian's in 238. After that the main continuous narrative is the Historia Augusta, a late collection of imperial lives that invents documents, sources and occasionally whole people. Alongside it we have brief epitomes, the late and slanted Zosimus, coins, and inscriptions. Even the count of emperors is an estimate, because the sources can't agree on who counts.

The turn came from the Danube. From the 260s a series of Illyrian professional soldiers (Claudius, who broke the Goths at Naissus; Aurelian, who reunified the empire; Probus; Carus) steadied the frontiers faster than the throne, since most of them were murdered in their turn. The last of the line, proclaimed in 284, was a Dalmatian officer named Diocles. He would hold the throne for twenty-one years, and the state he rebuilt is the subject of the next era.`,
    whyItMatters: `Roughly twenty-six emperors in fifty years tells you the trouble lay in the office itself rather than in the men who held it. Augustus's settlement had never included a legal mechanism for succession, and it assumed that one man could deal with one crisis at a time. The third century broke both assumptions at once, with Persia and the northern confederations pressing at the same time. What makes the era more than merely miserable is the recovery, because the men who saved the empire concluded that only a different empire could be saved. Every hallmark of the Dominate, from the enlarged army and taxation in kind to the mobile court, rule by colleagues and the sacred emperor, is a patch for a particular third-century failure. The crisis is the hinge on which Roman history turns from the Principate to the late state.`,
    misconception: {
      claim:
        'Rome declined steadily from its second-century peak until it finally fell.',
      correction:
        "The real shape is a near-death and a recovery. In the 260s the empire genuinely came apart, with three rival states, one emperor a captive in Persia and a collapsed currency, and then it was reassembled within a generation and stood for two more centuries in the west and eleven in the east. What didn't survive the crisis was the Principate, since the recovered empire was a different kind of state.",
    },
    control: {},
    spatialFocus: ['germania-superior', 'mesopotamia'],
    sources: [
      {
        author: 'Historia Augusta',
        work: 'Lives of the later emperors',
        note: 'The main narrative source for the period, and partly a hoax, since it invents documents and authorities outright. Historians have to use it, and nobody has to trust it.',
      },
      {
        author: 'Zosimus',
        work: 'New History',
        note: 'Written more than two centuries later by a pagan who blamed Christianity for everything. He preserves earlier material, with an agenda of his own.',
      },
      {
        author: 'Adrian Goldsworthy',
        work: 'How Rome Fell',
        note: "Argues that the civil wars drove the crisis more than the barbarians did. That's his emphasis rather than a consensus.",
      },
    ],
    connects: ['severus-193ce', 'debasement-215ce', 'sassanids-224ce', 'antonine-plague-165ce'],
  },

  {
    id: 'cyprian-plague-249ce',
    year: 249,
    yearEnd: 262,
    era: 'crisis',
    weight: 1,
    reliability: 'contested',
    title: 'The Plague of Cyprian',
    headline:
      'A second pandemic in a century sweeps an empire already at war on two frontiers, with no fiscal slack left to absorb it.',
    tags: ['social', 'daily-life'],
    body: `From 249 a pandemic moved through the empire for more than a decade. It takes its name from Cyprian, bishop of Carthage, whose sermon on the dying describes the symptoms: relentless vomiting and diarrhea, burning fever, inflamed throats and eyes, limbs rotting or lost, and survivors left deaf or blind. Any modern diagnosis is guesswork. The leading candidates are pandemic influenza and a viral hemorrhagic fever, and the scale is disputed, but the reports come from widely scattered places. Dionysius, bishop of Alexandria, claimed his city's population had visibly collapsed, and the emperor Hostilian was said to have died of the disease in 251.

What made it so cruel was the timing. The Antonine Plague of the 160s had struck an empire with reserves. This one struck an empire fighting Persia and the Goths at once, on a currency close to worthless, with armies whose camps were ideal places for disease to spread. Manpower and tax receipts fell just when rival emperors were bidding for both.

One institution grew, and very visibly. Christian congregations organized care for the sick and burial for the dead, and their bishops, Cyprian above all, preached that the plague was nothing to fear. We can't say whether the nursing helped people survive, but everyone could see it. In cities where civic religion had no answer to mass death, one community plainly had one.`,
    whyItMatters: `The plague multiplied the crisis more than it caused it. Everything that was already failing (recruitment, taxation, the credibility of emperors who couldn't protect their subjects) failed faster under the shock of so many deaths. The religious effect may have mattered longest. Mass death is an argument, and the church of the third century answered it in public, with organization and doctrine, while the old cults answered with silence. The growth that makes Constantine's calculation possible two generations later was bent upward in these years.`,
    control: {},
    sources: [
      {
        author: 'Cyprian',
        work: 'De mortalitate',
        note: 'A pastoral sermon meant to console the dying, and a long way from a medical account. The symptoms are vivid precisely because they serve the rhetoric.',
      },
      {
        author: 'Kyle Harper',
        work: 'The Fate of Rome',
        note: "Makes the boldest modern case for a demographic catastrophe. Skeptics read the same texts as rhetorical convention and think the scale can't be known.",
      },
    ],
    connects: ['antonine-plague-165ce', 'crisis-begins-235ce'],
  },

  {
    id: 'persecution-decius-250ce',
    year: 250,
    era: 'crisis',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Decian Sacrifice Order',
    headline:
      'Every inhabitant of the empire is ordered to sacrifice and collect a certificate, the first universal religious test and in effect a census of loyalty.',
    tags: ['religious'],
    body: `Around the end of 249 the emperor Decius ordered every inhabitant of the empire to sacrifice to the gods, taste the sacrificial meat, and get a certificate, a libellus, from a local commission. About forty-six of these certificates survive from Egypt, dated to the summer of 250, and their wording is bureaucratic to the point of banality. The bearer has always sacrificed, and has now sacrificed, poured a libation and tasted the offerings in the commissioners' presence, and the officials countersign. The edict named no group, since it was a universal supplication for the empire's safety. Even so, its whole weight fell on the one community whose God forbade compliance.

For the church, the bigger crisis was the people who complied. There were martyrs (Pope Fabian was executed in January 250), but most Christians, it turned out, sacrificed, or bought certificates without sacrificing. When the storm passed with Decius's death in 251, congregations nearly split over readmitting the lapsed, and a hard-line party in Rome broke away rather than allow it. Cyprian of Carthage, who had gone into hiding, wrote the rulebook for reconciliation, and in doing so he consolidated the authority of bishops and councils to decide such things at all.

The certificates show both sides with unusual clarity. The state could now imagine recording every subject's religious act, an ambition that only makes sense after 212 had made everyone a citizen of the same civic order. And the church was already far too large and too embedded to be treated as a secret society.`,
    whyItMatters: `The persecution built up the institution it attacked. The quarrel over the lapsed forced the church to develop machinery for governing itself under stress (episcopal authority, councils, letters, formal discipline), and that is precisely the machinery a future emperor would find worth allying with. Decius's edict also marks a new reflex in the crisis-era state. When the empire's safety is in doubt, every subject's loyalty becomes something to measure, certify and enforce. The same reflex, in secular form, will run the late empire's census and taxation, and under Christian emperors it will run orthodoxy. The instrument outlived every purpose it was built for.`,
    misconception: {
      claim: 'The Romans persecuted Christians constantly for three hundred years.',
      correction:
        "Before 250 persecution was local and sporadic, usually driven by neighbors or governors rather than by imperial policy, and Trajan explicitly told Pliny not to go looking for Christians. Empire-wide persecution came in two short bursts, under Decius and Valerian in the 250s and under Diocletian after 303. All told, Christians spent a few years out of three centuries under active, universal persecution.",
    },
    control: {},
    nonTerritorial: true,
    spatialFocus: ['africa-proconsularis', 'aegyptus', 'asia'],
    sources: [
      {
        author: 'Anonymous',
        work: 'Decian libelli (Egyptian sacrifice certificates)',
        note: "Surviving originals of the certificates themselves. That's rare, direct documentary evidence, though it all comes from one province.",
      },
      {
        author: 'Cyprian',
        work: 'De lapsis',
        note: 'The bishop who fled, writing about those who gave in. His picture of mass compliance serves his argument that bishops should control readmission.',
      },
    ],
    connects: ['christian-growth-170ce', 'citizenship-212ce', 'cyprian-plague-249ce', 'imperial-cult-12bce'],
  },

  {
    id: 'walls-cities-250ce',
    year: 250,
    yearEnd: 280,
    era: 'crisis',
    weight: 1,
    reliability: 'reconstructed',
    title: 'The Cities Build Walls',
    headline:
      'After two centuries of open cities, towns across Gaul, Spain and the Danube shrink behind hastily built walls, and the insecurity of the age is written in stone.',
    tags: ['infrastructure', 'military'],
    body: `From the middle of the third century, cities across Gaul, Spain and the Danube provinces started doing something no Roman town in the interior had needed to do since Augustus, which was to build walls. Verona extended its circuit in 265 under Gallienus, and the inscription survives, one of the few dated examples. Athens threw up a desperate inner wall after the Herulian sack of 267. Across Gaul, dozens of towns contracted into fortified cores of ten to thirty hectares, often a quarter or less of their open sprawl. The new walls were quarried from the cities themselves. You can still see tombstones, altars, column drums and temple blocks in the courses, monuments of the confident centuries torn down to fill ramparts.

The circuits are small because walls are expensive and defenders were few. Towns enclosed the forum, the granaries and the administration, and abandoned the suburbs, the amphitheater outside and the garden houses. Archaeologists now date many Gallic circuits somewhat later than the raids that traumatized the region, into the 270s and the tetrarchic decades, but the sequence itself isn't in doubt. The fear was third-century, even where the stone is a little younger. In 271 the logic reached its end point, when Rome itself began building walls.`,
    whyItMatters: `We don't need a chronicle to tell us what the third century felt like in the provinces, because the walls tell us. Communities that had lived without fortifications for two hundred and fifty years, the physical signature of the Roman peace, decided that the army might not arrive in time, and they spent their own money on that decision. Nobody ever reversed it. The shrunken, walled circuit became the template of the late antique and medieval town, which means the shape of towns for the next thousand years was cast in these three decades of fear.`,
    control: {},
    sources: [
      {
        author: 'Bryan Ward-Perkins',
        work: 'The Fall of Rome and the End of Civilization',
        note: "Uses this kind of material evidence to argue for real decline. The walls themselves can't tell us whether they mark catastrophe or sensible adaptation, and historians divide on exactly that.",
      },
    ],
    connects: ['crisis-begins-235ce', 'marcomannic-166ce'],
  },

  {
    id: 'abritus-251ce',
    year: 251,
    era: 'crisis',
    weight: 1,
    reliability: 'well-attested',
    title: 'Abritus',
    headline:
      'The emperor Decius and his son die in a Moesian marsh fighting the Goths, and Decius becomes the first emperor ever killed in battle by a foreign enemy.',
    tags: ['military'],
    body: `In the summer of 251 the emperor Decius and his son Herennius Etruscus intercepted the Gothic king Cniva, who was withdrawing north across Moesia loaded with the plunder and captives of sacked Philippopolis. At Abritus, Cniva, who had been fighting Romans long enough to learn from them, drew the imperial army into marshy ground against a force divided into echelons. Herennius was killed by an arrow, the army was surrounded and destroyed, and Decius's body was never found. In roughly two hundred and eighty years of emperors, none had ever been killed in battle by a foreign enemy. (Persian tradition claims Gordian III fell to Shapur at Misiche in 244, while Roman sources insist he was murdered by his own successor, and that disagreement says a good deal about the decade.)

The aftermath made the disgrace worse. Trebonianus Gallus, proclaimed on the field, bought the Goths' departure with their plunder, their Roman prisoners and the promise of annual payments. Later gossip made him Cniva's secret collaborator, on no good evidence. The tradition also gives Decius a line on learning of his son's death: the loss of one soldier was no great matter. It may be invented, but it's perfectly in period.`,
    whyItMatters: `Emperors had been dying at Roman hands for two centuries. Dying at barbarian hands was new, and the news changed every calculation. The emperor's own person was now at stake on every frontier at once, a single point of failure that the logic of the office forced into the field again and again. The settlement that followed taught the Danube peoples a lasting lesson. A dead emperor and a paid withdrawal showed that, under pressure, the empire would turn defeat into subsidy. The Goths would test that lesson for two more centuries, and pass it on.`,
    control: { moesia: 'contested' },
    markers: [{ type: 'battle', label: 'Abritus', at: [26.53, 43.53] }],
    sources: [
      {
        author: 'Dexippus',
        work: 'Scythica (fragments)',
        note: 'A contemporary Athenian historian of the Gothic wars who survives only in fragments, including palimpsest leaves that have only recently been read. Most of what connects the fragments is modern reconstruction.',
      },
      {
        author: 'Zosimus',
        work: 'New History',
        note: 'Preserves the fullest surviving narrative, written 250 years later. The treachery of Gallus is just his kind of story.',
      },
    ],
    connects: ['crisis-begins-235ce', 'marcomannic-166ce'],
  },

  {
    id: 'trade-strain-260ce',
    year: 260,
    dateNote: 'c.',
    era: 'crisis',
    weight: 1,
    reliability: 'reconstructed',
    title: 'The Archaeology of Fear',
    headline:
      'Buried coin hoards, burnt villas and shrinking trade routes record, unevenly and in the ground rather than in texts, what the crisis did to ordinary economic life.',
    tags: ['economic'],
    body: `In the western provinces, the material record of the mid-third century is a record of anxiety. Coin hoards that were buried and never recovered spike sharply across Gaul, Britain and Spain in the 250s–270s. There are thousands of them, including single deposits of tens of thousands of coins. Destruction layers from the same decades scar villas and towns along the invasion corridors from the Rhine toward Spain, and Frankish raiders reached and sacked Tarraco around 260. The long-distance trade that stamps the second-century record, with fine Gaulish pottery exported across the empire and Spanish oil and wine moving in bulk, visibly contracts toward regional markets. Shipwreck counts, a rough proxy for traffic on the Mediterranean, fall away from their early-imperial peak.

Every one of these signals needs careful handling. A hoard measures two things, that someone buried money and that they never came back for it, so it's an index of fear rather than a measure of output. The geography is also wildly uneven. Africa flourished straight through the century and Britain suffered comparatively lightly, while Gaul and the Danube lands took the worst of it. The crisis came as a series of regional catastrophes with prosperous provinces in between, and that is exactly what the political fragmentation of the 260s looks like from the ground.`,
    whyItMatters: `What wore thin in the third century was predictability, which was the empire's real product. Complex exchange, a potter in Gaul supplying tables in Britain or an olive estate in Spain feeding Rome, depends on believing that next year will look like this one. Forty years of raids, usurpations and untrustworthy coin broke that belief in the exposed provinces, and exchange shrank back to what each region could guarantee for itself. The episode is a dress rehearsal for the argument about the fifth century. When security goes, the thing that collapses is humbler than "civilization" in the abstract. It's the web of interlocking specializations that depends on peace, and the archaeology shows it can unravel within a generation.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['gallia-lugdunensis', 'hispania-tarraconensis'],
    sources: [
      {
        author: 'Cyprian',
        work: 'Ad Demetrianum',
        note: "A contemporary treatise declaring that the world has grown old, its mines exhausted and its fields failing. It's theology rather than data, and every declinist since has quoted it, but the archaeology tells a more regional, less cosmic story.",
      },
      {
        author: 'Bryan Ward-Perkins',
        work: 'The Fall of Rome and the End of Civilization',
        note: 'The method used here, reading economic complexity from pottery, coins and wrecks, is his, applied to the third century. His main argument is about the fifth.',
      },
    ],
    connects: ['debasement-215ce', 'crisis-begins-235ce', 'cyprian-plague-249ce'],
  },

  {
    id: 'valerian-260ce',
    year: 260,
    era: 'crisis',
    weight: 2,
    reliability: 'well-attested',
    title: 'Valerian Captured Alive',
    headline:
      "A Roman emperor is taken alive by Persia, dies in captivity and ends up carved into Shapur's victory reliefs, and Rome can do nothing about it.",
    tags: ['military'],
    body: `In the summer of 260, near Edessa, the emperor Valerian was taken alive. He was past sixty, leading an army thinned by plague against Shapur I. Roman accounts say he was seized at a parley he had asked for, while Shapur's own inscription says he was captured in battle by the King of Kings' own hands. Either way, a Roman emperor was now in enemy hands and would die a captive, which had never happened before in Roman history and never happened again. Shapur carved the moment into the cliffs of Persis. At Naqsh-e Rustam the mounted king grips the standing Valerian by the wrist, while another Roman emperor, Philip, who had bought peace in 244, kneels as a suppliant. A trilingual inscription at the site lists the armies destroyed and the cities taken, an eastern Res Gestae with Rome as the material.

The tens of thousands of Roman prisoners were marched east and put to work, and the great dam and bridge at Shushtar in Khuzestan is still called Band-e Qaisar, Caesar's dam. The lurid ending, in which Valerian serves as Shapur's mounting block and after death is flayed and his skin dyed and hung in a temple, comes from Lactantius. He was a Christian writing more than fifty years later about the deaths of persecutors, and Valerian had ordered the empire-wide persecution of 257–258. The story is polemic and can't be checked, and it's also unforgettable, which is why it stuck.

No rescue was attempted. Valerian's son and co-emperor Gallienus, holding a Rhine frontier that was falling apart, couldn't march east, and usurpers rose within months. The gap was filled from Palmyra instead, by its lord Odaenathus, who mauled Shapur's overburdened columns on their way home. Roman Mesopotamia was gone, Antioch had been sacked, and the eastern provinces had learned who actually defended them.`,
    whyItMatters: `Rome had survived losing armies before, at Cannae, Carrhae and Teutoburg, because the state outlived the disaster. Losing the emperor's living body was a different kind of loss. The sacred center of the whole political order sat in an enemy king's train, and the empire's response was, precisely, nothing. The real lesson of 260 lies in what filled the gap, a Palmyrene dynast in the east and a breakaway emperor in Gaul, who both provided the protection the center couldn't. The year showed that the empire's unity was conditional, a service people kept only while it was delivered, and the secessions that follow are that logic put into practice.`,
    // Shapur took Nisibis and Carrhae, and Dura fell in 256 and was never lived in again. Edessa held
    // out (his inscription never claims it), so Osroene is fought over, not his
    control: { 'mesopotamia-north': 'rival-parthia', osroene: 'contested', 'middle-euphrates': 'rival-parthia', syria: 'contested', commagene: 'contested' },
    markers: [{ type: 'political', label: 'Edessa', at: [38.79, 37.16] }],
    sources: [
      {
        author: 'Shapur I',
        work: 'Res Gestae Divi Saporis',
        note: "The victor's own trilingual inscription. It's rare testimony from outside Rome, and as much propaganda as any Roman triumph.",
      },
      {
        author: 'Lactantius',
        work: 'On the Deaths of the Persecutors',
        note: "The mounting-block and flayed-skin stories come from here. It's Christian polemic on the fates of persecuting emperors, written decades later, and it belongs with stories of God punishing tyrants rather than with reporting.",
      },
    ],
    connects: ['sassanids-224ce', 'crisis-begins-235ce', 'cyprian-plague-249ce'],
  },

  {
    id: 'gallic-empire-260ce',
    year: 260,
    yearEnd: 274,
    era: 'crisis',
    weight: 2,
    reliability: 'contested',
    title: 'The Gallic Empire',
    headline:
      'The Rhine armies and the western provinces break away and build a second Rome of their own, one that will actually defend them.',
    tags: ['military', 'constitutional'],
    body: `When the news of Valerian's capture reached the Rhine in 260, the frontier commander Postumus quarreled with the imperial court at Cologne over the division of some recaptured booty. He stormed the city, killed Gallienus's teenage son Saloninus and his guardian, and was proclaimed emperor by his troops. Gaul, Britain and Spain came over to him within about a year. What they joined was in no sense a Gallic independence movement. Postumus appointed consuls (holding the office himself with colleagues, in proper Roman style), kept a senate and a praetorian guard at his capital of Trier, and struck coins of better silver than the legitimate mints, with legends like Restorer of the Gauls. His stated business was defending the Rhine, and for nine years he defended it well. He never marched on Italy and his coins never claimed the capital, while the legitimate mints never acknowledged him. Two Roman states sat side by side, each treating the other as a temporary inconvenience.

Gallienus, who had trouble everywhere at once, attacked the breakaway state twice, was wounded at a siege, and let it stand. Postumus was murdered in 269 by his own troops when he refused to let them sack Mainz, which had backed a usurper against him, so the rebel state was now producing rebels of its own. After two short-lived successors came Tetricus, a civilian senator and governor of Aquitania, under whom the breakaway state drifted along until Aurelian ended it in 274. In the same years, on the far side of the Rhine, the Agri Decumates, the corner of land between the Rhine and the Danube held since the Flavians, was quietly abandoned. It was the first substantial and permanent retreat from territory in the west.`,
    whyItMatters: `The Gallic Empire shows what secession looks like once the empire has become the only kind of politics anyone can imagine. The provinces copied Rome, consuls and mint and all, because the Roman package was what protection meant, and nobody tried to go back to tribal kingdoms or to invent something new. The uncomfortable part is that it worked. The Rhine held for a decade under a regional emperor who never needed Italy. The lesson was that the empire ran better as neighboring regional commands than as one man's impossible itinerary, and while reconquest could suppress that lesson, it couldn't be unlearned. The permanent territorial divisions of the fourth century are this improvisation adopted as policy.`,
    misconception: {
      claim: 'The Gallic Empire was Gaul trying to break free of Roman rule.',
      correction:
        "The Gallic Empire was a fully Roman state in secession, with an emperor, consuls, a senate, praetorians, Latin titles and a proper mint. The provinces broke away to get better Roman government, above all a defended Rhine, and had no wish to escape Romanness itself. Nobody in it seems to have imagined a future that wasn't Roman.",
    },
    control: {
      'gallia-narbonensis': 'breakaway',
      'gallia-aquitania': 'breakaway',
      'gallia-lugdunensis': 'breakaway',
      'gallia-belgica': 'breakaway',
      'germania-inferior': 'breakaway',
      'germania-superior': 'breakaway',
      'britannia-south': 'breakaway',
      'hispania-tarraconensis': 'breakaway',
      'agri-decumates': 'lost',
    },
    sources: [
      {
        author: 'Historia Augusta',
        work: 'The Thirty Tyrants',
        note: "Pads out the era's usurpers to a literary thirty, inventing several along the way, and even its real Gallic emperors are unreliable in the details.",
      },
      {
        author: 'John Drinkwater',
        work: 'The Gallic Empire',
        note: 'Reconstructs the state largely from its own coinage, which, unlike the literary sources, the Gallic emperors produced themselves.',
      },
    ],
    connects: ['valerian-260ce', 'crisis-begins-235ce', 'walls-cities-250ce'],
  },

  {
    id: 'palmyra-267ce',
    year: 267,
    yearEnd: 273,
    era: 'crisis',
    weight: 2,
    reliability: 'contested',
    title: "Zenobia's Palmyra",
    headline:
      "A caravan city that has been defending the Roman east on Rome's behalf takes it over instead, putting Egypt, Syria and Anatolia under a desert queen.",
    tags: ['military', 'economic'],
    body: `After Valerian's capture, the Roman east was held together from Palmyra rather than from Rome. Palmyra was a caravan city grown rich by taxing the desert trade between the Persian Gulf and the Mediterranean. Its lord Odaenathus, a Roman senator as well as a Palmyrene dynast, mauled Shapur's homebound columns in 260, crushed a usurpation on Gallienus's behalf, won back Roman Mesopotamia, and was rewarded with an extraordinary command over the whole Roman east. Twice his columns reached the walls of Ctesiphon itself. In 267 he was murdered, along with his heir, in a family plot that is still murky. Power passed to his widow Zenobia, ruling for her young son Vaballathus, and over the next three years she turned a Roman command into a Palmyrene empire.

In 270 her general took Egypt, killing the Roman prefect, and her armies pushed across Anatolia as far as Ankara. The coins tell the political story with unusual precision. At Antioch and Alexandria they first show Vaballathus's titles alongside Aurelian's portrait, the kind of ambiguity a vassal can deny in either direction. Then, in the spring of 272, Vaballathus becomes Augustus and Zenobia Augusta, and the mask comes off.

The queen herself is half evidence and half literature. Her city spoke both Greek and Aramaic, her court patronized the philosopher Longinus, and she claimed descent from Cleopatra, a family tree nobody can verify and one she had every reason to invent. The Historia Augusta's Zenobia, chaste and brilliant, huntress and beauty, is largely a romance built for Roman readers. The coins, milestones and inscriptions are the real record, and what they show is a working state.`,
    whyItMatters: `Palmyra shows how far the defense of the empire had been franchised out. Gallienus made Odaenathus's power legal because deputizing the east was the only way to hold it, and an empire held by deputies is an empire on loan. Zenobia's real leverage was grain. With Egypt in Palmyrene hands, Rome's bread sat in a vassal's fist, which is why Aurelian's war of reunification went east before Gaul, even though Gaul had seceded first. The ease of her conquests carries the same lesson as the Gallic secession, read from the other direction. The eastern cities accepted Palmyrene protection with barely a fight, because allegiance had come to follow protection, wherever it actually came from.`,
    control: {
      syria: 'breakaway',
      commagene: 'breakaway',
      judaea: 'breakaway',
      'arabia-petraea': 'breakaway',
      aegyptus: 'breakaway',
      cilicia: 'breakaway',
      cappadocia: 'breakaway',
      // northern Mesopotamia, which Odaenathus took back from Shapur, and the Euphrates road
      osroene: 'breakaway',
      'mesopotamia-north': 'breakaway',
      'middle-euphrates': 'breakaway',
    },
    markers: [{ type: 'political', label: 'Palmyra', at: [38.27, 34.55] }],
    sources: [
      {
        author: 'Historia Augusta',
        work: 'The Thirty Tyrants',
        note: 'The source of the glamorous Zenobia, with her beauty, her chastity and her descent from Cleopatra, and much of it is romance. The inscriptions and coins give a drier, more believable ruler.',
      },
      {
        author: 'Zosimus',
        work: 'New History',
        note: 'The fullest narrative of her rise and fall, though written more than two centuries later.',
      },
    ],
    connects: ['valerian-260ce', 'sassanids-224ce', 'crisis-begins-235ce'],
  },

  {
    id: 'claudius-ii-268ce',
    year: 268,
    yearEnd: 270,
    era: 'crisis',
    weight: 1,
    reliability: 'contested',
    title: 'Claudius and the Goths',
    headline:
      'A cavalry general proclaimed at Milan breaks the largest Gothic invasion yet at Naissus, gets Spain back from the Gallic Empire, and dies of plague within two years.',
    tags: ['military'],
    body: `In 268 Gallienus was murdered by his own officers outside Milan, and the army proclaimed Marcus Aurelius Claudius, a cavalry general from the Danube provinces who was said to have been in the plot. He had about two years. That autumn he beat the Alamanni by Lake Garda, but the greater danger was in the Balkans. A huge raiding host of Goths had come down the Black Sea by ship, through the Bosporus into the Aegean, and then inland through Macedonia. Claudius broke it at Naissus, modern Niš in Serbia, in 268 or 269 (the sources don't let us say which). Many of the survivors died of hunger and disease before the war was over, and the victory gave him the name Gothicus.

In the west the Gallic Empire began to come apart at its edges. Postumus was killed by his own soldiers in 269, and in the confusion that followed Spain went back to the emperor in Italy. Claudius sent Julius Placidianus, the prefect of the vigiles, Rome's night watch, into Gallia Narbonensis with a force, and an inscription of 269 puts him at Grenoble. Autun, deep in Gallic territory, declared for Claudius too, but no help came, and the Gallic emperor Victorinus besieged the city and sacked it. We don't know why Claudius let it fall. He still had the Goths to finish, and in the east Zenobia was about to take Egypt.

In 270 a pestilence that had followed the Gothic war into the army killed Claudius at Sirmium. The Senate declared him a god and, Eutropius says, set a golden shield in the senate house and a golden statue on the Capitol. His brother Quintillus lasted only weeks before the Danube army chose Aurelian. Claudius's shining reputation owes something to what came after. Constantine later claimed him as an ancestor, and the Historia Augusta, which praises him extravagantly, ties Constantine's father to his family. Historians suspect the family tree was made up to give the new dynasty an emperor among its forebears.`,
    whyItMatters: `The recovery of the empire starts here, a little before Aurelian. Naissus was won by the Danubian army and its officers, the men who would rule for the next generation, and together with Aurelian's campaign two years later it ended the great Gothic raids of the third century. Spain's return shows how the breakaway states held together: the Gallic Empire was built around Postumus, and once he was dead its edges began to drift back to Italy. Claudius died before he could finish either job, and the disease that killed him is a reminder that the armies of these years were fighting epidemics as well as invaders.`,
    // Spain goes back to the centre after Postumus dies in 269; Placidianus holds Grenoble, but
    // the rest of Narbonensis is uncertain. Moesia stays contested until the Goths are finished in 270
    control: {
      'hispania-tarraconensis': 'provincial',
      'gallia-narbonensis': 'contested',
    },
    markers: [{ type: 'battle', label: 'Naissus', at: [21.9, 43.32] }],
    sources: [
      {
        author: 'Eutropius',
        work: 'Breviarium',
        note: 'A fourth-century epitome and the plainest account we have: a great battle against the Goths who were ravaging Illyricum and Macedonia, death from disease within two years, and the honors that followed. It gives no place or date for the battle.',
      },
      {
        author: 'Zosimus',
        work: 'New History',
        note: "Where the name Naissus comes from, along with the fleet, the hunger and plague among the survivors, and the same plague killing Claudius. Written more than two centuries later, and his 6,000 ships are even less believable than the Historia Augusta's 2,000.",
      },
      {
        author: 'Historia Augusta',
        work: 'Life of Claudius',
        note: "A eulogy written for readers who knew Constantine's family claimed Claudius as an ancestor, and unreliable even by this collection's standards. Its 320,000 Goths and 2,000 ships are wildly inflated, and the family tree is most likely invented.",
      },
    ],
    connects: ['gallic-empire-260ce', 'abritus-251ce', 'cyprian-plague-249ce', 'palmyra-267ce'],
  },

  {
    id: 'army-transformation-270ce',
    year: 270,
    dateNote: 'c.',
    era: 'crisis',
    weight: 1,
    reliability: 'reconstructed',
    title: 'The Army Remade',
    headline:
      'The army rebuilds itself around mobile cavalry reserves and professional officers risen from the ranks, and its Danubian officer class starts producing the emperors.',
    tags: ['military', 'social'],
    body: `Under the pressure of the 250s and 260s the Roman army was rebuilt while it fought. Gallienus concentrated a mobile cavalry corps at Milan, a reserve that could reach a broken frontier in weeks rather than a season and the ancestor of the field armies of the late empire. Command passed decisively from senatorial amateurs, who led armies as one stage of a civilian career, to professional equestrian officers who had risen through the ranks. The historian Aurelius Victor, a century later, says Gallienus formally banned senators from military command by edict. Scholars doubt the edict, though nobody doubts the outcome. The division of labor between garrison troops fixed on the frontiers and better-paid mobile forces traveling with the emperor begins here as improvisation, and Diocletian and Constantine later formalized it as the limitanei and the comitatenses.

Inside the army this amounted to a social revolution. The officer corps now came overwhelmingly from the Danubian provinces of Pannonia and Moesia, the empire's hardest-fighting recruiting ground, and it began producing the emperors. Claudius, Aurelian, Probus and Diocletian were all Danubian professionals of modest birth. The senatorial aristocracy kept its wealth and its consulships and lost the sword for good. Rome's aristocracy of birth and its aristocracy of service would never again be the same people.`,
    whyItMatters: `This transformation is why the empire survived the 260s. Mobile reserves and professional command stopped the military bleeding that political chaos kept reopening. Its deeper consequence, though, was political. The Danubian officers came with a distinctive outlook: competence was what made a ruler legitimate, administration was a form of command, and they had no sentimental attachment to the Senate or to the republican theater of the Principate. They saved the empire, and then they inherited it. The Dominate grew from inside the Roman tradition, as the worldview of the men the third century promoted, now enthroned.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['pannonia', 'moesia'],
    sources: [
      {
        author: 'Aurelius Victor',
        work: 'De Caesaribus',
        note: 'A brief, moralizing epitome written a century later. The famous "edict" excluding senators may be his compression of a gradual freeze-out.',
      },
      {
        author: 'Pat Southern',
        work: 'The Roman Empire from Severus to Constantine',
        note: 'A modern synthesis that stresses how much of the "reform" has been reconstructed backward from fourth-century institutions.',
      },
    ],
    connects: ['severus-193ce', 'crisis-begins-235ce', 'abritus-251ce'],
  },

  {
    id: 'aurelian-270ce',
    year: 270,
    yearEnd: 275,
    era: 'crisis',
    weight: 2,
    reliability: 'well-attested',
    title: 'Aurelian, Restorer of the World',
    headline:
      'In five years a Danubian cavalry officer crushes Palmyra, takes back Gaul, walls Rome and abandons Dacia, restoring the empire by accepting what it has become.',
    tags: ['military', 'infrastructure'],
    body: `Aurelian, a Danubian cavalry commander, became emperor in 270, and in five years he did more than most dynasties. He threw the Juthungi out of Italy (after a defeat at Placentia that briefly set Rome panicking) and the Vandals out of Pannonia, suppressed a bloody revolt of the mint workers, walled the capital, destroyed the Palmyrene empire in 272–273, reabsorbed the Gallic empire in 274, reformed the coinage, and celebrated a triumph in which, tradition insists, both Zenobia and Tetricus walked. His coins call him restitutor orbis, restorer of the world, and for once the flattery on a coin was roughly accurate. In 275 his own officers murdered him. The story goes that they had been fooled by a secretary who forged an execution list with their names on it.

The two most honest acts of the reign were both concessions. In 271 he began the walls of Rome, nineteen kilometers of brick-faced rampart and the first new fortification of the capital in some six and a half centuries. They were an admission, in permanent materials, that the interior of the empire could be reached. In the same years he evacuated Dacia beyond the Danube, withdrawing the army, the administration and whichever civilians would come. He then organized a new "Dacia" south of the river out of Moesia, so that the name survived the loss. It was the first deliberate surrender of a major province in the empire's history, and it shortened the frontier that had nearly killed the state.

In the east he took Tyana and won at Immae and Emesa. Palmyra surrendered and was spared, then revolted in 273, and this time it was stormed and shown no mercy. Egypt's grain fed Rome again. At Chalons in 274 Tetricus's Gallic army was destroyed. A persistent tradition says Tetricus had arranged his own defeat in advance. What is certain is that he wasn't executed, and that he ended his days as Aurelian's provincial governor in Italy. Aurelian also raised a great temple to Sol Invictus, the Unconquered Sun, one supreme god above the whole empire whom all its peoples could honor, and he reissued the radiate coin stamped XXI, which most read as its alloy declared openly, twenty parts to one.`,
    whyItMatters: `Aurelian proved the empire could be reassembled with speed, cavalry and a complete absence of sentimentality. But every one of his restorations also accepted the change it was repairing. Walls around Rome concede that the Roman peace no longer reaches Rome. Abandoning Dacia treats the frontier as negotiable, a line to be drawn wherever it works best rather than a sacred limit. And a new universal sun god admits that the old civic religion no longer binds the whole. He restored the empire by accepting what it had become, and Diocletian would systematize what Aurelian improvised. His murder makes the same point from the other side. Reunification could be won with the sword, but the throne itself, with the fear around it and the forged list his officers found plausible, remained the one problem no victory touched.`,
    control: {
      'gallia-narbonensis': 'provincial',
      'gallia-aquitania': 'provincial',
      'gallia-lugdunensis': 'provincial',
      'gallia-belgica': 'provincial',
      'germania-inferior': 'provincial',
      'germania-superior': 'provincial',
      'britannia-south': 'provincial',
      syria: 'provincial',
      commagene: 'provincial',
      judaea: 'provincial',
      'arabia-petraea': 'provincial',
      aegyptus: 'provincial',
      cilicia: 'provincial',
      cappadocia: 'provincial',
      osroene: 'provincial',
      'mesopotamia-north': 'provincial',
      'middle-euphrates': 'provincial',
      moesia: 'provincial',
      dacia: 'lost',
    },
    markers: [{ type: 'political', label: 'Aurelian Walls', at: [12.5, 41.9] }],
    sources: [
      {
        author: 'Historia Augusta',
        work: 'Life of Aurelian',
        note: 'Invents documents freely, and the forged-list assassination story is suspiciously novelistic. The walls, the reconquests and the coin reform rest on archaeology and the coins regardless.',
      },
      {
        author: 'Alaric Watson',
        work: 'Aurelian and the Third Century',
        note: 'The standard modern study, which rebuilds the reign largely from coins and inscriptions because the literary sources are so poor.',
      },
    ],
    connects: ['gallic-empire-260ce', 'palmyra-267ce', 'army-transformation-270ce', 'dacian-wars-101ce'],
  },
];
