// 14-96 CE, Julio-Claudians and Flavians

import type { RomeEvent } from '../../types';

export const PRINCIPATE_B_EVENTS: RomeEvent[] = [
  {
    id: 'tiberius-14ce',
    year: 14,
    yearEnd: 37,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Tiberius: The Job Cannot Be Declined',
    headline:
      'The first handover of power works, and over twenty-three years the new emperor learns that the job Augustus invented can’t be turned down, can’t be shared, and isn’t safe for anyone who stands close to it.',
    tags: ['succession', 'legal'],
    body: `When Augustus died in 14 CE, Tiberius was fifty-four. He was Rome's best living general and the emperor's adopted son, and he already held the tribunician power and the proconsular imperium, which were the real substance of the position. There was no interregnum (no gap at all between one ruler and the next) and no rival. Even so, the debate over his accession in the Senate was an agony of feints. Tiberius protested that the burden was too great for one man, and the senators were too frightened to take him at his word. He ruled for twenty-three years. The frontiers held and the treasury filled, and the machinery Augustus had built ran so smoothly that from 26 CE onward its second operator could govern the empire without setting foot in Rome. In 17 he annexed Cappadocia after its aged client king died in Rome, so the province was gained by something closer to probate than war.

His absence was where the trouble started. From Capri, Tiberius governed through the Praetorian prefect Sejanus, who had already gathered the guard's nine scattered cohorts into a single fortified camp on the edge of the city. That gave Rome a standing army inside the city itself, and every later emperor paid the price of the innovation. Sejanus prosecuted his way through the imperial family toward the succession itself until 31, when Tiberius destroyed him with a letter read aloud in the Senate. He was strangled the same day, the crowd tore his body apart, and his young children were executed.

Around these plots grew the maiestas trials. The old treason law was stretched to cover words, verses and mere disrespect, and the cases were brought by freelance informers, the delatores, who by law kept a quarter of the condemned man's estate. Treason became an industry whose staff worked on commission. As for the lurid Capri of the tradition, the debaucheries Suetonius catalogs come from senatorial writers two generations later. They had every reason to blacken the reclusive emperor who had let their class devour itself.`,
    whyItMatters: `It's easy to skip past the dull fact that the handover worked, but it's the important one. An office put together for one extraordinary man passed intact to a second, ordinary one, and that's the moment the principate stopped being an emergency and became a constitution. Tiberius's reign also built the standing equipment of the autocracy. The Praetorian camp put the only armed force in Italy inside Rome's walls, where it would murder one emperor, install another, and eventually auction the throne. Maiestas charges and paid informers gave every later emperor a ready-made instrument of terror that needed no inventing, only switching on. Augustus designed the engine. Under Tiberius you can watch it run without its designer, and see exactly which parts will kill people for the next four centuries.`,
    control: { cappadocia: 'provincial', commagene: 'provincial' },
    sources: [
      {
        author: 'Tacitus',
        work: 'Annals',
        note: 'The greatest account we have, and a masterpiece of insinuation. Tacitus reads every act of Tiberius as hypocrisy, even the competent ones.',
      },
      {
        author: 'Suetonius',
        work: 'Tiberius',
        note: 'This is where the Capri scandals come from. It’s gossip collected a lifetime later, and nobody could have checked it even then.',
      },
      {
        author: 'Barbara Levick',
        work: 'Tiberius the Politician',
        note: 'She reads him as a capable administrator with a lawyer’s instincts, trapped in an impossible role. It’s a direct reply to the Tacitean monster.',
      },
    ],
    connects: ['augustus-dies-14ce', 'second-settlement-23bce', 'standing-army-25bce'],
  },

  {
    id: 'caligula-37ce',
    year: 37,
    yearEnd: 41,
    era: 'principate',
    weight: 1,
    reliability: 'contested',
    title: 'Caligula: Four Years, Then His Own Guards',
    headline:
      'The wildly popular young emperor spends four years humiliating the aristocracy, until the officers sworn to protect him cut him down in a palace corridor.',
    tags: ['succession'],
    body: `Gaius succeeded Tiberius in 37 CE, at twenty-four, and the public was genuinely overjoyed. We know him as "Caligula," little boots, a nickname from the army camps of his childhood. He was the son of the beloved Germanicus, and he looked like a fresh start after the informer years. Within four years he was dead, killed in a palace passageway by officers of his own Praetorian Guard, led by a tribune he had mocked once too often. His wife and infant daughter were murdered within hours. It was the first assassination of a reigning emperor, and the killers were the very men paid to make it impossible.

What happened in between is genuinely hard to recover, because every account we have was written by the class he spent four years humiliating. The sources give us forced suicides and confiscations, senators made to run beside his litter, the bridge of boats at Baiae, and the abandoned invasion of Britain that ended with soldiers gathering seashells. In that catalog, illness, tyranny and hostile invention can no longer be told apart. Some modern historians see method in the reign rather than madness. On their reading, a young autocrat was stripping away the Augustan pretense that the emperor was merely the Senate's first citizen, and making the senators act out their real servility in public. That kind of performance has a cost, and in January 41 he paid it.`,
    whyItMatters: `Augustus had hidden the monarchy inside republican clothes, and Caligula's reign exposed the flaw that came with the disguise. There was no lawful way to remove an emperor, however impossible he became. The only tool left was murder, and the only people in a position to use it were his own guards, so the institution created to protect the emperor became the one real check on him. That is a fact about the structure of the system, much bigger than the story of one unstable young man, and it governs imperial politics until the very end. What happened the next morning mattered even more than the killing. The conspirators had no plan beyond the knife, and it was the soldiers, not the Senate, who filled the vacancy.`,
    misconception: {
      claim: 'Caligula made his horse a consul.',
      correction:
        'It’s a wonderful story, but no source says he actually did it. Suetonius and Dio, hostile writers working decades and centuries later, report only that he was said to have planned it, and it reads best as his own taunt at the Senate: my horse could do your job. The consular lists contain no horse.',
    },
    // Antiochus IV has his father's kingdom back in 38. the entry is about Rome, so it looks there too
    control: { commagene: 'client' },
    spatialFocus: ['latium'],
    sources: [
      {
        author: 'Suetonius',
        work: 'Gaius Caligula',
        note: 'Our main narrative source, and really a dossier for the prosecution, with anecdote, rumor and horror piled up unsorted.',
      },
      {
        author: 'Aloys Winterling',
        work: 'Caligula: A Biography',
        note: 'He argues the "madness" was a deliberate politics of humiliation aimed at the aristocracy. If he’s right, most of the famous stories dissolve into theater.',
      },
    ],
    connects: ['tiberius-14ce', 'standing-army-25bce'],
  },

  {
    id: 'claudius-41ce',
    year: 41,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Claudius: The Guard Picks an Emperor',
    headline:
      'While the Senate debates restoring the Republic, the Praetorians find Caligula’s uncle in the palace, hail him as emperor, and collect the first price ever paid for the empire.',
    tags: ['succession', 'constitutional', 'military'],
    body: `In the hours after Caligula's murder in January 41 CE, Rome briefly had two governments. On the Capitol the consuls called the Senate together, and it debated restoring the Republic, or at least choosing the next emperor itself. In the palace, meanwhile, Praetorians ransacking the residence found Claudius, Caligula's fifty-year-old uncle, and carried him off to their camp. Tradition says he was hiding behind a curtain and was dragged out trembling. That's the family's own mockery of him, though to be fair it may also be roughly what a sensible man does during a palace massacre. In the camp he promised each guardsman 15,000 sesterces, several years' pay, and by the next day the Senate's deliberations had shrunk to ratifying what the soldiers had already decided. The empire had been bought, openly, from the men with the swords, and the price would come up again at every accession.

The dynasty had kept Claudius out of public life as an embarrassment. He limped, stammered and drooled, and his own mother called him a monster that nature had started and never finished. Oddly, the disability left him free to become a scholar. He wrote histories of Etruria and Carthage, and an essay proposing three new letters for the alphabet. As emperor he turned out to be an obsessive and capable administrator. He built the deep-water harbor at Ostia and the Aqua Claudia, sat as a judge in person so often that senators complained, and ran the empire's correspondence through powerful freedmen secretaries. Over loud objections he also brought Gallic nobles into the Senate, arguing that Rome had always ruled by taking in outsiders. That speech survives, on bronze, at Lyon.`,
    whyItMatters: `January 41 is the day the Augustan fiction stopped fooling anyone. In theory the Senate conferred imperial power. In practice, as everyone saw within a single news cycle, the army conferred it and the Senate notarized the transfer. Every later acclamation, in 69, in 193 and after, restages this scene with bigger armies and higher bids. The accession donative, a cash gift to the troops, became a standing institution as well. From now on each reign opens with a payment to the soldiers, which gives the guard a financial interest in seeing emperors change. That Claudius then governed well only sharpened the lesson. It showed that the way a ruler was chosen and the quality of his rule had nothing to do with each other, since the empire could be competently run by a man picked in an afternoon by looters.`,
    control: {},
    sources: [
      {
        author: 'Josephus',
        work: 'Jewish Antiquities',
        note: 'He preserves the fullest account of the accession, probably by way of the Herodian king Agrippa, who acted as go-between for Claudius and the Senate. So this is a participant’s version.',
      },
      {
        author: 'Suetonius',
        work: 'The Deified Claudius',
        note: 'He passes on the dynasty’s contempt for Claudius right alongside the record of his competence, and never seems to notice the contradiction.',
      },
      {
        author: 'Barbara Levick',
        work: 'Claudius',
        note: 'She suspects Claudius was closer to the conspiracy than the curtain story allows. If so, the trembling accident of the tradition was a coup with excellent stagecraft.',
      },
    ],
    connects: ['caligula-37ce', 'standing-army-25bce', 'augustus-dies-14ce'],
  },

  {
    id: 'annona-fleet-30ce',
    year: 30,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Feeding a Million People',
    headline:
      'Rome outgrew the farms within its reach centuries ago, so the largest city on earth lives on grain brought in by sea, and keeping it coming is the surest way an emperor has of keeping the peace.',
    tags: ['economic', 'infrastructure'],
    body: `First-century Rome held somewhere near a million people, and the land around it couldn't have fed a tenth of them. So the city ate by sea. It took in perhaps 200,000 tonnes of grain a year, most of it from Egypt and the African provinces, in merchant ships that worked the Alexandria–Puteoli route each sailing season, and some of those ships were enormous by ancient standards. The Romans called the whole apparatus the annona. It covered requisition, shipping contracts, harbors and warehouses, and the registers of roughly 200,000 male citizens entitled to free grain every month, and it was run by an equestrian prefect who answered to the emperor. This was the largest logistics operation in the ancient world, and it ran on private shippers working under state contract, sweetened with legal privileges for those who kept their hulls in the service.

The weak point was the last leg of the journey. Rome's river port couldn't take seagoing ships, so grain was transferred offshore at Puteoli or waited on the weather, and a bad season meant riots. A mob once cornered Claudius in the Forum and pelted him with crusts. His answer was the artificial deep-water harbor at Ostia, later perfected under Trajan, and the emperors' answer in general was to treat the grain supply as far too dangerous to leave to anyone else. That's exactly why Augustus had annexed Egypt as a personal preserve and barred senators from entering it without permission, since whoever held Alexandria's harvest held a knife at the city's throat.`,
    whyItMatters: `The annona explains more about imperial politics than most battles do. A capital of a million people that imports its food is permanently at the mercy of its supply lines, so control of the grain became part of the throne itself. That's why Egypt was sealed off as imperial property, why every usurper from Sextus Pompey onward made blockading the supply his standard move, and why emperors spent fortunes on harbors rather than palaces. The dole paid for the regime's own security, renewed every year, and had little to do with kindness. Quietly, the arrangement also reversed the old republican relationship between city and empire. The conquering city was now fed, and therefore governed, by its provinces.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['aegyptus', 'africa-proconsularis', 'latium'],
    sources: [
      {
        author: 'Tacitus',
        work: 'Annals',
        note: 'He remarks bitterly that Italy had come to depend on foreign harvests. It’s a moralist’s complaint, and it also happens to be our best statement of the fact.',
      },
      {
        author: 'Peter Garnsey',
        work: 'Famine and Food Supply in the Graeco-Roman World',
        note: 'The tonnage and population figures are modern reconstructions from thin evidence, and honest estimates vary by a factor of two.',
      },
    ],
    connects: ['egypt-annexed-30bce', 'grain-dole-58bce', 'lex-gabinia-67bce'],
  },

  {
    id: 'britain-43ce',
    year: 43,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Claudius Buys a Conquest',
    headline:
      'An emperor who owes his throne to soldiers invades Britain for the sake of a triumph, while client kingdoms right across the empire are quietly turned into provinces.',
    tags: ['military'],
    body: `In 43 CE four legions crossed the Channel to conquer Britain, the invasion Caesar had twice rehearsed and Caligula had abandoned. Militarily it made little sense, but the politics were compelling. The Praetorians had put Claudius on the throne two years before, he had never commanded anything, and he needed what every insecure emperor needs, which is a victory. The professionals under Aulus Plautius broke British resistance at the Medway and the Thames, then waited, as instructed, so that Claudius himself could arrive with reinforcements and war elephants for the last march on Camulodunum. He spent sixteen days in Britain, took the surrender of eleven kings, and went home to a triumph, an arch, and the name Britannicus for his son. The island became a garrisoned province, at great expense and for good. It would tie down three to four legions, a tenth or more of the army, for as long as Rome held it.

The invasion was the noisy half of a wider policy, in which the client kingdoms Augustus had left as buffers were folded into direct rule. Mauretania, whose king Caligula had executed, was organized into two provinces after a hard war. Lycia lost its autonomy in the same year as the invasion, and Thrace followed in 46 when its last king died. Within a decade the fringe of allied monarchies you can see on the globe had become provincial territory under Roman governors, mostly without a battle, through what amounted to administrative tidying. In Britain itself the new order took physical form at once. A colony of discharged veterans was planted at Camulodunum on confiscated land, and at its center rose a great temple of the deified Claudius, built with British money. The province would soon have views about that.`,
    whyItMatters: `Britain shows the imperial office starting wars for its own internal reasons. Rome wasn't answering a threat from the island, and whatever riches it promised weren't the reason either. The conquest happened because the emperor's legitimacy ran on military glory, and the army's loyalty ran on campaigns and donatives. Once the principate existed, its needs set strategy, and the Senate's old arithmetic of costs and benefits counted for little. So Rome acquired its least profitable province because a man installed by his guards needed a triumph. The quieter absorption of the client kingdoms mattered just as much. It completed the shift from a hegemony managed through friendly kings to an empire administered directly, trading flexibility for tax revenue and the duty of keeping garrisons. The empire kept that shape until it could no longer afford it.`,
    control: {
      'britannia-south': 'provincial',
      'lycia-pamphylia': 'provincial',
      'mauretania-caesariensis': 'provincial',
      'mauretania-tingitana': 'provincial',
      thracia: 'provincial',
    },
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'The only connected narrative of the invasion, written 170 years later. The elephants and the sixteen days come from him.',
      },
      {
        author: 'Suetonius',
        work: 'The Deified Claudius',
        note: 'He dismisses the campaign as fought "without battle or bloodshed." That’s the palace mocking a stage-managed triumph, and it shouldn’t be read as a military assessment.',
      },
    ],
    connects: ['claudius-41ce', 'gallic-wars-58bce', 'augustus-consolidates-25bce'],
  },

  {
    id: 'chariot-racing-50ce',
    year: 50,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Circus, Not the Colosseum',
    headline:
      'Rome’s real mass sport is chariot racing, with a Circus that holds a quarter of the city, four corporate teams, star drivers richer than senators, and emperors who know better than to miss a race.',
    tags: ['spectacle', 'daily-life'],
    body: `The largest building in Rome was the Circus Maximus, far bigger than the Colosseum. It had roughly 600 meters of track in the valley between the Palatine and the Aventine, and seated perhaps 150,000 people, three times as many as the amphitheater, with standing room beyond. A race day ran to two dozen heats of seven laps each, with four-horse teams cornering at the turning posts, which is where the crashes happened, and the city emptied into the stands to watch. Racing was organized as a permanent business long before the Colosseum existed. Four professional stables, the Blues, Greens, Reds and Whites, owned the horses and hired the drivers. Fans followed one color for life, from senators down to the men Pliny sneered at for loving a shirt rather than a skill.

The stars were slaves and freedmen, and they could become the richest performers in the empire. The champion Diocles retired in the next century with his winnings recorded, on stone, at close to 36 million sesterces. Emperors made sure they were seen at the races, because the Circus was one of the only places where the whole city could see its ruler in person, and shout at him. People chanted requests and grievances from the stands, and a shrewd emperor listened. The crowd noise at the races was the closest thing the monarchy had to a public opinion poll. Gladiators fought on only a few days a year, and the colors raced all year round.`,
    whyItMatters: `The movies have taught all of us that Roman spectacle means gladiators, but the scale ran the other way, and the difference matters for understanding how the monarchy worked. The Circus was where the deal between emperor and people was acted out. He provided grain and games, and they provided acclamation, or else organized, chanted complaint, which emperors ignored at real cost. Under a regime with no elections left, a crowd of 150,000 with the emperor in plain view was the last working assembly in Rome. The factions themselves were permanent, funded and branded by color, and star drivers could move between them. That makes them the recognizable ancestor of every professional sports industry since, a Roman legacy of its own kind.`,
    misconception: {
      claim: 'Gladiator fights were the most popular entertainment in Rome, with the Colosseum as its greatest venue.',
      correction:
        'Chariot racing outdrew gladiator fights by every measure: the Circus Maximus held roughly three times as many people as the Colosseum, race days came far more often than games, and the best-paid performers in the empire were the drivers. The Colosseum looms so large for us mostly because it’s the one that survived.',
    },
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    sources: [
      {
        author: 'Pliny the Younger',
        work: 'Letters',
        note: 'His contempt for race fans is a senator’s snobbery, and without meaning to, it shows how completely the sport had taken over the city.',
      },
      {
        author: 'Fik Meijer',
        work: 'Chariot Racing in the Roman Empire',
        note: 'Brings together the factions, the prize money and the Diocles inscription. The capacity figures for the Circus are still estimates.',
      },
    ],
    connects: ['games-politics-70bce', 'grain-dole-58bce'],
  },

  {
    id: 'boudica-60ce',
    year: 60,
    yearEnd: 61,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Boudica Burns the Province',
    headline:
      'A flogged widow leads the Iceni against Roman Britain, burns its three chief towns with their people inside, and brings Rome nearer to abandoning a province than at any other time in the century.',
    tags: ['military'],
    body: `In 60 or 61 CE the client king of the Iceni died and left his kingdom jointly to his daughters and the emperor, the standard insurance policy for a Roman ally. The procurator's men treated the will as a forfeit instead. The kingdom was plundered, Roman financiers called in enormous loans, the king's widow Boudica was flogged, and her daughters were raped. The Iceni rose, and the Trinovantes and others joined them, with seventeen years of requisitions and land seizures to avenge. The governor, Suetonius Paulinus, was away with most of the army, storming the Druid sanctuary on Anglesey. The rebels destroyed Camulodunum, the colony of Roman veterans built on confiscated land, and burned its last defenders inside the temple of the deified Claudius, the most hated building in the province, paid for by British taxes. Part of the Ninth Legion marched to the rescue, was ambushed, and saw its infantry annihilated.

Paulinus reached Londinium first but couldn't hold it, and he made the cold decision to leave the town to the fire, and Verulamium after it. Tacitus puts the dead in the three cities at seventy thousand, and the burnt layer is still there under London. Somewhere in the Midlands, Paulinus chose his ground in a gap between woods, and there his ten thousand regulars met the vast rebel host, slowed by its baggage, with the rebels' families watching from a ring of wagons. The Romans destroyed it. Boudica died soon after. Tacitus says it was poison, and Dio says illness. The procurator whose extortions had lit the fire had long since fled to Gaul, and Nero, the same tradition reports, had seriously considered giving up Britain altogether.`,
    whyItMatters: `Boudica's revolt is the clearest proof in the early empire that provincial rule rested on a consent Rome hadn't earned. The people who rose were already inside the Roman system, as subjects and allies, and the immediate causes were debt collection, confiscation and the arrogance of occupation officials. Their anger was aimed at the veteran colony and the imperial cult temple, the physical symbols of extraction. Afterward Rome conceded the point in practice. The greedy procurator's successor urged conciliation, and a governor's brutality was reined in, because the lesson drawn in Rome was that the province had been provoked into costing more than it produced. The revolt also set the pattern for every provincial rising to come, from Gaul to Judaea. First comes a local grievance and a spectacular early massacre, then the methodical annihilation of the rebels by an army that never stopped being better at set-piece war.`,
    misconception: {
      claim: 'Boudica led a British national uprising to drive out foreign rule.',
      correction:
        'There was no "Britain" to fight for: the island held dozens of separate peoples, many of whom stayed loyal to Rome or sat out the war, and Boudica’s own Iceni had been a willing client kingdom for a generation. This was a rising of particular wronged tribes against maladministration, debt and confiscation. The national heroine came much later, and she is largely a Victorian creation.',
    },
    control: {},
    spatialFocus: ['britannia-south'],
    markers: [{ type: 'disaster', label: 'Camulodunum', at: [0.9, 51.89] }],
    sources: [
      {
        author: 'Tacitus',
        work: 'Annals',
        note: 'He wrote fifty years later, but his father-in-law Agricola served in the campaign, which is the closest thing we have to a chain back to an eyewitness. The casualty figures are still rhetoric.',
      },
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'He adds the atrocity stories and Boudica’s great speech, which Dio composed himself a century and a half later, as ancient convention allowed.',
      },
    ],
    connects: ['britain-43ce', 'gallic-wars-58bce'],
  },

  {
    id: 'freedmen-class-65ce',
    year: 65,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Manumission: Slavery With an Exit',
    headline:
      'Rome frees slaves on a scale no other ancient society matches, and the freedman, with citizen children, a patron to serve and a fortune to make, becomes a load-bearing part of the social order.',
    tags: ['slavery', 'social'],
    body: `Greek observers were startled by one feature of Roman slavery, which was that it routinely ended in citizenship. A slave formally freed by a citizen master became a Roman citizen. He faced limits on holding office and, for a generation, on rank, but his children were born fully free. Manumission, the formal freeing of a slave, was so common in the cities that emperors passed laws to slow it down, capping how many slaves could be freed by will and setting minimum ages. The freedman, the libertus, was a recognized social type, with his own dress, his own conventions for tombstones, and his own stereotype: the vulgar rich upstart that Petronius made immortal in Trimalchio's fictional dinner party, dripping money and insecurity. Real freedmen ran shops, workshops, shipping firms and banks. Their epitaphs crowd Roman cemeteries, because the status was worth recording in stone.

Freedom wasn't a clean break, though. The freedman took his former master's name, and he owed that master, now his patron, deference, services and often a share of his labor. Manumission turned property into clients. That's exactly why masters did it. The promise of freedom kept slaves in line more cheaply than chains, and freeing a talented man made him a loyal dependent who paid rent. At the very top, the emperor's own freedmen, Narcissus and Pallas under Claudius, ran the empire's correspondence and its treasury and became scandalously rich, because the emperor, like any master, trusted his own household more than the aristocracy. None of this softened the system underneath. The mines and the estate gangs saw little manumission, and freedom was the carrot that kept the whole machine profitable.`,
    whyItMatters: `Manumission is the key to how a society in which perhaps one person in five was enslaved avoided being permanently at war with itself. With freedom within reach and citizenship heritable, urban slaves had a rational alternative to resistance, and Rome kept turning its own underclass into stakeholders. A freedman's son could hold office, and two generations on nobody could reliably tell who was descended from slaves. That openness is also why Roman slavery never produced an argument for abolition. To the people inside it, a system with a way out looked like bad luck rather than caste. The contrast with the racialized slavery of the New World, which was hereditary, closed and visibly marked, is the single most important thing to understand about the Roman version.`,
    misconception: {
      claim: 'Roman slavery was like Atlantic slavery, a racial caste system.',
      correction:
        'Roman slavery was brutal, but it had nothing to do with race. Slaves came from every people Rome fought or traded with, looked like everyone else, and once freed became citizens whose descendants merged into the population. With no color line, no hereditary slave race and no ideology of biological inferiority, freed slaves could be absorbed rather than segregated.',
    },
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium', 'campania'],
    sources: [
      {
        author: 'Petronius',
        work: 'Satyricon',
        note: 'Trimalchio is satire written by a court aristocrat. He’s good evidence for how the elite saw freedmen, and poor evidence for how freedmen actually lived.',
      },
      {
        author: 'Henrik Mouritsen',
        work: 'The Freedman in the Roman World',
        note: 'He warns that inscriptions over-represent successful freedmen in the towns. The majority of slaves, out in the countryside, rarely saw manumission at all.',
      },
    ],
    connects: ['household-slavery-80bce', 'slavery-captives-195bce', 'client-patron-460bce'],
  },

  {
    id: 'fire-64ce',
    year: 64,
    era: 'principate',
    weight: 2,
    reliability: 'contested',
    title: 'The Great Fire and the First Persecution',
    headline:
      'Nine days of fire gut ten of Rome’s fourteen districts, and Nero rebuilds magnificently, takes a palace for himself out of the ashes, and pins the blame on an obscure cult.',
    tags: ['religious', 'infrastructure'],
    body: `On the night of 18 to 19 July 64 CE, fire broke out among the shops at the Circus Maximus and ran through the city for nine days. Of Rome's fourteen districts, three were leveled and seven more badly damaged. The city, with its timber-framed apartment blocks, narrow lanes and no effective firefighting, had burned before, but never like this. Nero was at Antium, thirty-five miles away, when it started, and he came back to organize relief: shelters in his own gardens and in public buildings, emergency grain, and caps on prices. The rumor that he had sung of the fall of Troy while the city burned stuck to him anyway. He was a stage-performing emperor, and the story fit him too well for anyone to check.

The rebuilding was intelligent: wider streets, height limits, fire-resistant stone, water kept within reach and a separate wall for every building, in effect a building code written in ash. It was also self-serving, and Romans noticed the order in which things happened. Out of the cleared ground Nero took over a hundred acres across three districts for the Domus Aurea, a palace and pleasure park with an artificial lake and a hundred-foot gilded colossus of himself. Whispers that the fire had been convenient hardened into the accusation, repeated by later historians and impossible to settle now, that he had ordered it. Tacitus reports that to kill the rumor Nero produced culprits: the Christians, an obscure sect people already disliked, a number of whom were torn apart by dogs, crucified, and burned as human lamps in his gardens. Tacitus despises the cult, yet he reports that the cruelty of the spectacle turned the crowd toward pity. It was the first time the Roman state and the Christians had noticed each other, and a sign of what the next 250 years would hold.`,
    whyItMatters: `The fire matters less for the damage than for two precedents set in its aftermath. The first was the scapegoating. Nero established that Christians could be treated as a criminal category, punishable for the name itself and useful precisely because they were marginal and friendless, and imperial persecution would rerun that logic, off and on, until Constantine. The Church in turn got its founding martyrs and a memory of the Roman state as persecutor, which shaped Christian political thought for centuries. The second was the wound to Nero's credibility. Whether or not he burned Rome, enough Romans believed he had profited from it that the fire marks the start of his slide. It's the moment when the emperor's spectacular self-indulgence stopped looking like generosity and started to look like theft from a homeless city.`,
    misconception: {
      claim: 'Nero fiddled while Rome burned.',
      correction:
        'The fiddle wouldn’t exist for another thousand years, and Nero was at Antium when the fire began; once back, he ran a competent relief operation. The lasting image comes from a rumor Tacitus reports secondhand, that he sang of Troy, welded to his real reputation as a performer. What actually damaged him was the palace he built on the ruins.',
    },
    control: {},
    markers: [{ type: 'disaster', label: 'Rome', at: [12.48, 41.89] }],
    sources: [
      {
        author: 'Tacitus',
        work: 'Annals',
        note: 'Our earliest account, written fifty years on. He pointedly declines to decide whether the fire was an accident or arson, a caution the writers who came after him abandoned.',
      },
      {
        author: 'Suetonius',
        work: 'Nero',
        note: 'He says flatly that Nero set the fire. By his generation the hostile version had become the fact.',
      },
      {
        author: 'Edward Champlin',
        work: 'Nero',
        note: 'He argues that most of the monstrous Nero is myth-making after his death, and that the story of the fire is where the myth was forged.',
      },
    ],
    connects: ['insulae-urban-100bce', 'chariot-racing-50ce'],
  },

  {
    id: 'jewish-revolt-66ce',
    year: 66,
    yearEnd: 70,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'The First Jewish Revolt',
    headline:
      'A tax protest in Jerusalem grows into a full provincial war that costs a Roman legion its eagle and hands Vespasian the command that will carry him to the throne.',
    tags: ['military', 'religious'],
    body: `In 66 CE Judaea went from restless to open revolt in a single season. The province had been misgoverned for years by procurators on short postings who squeezed it for money. When the last of them, Florus, took seventeen talents from the Temple treasury, Jerusalem exploded. The radical priests stopped the daily sacrifice offered for the emperor, which amounted to a formal declaration that Rome's rule was illegitimate, and the small Roman garrison was massacred. Cestius Gallus marched the Twelfth Legion down from Syria to restore order, and on his retreat he was ambushed in the pass of Beth Horon and lost some six thousand men and the legion's eagle. A punitive expedition had become a war Rome couldn't decline. An eagle was gone, and every subject people was watching.

Nero gave the command to Titus Flavius Vespasianus, a capable, unglamorous general whose lack of aristocratic connections made him safe. He was available partly because he had offended the emperor by dozing off at one of his recitals. Vespasian took three legions and reduced the country methodically from the north. Galilee fell in 67, and there the rebel commander Josephus surrendered, prophesied Vespasian's rise, and ended up as the war's historian. Then came the coast and the Jordan valley, until the revolt was penned into Jerusalem, where the defenders were meanwhile fighting a civil war among themselves, faction against faction inside the walls. In 68 Nero died, Rome's own politics collapsed into civil war, and Vespasian halted operations to watch. The army that had been besieging Judaea began to wonder what else an army could do.`,
    whyItMatters: `The revolt shows the empire's provincial government at its worst and its military machine at its most relentless. Its deepest consequence was one nobody planned. It put a battle-hardened army in the east under a commander with nothing to lose at exactly the moment the throne fell vacant. Without the Judaean command there's no Emperor Vespasian, no Flavian dynasty and no Colosseum. The war also broke the institutional center of Judaism and set Rome and the Jews on the road to two more catastrophic wars. And in Josephus it produced something unique, a full-length inside account by a participant from the losing side. It's our best view anywhere of how a provincial revolt looked from within, and he wrote it under the patronage of the men who crushed it.`,
    control: { judaea: 'contested' },
    sources: [
      {
        author: 'Josephus',
        work: 'The Jewish War',
        note: 'A rebel general who became a Flavian client and wrote in his patrons’ house. He is invaluable and detailed, and his position made it impossible for him to blame Vespasian or Titus for anything.',
      },
      {
        author: 'Martin Goodman',
        work: 'Rome and Jerusalem',
        note: 'He argues the catastrophe came less from an inevitable religious collision than from escalation driven by bad governors and Roman politics, which undercuts the "clash of civilizations" framing the war usually gets.',
      },
    ],
    connects: ['judaea-province-6ce', 'pompey-east-66bce'],
  },
  {
    id: 'nero-greece-66ce',
    year: 66,
    yearEnd: 67,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Emperor at the Greek Games',
    headline:
      'Nero spends more than a year singing and racing at the Greek games, comes home with 1,808 crowns, and declares the whole province of Achaea free.',
    tags: ['spectacle', 'culture'],
    body: `In the autumn of 66 CE Nero sailed for Greece with his court, a claque of trained applauders and a plan to win at every great festival the Greeks had. The festivals fell in different years, so the Greeks rearranged them: the Olympic, Pythian, Isthmian and Nemean games were all held while he was there, the Olympics two years late and with a contest for singers that Olympia had never had before. He competed as a singer to the lyre, a tragic actor, a herald and a charioteer. At Olympia he drove a team of ten horses, fell out of the chariot, was helped back in, failed to finish, and was crowned anyway. Cassius Dio puts his haul at 1,808 crowns.

Suetonius, who enjoys this part, says no one was allowed to leave a theater while the emperor sang, so that women gave birth in their seats and men pretended to die to be carried out. Vespasian, a senator in the entourage, fell asleep during a recital and lost Nero's favor, and early in 67 he was sent off to put down the revolt in Judaea, a command that took him in the end to the throne.

At the Isthmian Games on 28 November 67, where Flamininus had declared the Greeks free, Nero did it again on a larger scale. He freed the whole province of Achaea from Roman governors and from tribute, and his speech survives on a stone from the Boeotian town of Akraiphia: other rulers had freed cities, he said, but Nero alone a province. He also began a canal through the Isthmus, breaking the ground himself with a golden tool, and Josephus says six thousand prisoners from the war in Judaea were sent to dig it. The work stopped when he died, and the Corinth Canal, opened in 1893, runs close to his line. His freedman Helius, left in charge at Rome, begged him to come home, and early in 68 he did, to a triumph for his crowns. Within six months he was dead.`,
    whyItMatters: `The tour is usually told as farce, and Suetonius tells it that way, but the Greeks took it seriously. An emperor who sang in Greek and competed under Greek rules was telling the eastern half of the empire that it counted, and the freedom he gave was real until Vespasian took it back a few years later, saying, Pausanias reports, that the Greeks had forgotten how to be free. The Greek east remembered Nero kindly. Plutarch, who was a student at Delphi when Nero came through, later imagined Nero's soul in the underworld about to be turned into a viper and changed at the last moment into a creature that sings in marshes and ponds, a frog perhaps, because the gods owed him something for freeing Greece. In Rome the Senate saw an emperor making himself a Greek entertainer, and held it against him for good.`,
    misconception: {
      claim: 'Everyone was glad to see the end of Nero.',
      correction:
        'The Senate was, and so were the Roman writers whose books survive. But Suetonius says people decorated his tomb with flowers for years, and in the east at least three men claiming to be Nero found followers in the twenty years after his death.',
    },
    control: {},
    spatialFocus: ['achaea'],
    markers: [
      { type: 'political', label: 'Isthmia', at: [22.99, 37.92] },
      { type: 'political', label: 'Olympia', at: [21.63, 37.64] },
    ],
    sources: [
      {
        author: 'Suetonius',
        work: 'Nero 19–25, 57',
        note: 'Our fullest account, told for laughs. The stories of the theater are his.',
      },
      {
        author: 'Cassius Dio',
        work: 'Roman History 63.8–21',
        note: 'Survives here only in a Byzantine summary. The count of 1,808 crowns is his.',
      },
      {
        author: 'Anonymous',
        work: 'Inscription from Akraiphia (IG VII 2713)',
        note: "Nero's speech freeing Achaea, cut in stone by a Boeotian town that was grateful for it.",
      },
      {
        author: 'Pausanias',
        work: 'Description of Greece 7.17',
        note: 'Vespasian takes the freedom back, and Pausanias gives his own verdict on Nero.',
      },
      {
        author: 'Plutarch',
        work: 'On the Delays of Divine Vengeance 32',
        note: "Nero's soul spared the viper for the sake of Greece.",
      },
    ],
    connects: ['fire-64ce', 'jewish-revolt-66ce', 'freedom-greeks-196bce', 'olympic-games-776bce'],
  },

  {
    id: 'nero-death-68ce',
    year: 68,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Nero Falls Without a Battle',
    headline:
      'Abandoned by the guard he can no longer pay to love him, the last Julio-Claudian dies in a villa cellar, and the dynasty’s aura and everyone’s restraint die with him.',
    tags: ['succession'],
    body: `Nobody really overthrew Nero. His support simply drained away. In March 68 Vindex, a governor in Gaul, rose against him in the name of better government, and was crushed by the Rhine legions within weeks. But meanwhile Galba, the seventy-year-old governor of Spain, had declared for "the Senate and Roman people," and open disloyalty spread faster than any army could march. Nero had alienated every group an emperor depended on. He lost the aristocracy through the executions and forced suicides that followed the Pisonian conspiracy of 65, which killed, among others, his old tutor Seneca. He lost the armies by never once visiting them (he toured Greek song contests instead), and he emptied the treasury rebuilding Rome and the Domus Aurea at ruinous cost. In June the Praetorian prefect transferred the guard's allegiance to Galba with a promised donative, and the Senate, sensing the wind, declared Nero a public enemy. He fled to a freedman's villa outside Rome, and with horsemen approaching he drove a dagger into his throat with his secretary's help, repeating, tradition says, "what an artist dies in me."

He was thirty, and the last of his line. A century of marriage politics and murder inside the family had pruned the descendants of Augustus down to none, and there was no Julio-Claudian left to rally around. The name Caesar, the family surname that had anchored every accession since Actium, now became simply a title, there for whoever could take it. Galba entered Rome that autumn as the first man outside the Julio-Claudian line to bear it. He was old and unloved, and the armies that had made him were already taking his measure. Three more men would hold the title within the next twelve months.`,
    whyItMatters: `Nero's fall revealed that the principate's stability had rested on loyalty to a family all along, far more than on anything in its institutional design. For fifty-four years every emperor, however dangerous or absurd, had carried Augustus's blood or name, and the armies' oath had a family to attach to. The moment the family ran out, the oath had nothing to hold on to, and the succession went back to what it had been in the 40s BCE, an open competition among army commanders. Nero also fell without a battle, through a cascade of withdrawn consent, and that taught the empire's governors two lessons that went together. An emperor who loses the armies' belief is already dead, and any governor with legions is a candidate. So the civil war of 69 follows directly, almost mechanically, from Nero's lack of an heir, much more than from his tyranny.`,
    control: {},
    sources: [
      {
        author: 'Suetonius',
        work: 'Nero',
        note: 'The deathbed scene, with the artist line and the trembling freedmen, is vivid, but it’s secondhand and fifty years after the fact.',
      },
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'He preserves the hostile senatorial tradition in its mature form. By his day Nero was a stock monster.',
      },
      {
        author: 'Miriam Griffin',
        work: 'Nero: The End of a Dynasty',
        note: 'She traces the fall to fiscal collapse and alienated elites rather than madness. Above all, the tyrant of the sources was insolvent.',
      },
    ],
    connects: ['fire-64ce', 'augustus-dies-14ce', 'nero-greece-66ce'],
  },

  {
    id: 'four-emperors-69ce',
    year: 69,
    era: 'principate',
    weight: 3,
    reliability: 'well-attested',
    title: 'The Year of the Four Emperors',
    headline:
      'Galba, Otho, Vitellius and Vespasian are made emperor in turn by the armies of Spain, the guard, the Rhine and the East within eighteen months, and the secret that thrones are made in the camps is out for good.',
    tags: ['succession', 'military', 'constitutional'],
    body: `In the year after Nero's suicide, four emperors held Rome one after another, each made and unmade by a different army. Galba marched from Spain and reigned for seven months. He was elderly, rigid and fatally stingy. He refused the donative promised in his name, lectured the soldiers that he levied troops and didn't buy them, and passed over the ambitious Otho to adopt a well-born nobody as his heir. Five days later, on 15 January 69, the Praetorians hacked Galba to death at the Lacus Curtius in the middle of the Forum and made Otho emperor. By then the Rhine legions had already refused their oath to Galba and acclaimed their own commander, Vitellius, and the armies of Germany were marching on Italy against the armies of the capital.

Otho's forces met the Vitellians at Bedriacum in northern Italy in April and lost. Otho still had his reserves intact, but he chose suicide over dragging out a civil war, and it was the one act of the year that ancient writers found admirable. Vitellius reigned through the summer, his enormous army quartered on Italy like an occupying force. In July the legions of Egypt, Judaea and Syria swore to Vespasian, the general Nero had sent against the Jewish revolt. The Danube legions joined them, invaded Italy, and destroyed the Vitellian army in a second battle at Bedriacum that went on all night, then stormed and sacked Cremona beside it. In Rome, fighting between the factions burned the temple of Jupiter Optimus Maximus on the Capitol, the holiest building in the Roman world, set on fire by Roman soldiers. In December the Flavian army fought its way into the city street by street. Vitellius was dragged from a hiding place, tortured through the Forum past the spot where Galba had died, and butchered on the Gemonian Stairs. The Senate voted Vespasian everything the same day.

Tacitus, whose Histories open with this year, gave the whole upheaval its epitaph. The secret of empire was out, he wrote, now that an emperor could be made somewhere other than Rome. Nothing about 69 was militarily necessary. The frontiers were quiet, and the same empire that fought itself would be running smoothly under Vespasian within a year. The war was purely about the fact that four army groups had each discovered they could confer the purple, and no rule existed to say which of them was right.

Vespasian spent his reign answering that discovery. A lex de imperio was passed to give his powers the form of a statute. The army's donative was paid, but discipline came back with it. His sons Titus and Domitian were advertised everywhere as the succession, because if 69 had proved one thing, it was that an emperor without an obvious heir was an invitation to audition.`,
    whyItMatters: `The year 69 CE is the controlled experiment that shows what the principate actually was. Augustus's system had never solved the problem of succession. It had only hidden it inside one family's prestige, and when the family died out, the underlying mechanism showed itself in public. Sovereignty lived with the legions, and any army group could nominate. Once people had seen that, there was no taking it back. The auction of 193, the barracks emperors of the third century and every later march on Rome are reruns of 69, because the constitutional gap it revealed was never filled. No legal rule of succession would ever exist. The year sits, rather embarrassingly, right inside the "Pax Romana." Those celebrated two centuries of peace contain a full civil war in which Italy was invaded twice, Roman troops sacked Cremona, and the Capitol burned. The peace of the principate was real, but it always depended on the throne going uncontested, and 69 showed how fast it dissolved once the throne was fought over.`,
    misconception: {
      claim: 'The Pax Romana was two centuries of unbroken peace.',
      correction:
        'The Pax Romana contains the year 69, a full-scale civil war with two pitched battles in Italy, the sack of Cremona by Roman legions and the burning of the Capitol, and it also contains Boudica’s revolt, the Jewish wars and constant frontier fighting. What the phrase really describes is the interior provinces’ freedom from war. The legions were never idle.',
    },
    control: {},
    spatialFocus: ['hispania-tarraconensis', 'latium', 'germania-inferior', 'judaea'],
    sources: [
      {
        author: 'Tacitus',
        work: 'Histories',
        note: 'Written thirty years later under the dynasty the war produced, which is why Vespasian’s faction comes off best. The "secret of empire" judgment is his.',
      },
      {
        author: 'Suetonius',
        work: 'Galba, Otho, Vitellius',
        note: 'Three short lives that preserve the year’s grotesque detail, including material hostile to the Flavian victors.',
      },
      {
        author: 'Plutarch',
        work: 'Galba and Otho',
        note: 'A near-contemporary Greek observer, more interested in the moral collapse of the soldiers than in whether any claimant was legitimate.',
      },
    ],
    connects: ['nero-death-68ce', 'claudius-41ce', 'sulla-march-88bce', 'augustus-dies-14ce'],
  },

  {
    id: 'jerusalem-70ce',
    year: 70,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Jerusalem and the Temple Destroyed',
    headline:
      'Titus takes Jerusalem after a five-month siege of famine and crucifixions, the Temple burns, and its treasure pays for the Colosseum.',
    tags: ['military', 'religious'],
    body: `In the spring of 70 CE Titus, Vespasian's thirty-year-old son, closed in on Jerusalem with four legions, while the city's rebel factions were still fighting each other inside the walls. One faction had burned the city's grain reserves to force the others to fight, and that decision did as much as Rome did to kill Jerusalem. The siege lasted five months and was a horror even by ancient standards. Titus threw a wall of circumvallation, a siege wall running right around the city, so that nothing could get in or out. Refugees who slipped out were crucified in view of the walls, hundreds a day at the worst, until the wood ran short. Josephus, watching from the Roman lines, records the famine inside going from leather and hay to worse. In August the legions broke through to the Temple mount, and the Second Temple, the center of Jewish worship for six centuries, went up in flames. Josephus insists it was against Titus's orders, though a Flavian client would have to say that, and other evidence suggests the burning was deliberate.

The city was leveled and its people killed or enslaved. Josephus's totals are impossible, but the destruction was total. The Tenth Legion camped permanently on the ruins. A new tax, the fiscus Judaicus, took the half-shekel that Jews everywhere had paid to the Temple and redirected it into Rome's treasury, specifically to rebuild the burned temple of Jupiter. In Rome, Vespasian and Titus celebrated a lavish joint triumph in 71, and the Arch of Titus still shows the menorah and the Temple vessels being carried through the streets. The plunder and the captives paid for the dynasty's signature project, the Flavian Amphitheater, which we call the Colosseum, built where Nero's private lake had been. An inscription recorded that it rose from the spoils of war, and the spoils were Jerusalem's.`,
    whyItMatters: `For the Flavians the destruction worked as a machine for producing legitimacy. A new dynasty with no ancestry turned a provincial revolt into a world-historical victory and advertised it with a triumph, an arch, and a colossal amphitheater built, very pointedly, for the public on ground Nero had taken for himself. It was the new regime's propaganda, written in travertine. For Judaism the catastrophe was transforming in a very different way. Sacrificial worship centered on one building came to an end, and out of the wreckage the rabbinic tradition of text, synagogue and law slowly took the Temple's place. Jewish history still turns on that change. The event also shaped Christianity, which was already separating from the synagogue and now more and more read the Temple's fall as a vindication, and that hardened the split. Few single acts of ancient warfare have consequences this alive twenty centuries later.`,
    control: { judaea: 'provincial', commagene: 'provincial' },
    markers: [{ type: 'siege', label: 'Jerusalem', at: [35.23, 31.78] }],
    sources: [
      {
        author: 'Josephus',
        work: 'The Jewish War',
        note: 'An eyewitness in the Roman camp, and also a Flavian dependent, whose account steadily shifts the blame from Titus onto the rebel factions and onto fate.',
      },
      {
        author: 'Martin Goodman',
        work: 'Rome and Jerusalem',
        note: 'He reads the Flavians as needing the war to be a great foreign victory. The dynasty’s legitimacy was built on it, so they amplified the destruction rather than regretting it.',
      },
    ],
    connects: ['jewish-revolt-66ce', 'four-emperors-69ce'],
  },

  {
    id: 'romanization-west-75ce',
    year: 75,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'reconstructed',
    title: 'What Romanization Actually Meant',
    headline:
      'Local elites in the provinces build forums and put on togas without being made to, because Roman culture buys them rank, and Tacitus calls the result servitude.',
    tags: ['culture', 'daily-life'],
    body: `Within a few generations of conquest, the towns of Gaul, Spain and lowland Britain had acquired forums, temples, baths, Latin inscriptions and town councils on the Italian model. Almost none of this was imposed. Rome sent no missionaries of culture and ran no schools of Latin. What it did was rule through the local aristocracies and make the trappings of Roman life the currency of status within its system. A Gallic noble's son who spoke Latin, held a town magistracy and paid for a bath building could become a Roman citizen, then an equestrian, and eventually a senator. The energy that had gone into tribal war and feasting went into competing over civic architecture. Archaeology shows the result was always a hybrid, with Celtic gods given Latin names in classical temples and Roman dress worn over local metalwork. It was always thickest in the towns and villas, and thinnest in the villages, where most people went on farming and speaking their own languages as before.

The sharpest ancient comment on the process comes from Tacitus. Describing how his father-in-law Agricola encouraged temples, forums and Latin education in Britain, he writes that the Britons took up the toga, the porticoes, the baths and the elegant dinners, and in their inexperience called it civilization, when it was really a part of their enslavement. That's a moralist scoring points off the comforts of his own society, but he names the mechanism honestly. Once the culture was adopted, the conquest maintained itself. Provinces that dressed, built and went to court like Romans no longer needed garrisons against their own elites.`,
    whyItMatters: `Romanization explains the empire's most remarkable feature, which is how long it lasted with such a tiny administration. A few hundred senior Roman officials governed fifty million people because the real work was done by provincial elites who had bought into the system. Within two or three generations conquest had turned into consent, and the conquered paid for the change themselves. It's also why the fall of the western empire didn't erase Rome. Latin had become the people's own language and Roman law their own custom, so Gaul could stop being governed by Rome and go on being Roman, and that is the deep reason French and Spanish exist. The modern word "Romanization" makes it sound like something Rome did to its subjects. Tacitus saw more precisely that it was a bargain the subjects struck with themselves.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['gallia-lugdunensis', 'britannia-south', 'hispania-baetica'],
    sources: [
      {
        author: 'Tacitus',
        work: 'Agricola',
        note: 'This is the "part of their enslavement" passage. It’s a eulogy of his father-in-law, and it doubles as the most cynical ancient analysis of cultural assimilation we have.',
      },
      {
        author: 'Greg Woolf',
        work: 'Becoming Roman',
        note: 'He argues "Romanization" is the wrong word entirely. On his view provincials were competing for standing inside a new imperial culture that Italy itself was also learning, rather than copying Rome.',
      },
    ],
    connects: ['gallic-wars-58bce', 'britain-43ce', 'narbonensis-121bce'],
  },

  {
    id: 'vesuvius-79ce',
    year: 79,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Vesuvius Buries Pompeii and Herculaneum',
    headline:
      'A mountain nobody knew was a volcano kills two towns in a day, and by accident preserves more of ordinary Roman life than every text combined.',
    tags: ['daily-life', 'culture'],
    body: `In the autumn of 79 CE, Vesuvius exploded above the Bay of Naples. It was a fertile mountain covered in vines, and no Roman knew it was a volcano. (The traditional date is 24 August, but the manuscripts disagree, and the archaeology of clothing and harvests points later.) A column of ash and pumice rose miles high and rained down on Pompeii all day, collapsing roofs and burying streets, and most of the town's ten to twelve thousand people fled and survived. Then, overnight, the column collapsed, and pyroclastic surges, avalanches of gas and rock at hundreds of degrees, rolled over Herculaneum and then Pompeii and killed at a stroke everyone who had stayed. The younger Pliny watched from across the bay while his uncle, the encyclopedist Pliny the Elder, took the fleet in for a closer look and a rescue, and died in the attempt. The nephew later wrote two letters describing the cloud shaped like an umbrella pine, the earthquakes and the sea sucked back, the first scientific description of such an eruption.

In a single day the catastrophe froze two ordinary towns. Under the ash survived everything time normally destroys: election graffiti and tavern prices painted on walls, bread carbonized in the ovens, a dog on its chain, wax tablets recording a freedwoman's loans, brothel price lists, garden roots, and the seafront library of papyri at Herculaneum. So did the hollows left by bodies in the ash, which excavators filled with plaster to recover the shapes of the dying. No literary source describes daily life in this kind of detail, because no Roman thought it worth describing, so the eruption preserved exactly what the literature ignored.`,
    whyItMatters: `Vesuvius matters to history mostly for what it stopped in its tracks, which was ordinary life. Nearly everything said with confidence about Roman streets, shops, houses, wall-painting, diet and graffiti traces back to these two towns. That's a gift and a trap at once. Pompeii was one mid-sized Campanian town at one moment, and it has been made to stand for "Roman daily life" across an empire of thousands of towns and four centuries. The eruption is also a lesson in how evidence shapes history. We know Pompeii's bar counters better than we know the population of Rome, purely because of where the ash happened to fall. Keep that bias in mind whenever this app generalizes about Roman daily life.`,
    misconception: {
      claim: 'Pompeii’s people were all killed instantly, frozen mid-step with no warning.',
      correction:
        'The eruption gave most people the better part of a day. Hours of falling ash came before the lethal surges, and the majority of Pompeii’s population evidently escaped; the dead found in the town are a minority who stayed or turned back. The "frozen" bodies are plaster casts of the hollows they left in the ash, and they record only the fraction who waited too long.',
    },
    control: {},
    markers: [{ type: 'disaster', label: 'Pompeii', at: [14.49, 40.75] }],
    sources: [
      {
        author: 'Pliny the Younger',
        work: 'Letters',
        note: 'Two letters to Tacitus, written about 25 years later at his request. They’re an eyewitness account, but also a literary set piece polished for publication.',
      },
      {
        author: 'Mary Beard',
        work: 'Pompeii: The Life of a Roman Town',
        note: 'She warns again and again against the fantasy of a town under glass. Pompeii had been half-ruined by an earlier earthquake, was partly evacuated, and has been dug up over the centuries by methods good and terrible.',
      },
    ],
    connects: ['freedmen-class-65ce', 'insulae-urban-100bce'],
  },

  {
    id: 'baths-daily-life-80ce',
    year: 80,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Baths: Rome’s Most Democratic Room',
    headline:
      'For a small coin or for nothing, senators and shopkeepers strip, sweat and gossip in the same heated water, the one daily institution the whole city shares.',
    tags: ['daily-life'],
    body: `By the Flavian era, bathing was the fixed appointment of the Roman day. In the middle of the afternoon, with work done, a Roman of nearly any rank walked to the baths. Rome had hundreds of small commercial bathhouses and, more and more, vast imperial complexes that emperors gave to the city. You paid a trivial entrance fee, or nothing, and moved through the sequence: undressing room, warm room, and hot room, heated by a hypocaust of raised floors and wall flues fed by furnaces, then a scrape-down with oil and a curved strigil in place of soap, and finally the cold plunge. Everything else clustered around the water: exercise yards, ball games, snack sellers, masseurs, libraries in the grandest complexes, and noise. Seneca, who once lodged over a bathhouse, left a splendidly grumpy list of the grunting weightlifters, the slapping masseurs, the hair-plucker's scream and the sausage vendor's cry.

The baths ran on the aqueducts and on the slaves who stoked the furnaces, and they were where Roman city life was most itself. Senators and shopkeepers sat naked in the same pools, business was gossiped over, dinner invitations were angled for, and patrons were met. Emperors kept building them bigger precisely because they were the cheapest way to give a million people a daily luxury of marble, heated water and leisure that even kings elsewhere lacked. Moralists worried that the habit made people soft, doctors prescribed it, and everyone went. When provincials wanted to show they had become Roman, a bath building was the first thing they put up, from Britain to the edge of the Sahara.`,
    whyItMatters: `If you ask what Rome actually offered ordinary people, the baths are the best single answer. Political liberty was gone and wealth was brutally unequal, but the daily texture of city life included an amenity, plentiful hot water in heated buildings, free or nearly free, that wouldn't be widely available in Europe again for eighteen centuries. That's why the bathhouse, more than the temple or the forum, marks the empire's cultural footprint on the map. It was the part of the Roman package that traveled best and that people wanted most. As a social instrument it also did quiet work no law could do. Every day, in the flesh, it rehearsed the idea that everyone in the city belonged to one civic body, people who were ranked everywhere else and briefly level in the water.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium', 'campania'],
    sources: [
      {
        author: 'Seneca',
        work: 'Moral Letters',
        note: 'Letter 56, on the noise from the bathhouse below his lodgings. It’s a philosopher’s complaint, and also the most vivid soundscape of Roman daily life we have.',
      },
      {
        author: 'Garrett G. Fagan',
        work: 'Bathing in Public in the Roman World',
        note: 'He cautions that the evidence leans toward the big imperial complexes. How freely ranks and sexes really mixed in the water varied by place, and scholars still argue about it.',
      },
    ],
    connects: ['concrete-engineering-20bce', 'via-appia-312bce'],
  },

  {
    id: 'agri-decumates-85ce',
    year: 85,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'reconstructed',
    title: 'The Agri Decumates: Straightening the Frontier',
    headline:
      'The Flavians annex the awkward wedge between the upper Rhine and the upper Danube, swapping a long detour along the rivers for a short fortified line on land.',
    tags: ['military', 'infrastructure'],
    body: `The Rhine and the Danube, the empire's two great river frontiers, don't meet. Their headwaters leave a wedge of Black Forest hill country between them, an angle cutting into Roman territory that forced communications between the two fronts into a long detour and gave raiders a corridor. Under Vespasian and then Domitian, in a series of unglamorous campaigns that ended with Domitian's war against the Chatti in 83 to 85, Rome pushed into this wedge and closed the gap. It's known as the agri decumates, a name Tacitus uses once and nobody can translate with confidence. Roads, forts and watchtowers went in along a new land frontier, and over the following decades it hardened into the limes, a continuous line of palisade, towers and garrisons running from the Rhine to the Danube. Settlers, many of them from Gaul, filled in behind the soldiers.

Rome didn't gain much land, but the geometry improved a great deal. The frontier got shorter, the two river armies could reinforce each other quickly, and the angle between them was no longer an invitation. This was empire-building in the Flavian manner, engineering and consolidation rather than conquest, and none of it was worth a triumph. Tacitus duly sneered at Domitian's stage-managed German victory. The forts stayed useful for two centuries all the same, until the frontier they anchored was abandoned in the crisis of the 260s.`,
    whyItMatters: `The agri decumates marks the empire's strategic turn from expansion to managing a perimeter. The question has stopped being "what next?" and become "what's the cheapest line to hold?", a full generation before Hadrian made that thinking official. It's also a lesson in reading the written sources against the archaeology. The literary tradition, written by senators who despised Domitian, dismisses these campaigns as a fraud, while the ground shows a coherent engineering program, decades long, that measurably improved the economics of defending the empire. When the region is abandoned in the 260s, it will be the first substantial Roman territory in Europe given up for good. That first permanent step backward will be taken exactly where the frontier's last confident step forward had been.`,
    control: { 'agri-decumates': 'provincial' },
    sources: [
      {
        author: 'Tacitus',
        work: 'Germania',
        note: 'The only ancient mention of the name agri decumates, in one opaque sentence. Otherwise the region’s history is reconstructed almost entirely from excavation.',
      },
      {
        author: 'C. R. Whittaker',
        work: 'Frontiers of the Roman Empire',
        note: 'He argues the limes was less a defensive wall than a zone of control and customs, which undercuts the neat "shorter shield-wall" logic this event is usually given.',
      },
    ],
    connects: ['germania-campaigns-12bce', 'teutoburg-9ce', 'danube-frontier-16bce'],
  },

  {
    id: 'domitian-81ce',
    year: 81,
    yearEnd: 96,
    era: 'principate',
    weight: 2,
    reliability: 'contested',
    title: 'Domitian: Efficient, Autocratic, and Written by His Enemies',
    headline:
      'Fifteen years of sound administration and naked autocracy end in a palace conspiracy and an erased name, and the history of the reign is written entirely by the men who hated him.',
    tags: ['succession', 'constitutional'],
    body: `Domitian, Vespasian's younger son, ruled for fifteen years, longer than any emperor since Tiberius, and he ran the empire conspicuously well. He restored the coinage to a purity not seen in decades. He policed provincial governors so strictly that even hostile sources admit the provinces were never better governed. His frontier wars on the Rhine and Danube were hard-headed, and the army got its first pay raise since Augustus. He rebuilt fire-damaged Rome on a grand scale, including the palace on the Palatine that housed emperors for three centuries. But he ruled without the mask. Augustus had made a show of deferring to the Senate. Domitian moved the court to the palace, held office as censor for life, and let himself be addressed, the sources insist, as dominus et deus, master and god. The aristocracy's role shrank to attendance and flattery, and its resentment curdled into conspiracies, some real and some only suspected.

After a governor's revolt in 89, and more and more through the 90s, Domitian answered fear with terror. There were treason trials and informers, senators were executed, some of them his own relatives, and philosophers were expelled from Italy. Those who survived it remembered the reign as fifteen years of holding their breath. In September 96 his own household did what the Senate could not. A conspiracy of palace officials, possibly with the empress's knowledge, stabbed him in his bedroom. The Senate rejoiced, voted to damn his memory, which meant chiseling his name off monuments and tearing down his arches, and installed the elderly senator Nerva. Every surviving history of Domitian's reign was written after that vote, by men of the class he had terrorized. Tacitus and Pliny, whose careers had prospered under him, painted the tyrant with a survivor's need to explain their own compliance, and Suetonius added the anecdotes. The emperor the provinces and the army knew, the one whose administration even his enemies conceded, has to be dug out from between their lines.`,
    whyItMatters: `Domitian is the clearest lesson in source criticism anywhere in this app. The record of an entire reign comes to us filtered through a single hostile class with a motive, senators justifying both their hatred and their earlier collaboration. Read that way, "good" and "bad" emperors sort suspiciously well by how they treated the four hundred men who wrote and read history, and hardly at all by how the fifty million were governed. Domitian's provinces flourished while Rome's authors suffered, and the verdict followed the authors. His murder also replayed the constitutional lesson of 41 and 69. There was still no lawful way to remove an emperor, so it was the knife again. This time, though, there was a new ending. The childless Nerva, installed by the conspirators' Senate and facing a Praetorian mutiny that demanded vengeance for Domitian, secured himself by adopting the general Trajan. So the celebrated "adoptive" age that follows began with a murdered emperor and a frightened old man, and principle had very little to do with it.`,
    misconception: {
      claim: 'Domitian was a mad tyrant whose reign was a disaster for Rome.',
      correction:
        'The tyranny was real, but it had a specific target, the senatorial elite, and they are the ones who then wrote all the surviving accounts. Outside their circle the reign looks like one of the best-administered of the century, with sound currency, disciplined governors, secure frontiers and a paid and loyal army. "Disaster" describes what the reign was for the historians, far more than what it was for the empire.',
    },
    control: {},
    sources: [
      {
        author: 'Tacitus',
        work: 'Agricola',
        note: 'The portrait of the tyrant watching virtue and hating it, by a man whose own career advanced steadily under that same tyrant. Tacitus himself half admits the tension.',
      },
      {
        author: 'Suetonius',
        work: 'Domitian',
        note: 'He preserves the dominus et deus formula. No document from Domitian’s own chancery uses it, and some scholars think the title is his enemies’ caricature.',
      },
      {
        author: 'Brian W. Jones',
        work: 'The Emperor Domitian',
        note: 'The standard modern reassessment. Jones sees an able, suspicious autocrat whose real offense was refusing to flatter the Senate, and reads the monster as the sources’ revenge.',
      },
    ],
    connects: ['four-emperors-69ce', 'jerusalem-70ce', 'tiberius-14ce'],
  },
];

