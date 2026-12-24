// 395-476 CE plus the epilogue to 1453. deltas are copied from manifest D, change them there first

import type { RomeEvent } from '../../types';

export const COLLAPSE_EPILOGUE_EVENTS: RomeEvent[] = [
  {
    id: 'stilicho-395ce',
    year: 395,
    yearEnd: 408,
    era: 'collapse',
    weight: 2,
    reliability: 'well-attested',
    title: 'Stilicho Holds the West',
    headline: 'For thirteen years the western empire is really one general and his network, and when the court executes him, thirty thousand of his soldiers go over to Alaric.',
    tags: ['military', 'succession'],
    body: `For thirteen years the western empire was, in practice, one man. Flavius Stilicho was the son of a Vandal cavalry officer and a Roman mother, and he had married into the imperial family. When Theodosius died in 395, Stilicho was left as guardian of the ten-year-old emperor Honorius, and he ran the west as its supreme commander. He fought Alaric's Goths to a standstill twice in Italy, at Pollentia in 402 and at Verona in 403. In 406 he destroyed Radagaisus's enormous invasion force outside Florence. He did all of this with an army so thin that he had to strip the Rhine garrisons to keep Italy covered. In 408 the court at Ravenna turned on him. Accused of scheming to put his own son on a throne, he took sanctuary in a church, then walked out and gave himself up to the executioner without resistance. What happened next did far more damage than his death. In the towns of Italy, Roman soldiers massacred the wives and children of the empire's federate troops, the barbarian soldiers serving Rome under treaty, and something like thirty thousand of those troops went over to Alaric.

Stilicho's position had no constitutional name. He claimed that Theodosius had entrusted him with both young emperors, east and west, and Constantinople rejected the claim so completely that it twice declared him a public enemy. His authority rested on the army, on his marriage ties to the dynasty, and on tireless publicity. The court poet Claudian turned every campaign into an epic, which is why we mostly see Stilicho through his own press office.

The charge that killed him was about his Gothic policy. He fought Alaric again and again without ever destroying him, because he preferred to keep the Goths in reserve as a force he could hire, either for a planned seizure of Illyricum or as a counterweight to Constantinople. In 407 he had the Senate vote Alaric four thousand pounds of gold, and one senator protested that this was not peace but a pact of servitude. To the purists at court, a half-Vandal generalissimo and a subsidized Goth looked like two halves of the same betrayal.

The coup was led by a palace official named Olympius, and it replaced military arithmetic with ideological purity. Within eighteen months Alaric, his ranks swollen with survivors of the massacre, was outside Rome.`,
    whyItMatters: `What happened in 408 had more to do with the system than with any one person. The defense of the west had shrunk into a single commander's patronage network, the officers and allies who were loyal to him personally. So when the court destroyed the commander, a trained army went over to the enemy, and the emperor was no stronger than before. The court chose purity over arithmetic and paid for it with the sack of Rome within two years. It also set a pattern the west never escaped: an indispensable generalissimo, a jealous court, an execution, and then a disaster. Stilicho fell in 408 and Aetius in 454, and each death was followed almost immediately by a sack of Rome. A government that has to kill its own defenders to feel sovereign has already lost a good part of what it's defending.`,
    control: {},
    connects: ['theodosius-division-395ce', 'foederati-382ce', 'adrianople-378ce'],
    sources: [
      { author: 'Claudian', work: 'Panegyrics and De Consulatu Stilichonis', note: "Stilicho's own court poet. He wrote at the time and he wrote brilliantly, but every line is propaganda for his employer." },
      { author: 'Zosimus', work: 'New History', note: 'A hostile pagan historian writing a century later, who blames the Christian emperors for everything. He does preserve the figures for the massacre and the defection.' },
      { author: 'Peter Heather', work: 'The Fall of the Roman Empire', note: 'Sees Stilicho less as a failed traitor and more as a man trying to manage a two-front problem that had no solution, with only one army to do it.' },
    ],
  },

  {
    id: 'rhine-crossing-406ce',
    year: 406,
    dateNote: 'December 31, traditional',
    era: 'collapse',
    weight: 3,
    reliability: 'well-attested',
    title: 'The Rhine Crossing',
    headline: 'Vandals, Alans, and Sueves cross the Rhine at Mainz, and this time no Roman army ever comes to restore the frontier.',
    tags: ['military'],
    body: `On the traditional date of December 31, 406, mixed columns of Vandals, Alans, and Sueves crossed the Rhine near Mogontiacum, the modern Mainz, and a frontier that had held, with interruptions, for more than four centuries stopped existing. Mainz was sacked, then Worms, Trier, Reims, and Amiens. Jerome, writing from Bethlehem, ran through the ruined cities of Gaul as if he were reading out a funeral list. For roughly three years the invaders plundered their way across Gaul with no field army to meet them, because the army that should have met them had been pulled back to defend Italy. Every earlier breach of the Rhine in Roman history had ended the same way, with a Roman counteroffensive and the line restored. This one was never repaired, and that's what makes the date so important.

The people who crossed weren't a single nation, and they weren't an army with a war aim either. The Hasding and Siling Vandals were Germanic farmers who had long been settled beyond the frontier. The Alans were Iranian-speaking horsemen who had been pushed off the steppe, and the Sueves were a smaller Germanic group. Why would they move together, in winter, with their families and wagons? The best explanation is pressure from behind. The growing Hunnic power was making central Europe unlivable for peoples who could see, across the river, a rich empire that had suddenly been left undefended. They came to take a share of it, and they had no wish to end it.

Two famous details deserve some suspicion. Every retelling includes the frozen river, but no ancient source mentions it. Edward Gibbon supposed that the Rhine had "most probably" frozen, and his guess hardened into fact. The date, too, hangs on a single line in the chronicle of Prosper of Aquitaine, and the historian Michael Kulikowski has argued that the crossing fits 405 better. None of this puts the crossing itself in doubt, only its most cinematic details.

The consequences followed at once. The army in Britain watched Gaul burn while Ravenna did nothing, and it raised emperors of its own. The last of them, Constantine III, crossed to Gaul in 407 and took Britain's remaining field troops with him. The cities of Gaul were left to their walls. Then in 409 the migrating peoples moved on across the Pyrenees, toward Spain and, in the end, Africa.

Notice that there was no battle. Stilicho's one field army was finishing off Radagaisus and keeping watch on Alaric, and it could only be in one place at a time, which meant Italy. So the west lost the Rhine without a defeat, because when the moment came there was no one at the river.`,
    whyItMatters: `What makes 406 a turning point is less its violence than its permanence. Frontier breaches were survivable, and Rome had survived them for centuries, but the west could no longer pay for the counteroffensive a repair required. Every major western kingdom of the next seventy years came through this gap. The Vandal seizure of Africa in 429, the event most likely to have actually killed the western empire, descends directly from this crossing. Rome's real trouble was that it couldn't answer that one night on the Rhine. The failure turned the tax-paying provinces of Gaul and Spain into war zones, and a state that loses its revenue loses its army, and then everything else, more or less on schedule.`,
    misconception: {
      claim: 'The barbarians crossed the frozen Rhine on foot in one dramatic night.',
      correction: "It's the version most of us have heard, but no ancient source mentions ice. The frozen river is Gibbon's eighteenth-century guess, repeated until it became fact, and even the date rests on one line in one chronicle, with some historians arguing for 405. What we can be sure of is that the crossing was never reversed.",
    },
    control: {
      'gallia-belgica': 'contested',
      'gallia-lugdunensis': 'contested',
      'gallia-aquitania': 'contested',
      'germania-inferior': 'lost',
      'germania-superior': 'lost',
    },
    markers: [{ type: 'disaster', label: 'Mogontiacum', at: [8.27, 50.0] }],
    connects: ['stilicho-395ce', 'theodosius-division-395ce', 'goths-admitted-376ce'],
    sources: [
      { author: 'Prosper of Aquitaine', work: 'Epitoma Chronicon', note: 'A contemporary, though he kept a bare chronicle and wrote no narrative. The date rests on a single terse entry.' },
      { author: 'Jerome', work: 'Letter 123', note: 'A lament written from Bethlehem that lists the sacked cities for rhetorical effect. Read it for the grief more than as a report.' },
      { author: 'Michael Kulikowski', work: 'Rome\'s Gothic Wars and related articles', note: "Argues that the crossing belongs to 405, and that the neat New Year's Eve date is a modern convenience." },
    ],
  },

  {
    id: 'vandals-spain-409ce',
    year: 409,
    era: 'collapse',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Peoples Cross into Spain',
    headline: 'Vandals, Alans, and Sueves cross the unguarded Pyrenees and, two years later, divide the Spanish provinces among themselves by lot.',
    tags: ['military'],
    body: `In the autumn of 409 the Vandals, Alans, and Sueves crossed the Pyrenees and spilled into Spain, a diocese that had known almost no war for four centuries. The passes had been left open, or betrayed, during the civil wars of the usurper Constantine III. After two years of plundering, the newcomers did something stranger than conquer the place. According to the chronicler Hydatius, in 411 they divided the provinces among themselves by lot, like heirs sharing out an estate. The Sueves and the Hasding Vandals took Gallaecia in the northwest, the Alans took Lusitania and Carthaginiensis, and the Siling Vandals took Baetica, the rich south. Nobody consulted the imperial government, and it couldn't have contested the draw if they had.

Hydatius was a bishop in Gallaecia who lived through it all, and he writes in an apocalyptic key: famine, plague, the four scourges of the world. Underneath the rhetoric you can still see what was happening. More than any defeat in battle, what Roman provincial society went through was the discovery that the state it paid taxes to could no longer reach it.`,
    whyItMatters: `The lottery is the detail to hold on to, because it shows how an empire actually loses ground. Nothing was formally handed over and no treaty was signed. Ravenna's writ simply stopped at the Pyrenees, and other people organized what lay beyond. Spain also sets the scene for the next act, which is far worse. It's from Baetica, twenty years later, that the Vandals cross to Africa, the province the west can't afford to lose and keeps losing anyway.`,
    control: {
      'hispania-baetica': 'contested',
      'hispania-interior': 'contested',
      'asturia-gallaecia': 'contested',
      'lusitania': 'contested',
      'gallia-belgica': 'lost',
    },
    connects: ['rhine-crossing-406ce', 'stilicho-395ce'],
    sources: [
      { author: 'Hydatius', work: 'Chronicle', note: 'An eyewitness in Gallaecia, writing at the time but in a deliberately apocalyptic register. The neat "by lot" may tidy up much messier bargaining.' },
      { author: 'Peter Heather', work: 'The Fall of the Roman Empire', note: 'Stresses that the invaders wanted land and income inside the Roman world and had no interest in destroying it.' },
    ],
  },

  {
    id: 'britain-exit-410ce',
    year: 410,
    era: 'collapse',
    weight: 2,
    reliability: 'contested',
    title: 'Britain Leaves the Empire',
    headline: 'Told by Honorius to look to their own defense (if the letter even concerns them), the cities of Britain simply stop being Roman.',
    tags: ['military'],
    body: `Britain didn't fall to an invader, and it wasn't evacuated either. Between 406 and 407 its restless army raised three usurpers in a single year. The last of them, Constantine III, crossed to Gaul in pursuit of an imperial title and took most of Britain's remaining field troops with him. In 409, according to the historian Zosimus, the Britons were suffering Saxon raids and getting nothing from anyone, so they expelled the Roman officials themselves and armed for their own defense. Then comes the famous document, a rescript (an emperor's written reply) of Honorius, dated 410, telling the cities of Britain to see to their own protection. No legion marched down to the ships, since there was nothing left to withdraw. A province that had been Roman for three and a half centuries left the empire, and the empire barely recorded it.

Even the letter is doubtful. It turns up in Zosimus in the middle of material about Italy, and some scholars argue that the text was originally about Brettia or Bruttium, the toe of Italy, and was garbled into Britain somewhere in transmission. If it is genuine, it granted nothing. It only recognized a separation that had already happened from the British side.

Archaeology is much plainer than the texts. Shipments of new coin to Britain stop around 402, which means the army and the administration had stopped being paid. Within a generation the industrial potteries fail, villa building stops, and towns shrink inside their walls. Gildas, writing more than a century later, tells a story of groaning Britons and departing legions, but he was preaching a sermon about sin rather than writing history. What really left Britain, more than any body of soldiers, was the fiscal system: the pay, the coin, the taxes, and the markets. Everything that had been built on it went too.`,
    whyItMatters: `Britain is the closest thing we have to a controlled experiment for the whole century. Take the Roman state away cleanly, with no conquering successor kingdom, and watch what happens. What follows is a material collapse, in which coinage, wheel-thrown pottery, town life, and literacy all fade within decades, faster and further than anywhere on the continent. This is Ward-Perkins's favorite exhibit against the gentler "transformation" reading of the era, because it shows that Rome was an economic system as well as a flag over daily life, and a system can simply stop. When people argue about whether the fall of Rome mattered to ordinary people, Britain is the strongest evidence that it could matter completely.`,
    misconception: {
      claim: 'In 410 Rome withdrew its legions from Britain to defend Italy.',
      correction: "That's how it's usually told, but there was no evacuation. The troops had already left piecemeal with a string of usurpers by 407, and in 409 the Britons expelled the remaining Roman officials themselves. The famous letter of Honorius, which may not even refer to Britain, only acknowledged a separation that had already happened.",
    },
    control: {
      'britannia-south': 'lost',
    },
    connects: ['rhine-crossing-406ce', 'britain-43ce', 'stilicho-395ce'],
    sources: [
      { author: 'Zosimus', work: 'New History', note: 'Our only source for the rescript. The passage sits oddly in its context, and "Britain" may be a corruption of Bruttium in Italy.' },
      { author: 'Gildas', work: 'On the Ruin of Britain', note: 'A moral sermon written some 130 years later. It is vivid and it has been influential, but as chronology it is close to useless.' },
      { author: 'Bryan Ward-Perkins', work: 'The Fall of Rome and the End of Civilization', note: 'Uses the archaeology of post-Roman Britain as his sharpest case that the end of the empire meant a real material collapse.' },
    ],
  },

  {
    id: 'alaric-sack-410ce',
    year: 410,
    era: 'collapse',
    weight: 3,
    reliability: 'well-attested',
    title: 'Alaric Sacks Rome',
    headline: 'A Gothic king who wanted a Roman job takes the city no enemy has entered in eight hundred years, and the shock pushes Augustine to rethink history itself.',
    tags: ['military', 'religious'],
    body: `On August 24, 410, Alaric's Goths entered Rome through the Salarian Gate and plundered the city for three days. In military terms it decided almost nothing. The court sat safe behind the marshes of Ravenna, and the empire's armies weren't in the city. Its effect on people's minds, though, was enormous. Rome hadn't fallen to an enemy since the Gauls sacked it exactly eight centuries before. It was the city that had taken the world, and now, as Jerome wrote from his cell in Bethlehem, the city that had captured the whole world was itself captured. Pagans said the ancient gods, only recently banned, had withdrawn their protection. Augustine of Hippo began writing City of God to answer them, and with it Christian thought gained its first full philosophy of history.

How Alaric got to the gate matters more than the three days he spent inside it. He was no alien destroyer. He had commanded Gothic troops for the empire, and through ten years of alternating service and blackmail, what he wanted was a senior Roman command, with land and subsidies for his people. After Stilicho's execution in 408 sent thirty thousand federate soldiers into his camp, he besieged Rome three times. He lifted the first siege for a ransom the Senate scraped together by melting down statues: thousands of pounds of gold and silver, silk, hides, and three thousand pounds of pepper. During the second, in 409, he made the Senate crown a puppet emperor of his own choosing, a courtier named Priscus Attalus, and then deposed his own creation when Attalus proved useless as leverage. Only in 410, with the city starving again and Ravenna, still safe behind its marshes, stonewalling every offer, did he let his men in. So the sack marked the failure of his policy, and was never its goal.

Even the violence was selective, by the standards of an ancient sack. The Goths were Christians (Arian Christians, in fact), and the tradition records that they respected the basilicas of Peter and Paul as sanctuaries and spared the refugees inside them. There was killing and burning, and they carried off an enormous haul of treasure, but when they marched out after three days the city was still standing and still inhabited. They took the emperor's sister, Galla Placidia, with them. Alaric was dead within months in southern Italy, no closer to the treaty he wanted.

The Goths got their settlement eight years later, from a government that had learned the price of refusing. For Rome the cost was harder to measure. The whole Mediterranean had now seen proof that the eternal city was mortal.`,
    whyItMatters: `The sack did far more damage in people's heads than in the city. It shattered the assumption of Roman permanence that eight centuries had built, and it pushed the greatest mind of the age to separate Christianity's fate from Rome's. City of God argues that no earthly empire is God's vehicle, an idea with a longer future than the empire itself. Keep hold of the other lesson too. The man who sacked Rome had spent ten years trying to get it to hire him. Most of the west's destroyers were rejected applicants, and every refusal that felt like firmness in Ravenna was paid for at prices like this.`,
    misconception: {
      claim: 'In 410 the barbarians burned Rome to the ground.',
      correction: "The sack lasted three days, the churches sheltered refugees, and the city stayed inhabited and working. The capital was Ravenna in any case. The damage that echoed for centuries was psychological, the proof that Rome could fall at all.",
    },
    control: {},
    markers: [{ type: 'disaster', label: 'Rome', at: [12.48, 41.89] }],
    connects: ['stilicho-395ce', 'foederati-382ce', 'adrianople-378ce'],
    sources: [
      { author: 'Jerome', work: 'Letters and prefaces', note: "He wrote from Bethlehem, working from refugees' reports. His despair set the tone in which later ages remembered the sack, more than any eyewitness account did." },
      { author: 'Augustine', work: 'City of God', note: 'The argument the sack provoked, more than an account of it. Augustine deliberately plays the disaster down to defend Christianity from blame.' },
      { author: 'Peter Heather', work: 'The Fall of the Roman Empire', note: 'Stresses that what Alaric wanted throughout was a negotiated position inside the empire, which makes the sack a failure of bargaining and never his war aim.' },
    ],
  },

  {
    id: 'visigoth-settlement-418ce',
    year: 418,
    era: 'collapse',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Visigoths Settled in Aquitaine',
    headline: 'Rome plants an allied Gothic kingdom in the Garonne valley and finds that it can now pay its army only in provinces.',
    tags: ['military', 'legal'],
    body: `In 418 the imperial government did something no Roman government had done before. It deliberately settled a barbarian people, under its own king, on prime provincial land. The general Constantius, the strongman who had rebuilt the west after 410, planted the Visigoths in Aquitania Secunda, the rich Garonne valley between Bordeaux and Toulouse. The land was payment for two years of campaigning for Rome in Spain, where the Goths, under their king Wallia, had destroyed the Siling Vandals and broken the Alans. Ravenna had no gold to give them, so in return they received a homeland inside Gaul, held as federates, which meant they were pledged to fight for the empire.

How the settlement actually worked on the ground is one of the liveliest scholarly fights about the period. The sources speak of hospitalitas, the old rule for billeting soldiers, with the Goths receiving "shares" from Roman landowners. The traditional reading has landowners giving up as much as two-thirds of their estates. Walter Goffart argued that the shares were allocations of tax revenue rather than evictions, which would make the Goths a salaried garrison more than land-grabbing settlers. That would explain the strange silence of the Gallic landowners, who complain about everything else but say nothing about what would have been a confiscation without precedent.

Either way, something new had happened to the constitution. There was now a kingdom inside the empire, self-governing, armed, hereditary, and planted there by law, and the court that planted it called the arrangement a success. By the standards of 418 it arguably was, since the Goths fought for Rome on the Catalaunian Plains in 451. Looked at from 476, it was the template for partition. Every later concession follows the pattern set here, from the Vandals in Africa by treaty in 435 to the Burgundians on the Rhône and the Sueves confirmed in Gallaecia. Each one traded sovereignty for service, one diocese at a time.`,
    whyItMatters: `In 418 the western empire began paying for its army with the empire itself. Each time, the logic made sense on its own terms: land the state couldn't defend, exchanged for soldiers the state couldn't raise. Added together, though, the deals amounted to the empire selling itself off, because every province settled was a province whose taxes no longer paid for the next war. Whether you read the settlement as pragmatic genius or as the beginning of the end largely decides which side you take in the whole debate about the fall of Rome, and in all honesty the evidence supports both.`,
    control: {
      'gallia-aquitania': 'rival-germanic',
    },
    connects: ['alaric-sack-410ce', 'foederati-382ce', 'rhine-crossing-406ce'],
    sources: [
      { author: 'Prosper of Aquitaine and Hydatius', work: 'Chronicles', note: 'They give the settlement itself a bare line or two, so nearly everything about how it worked is inference.' },
      { author: 'Walter Goffart', work: 'Barbarians and Romans', note: 'Argues that the Goths were assigned shares of tax revenue rather than confiscated estates. His reading turns an invasion story into an accounting arrangement, and it cuts directly against the "conquest" framing of this event.' },
      { author: 'Peter Heather', work: 'The Fall of the Roman Empire', note: 'Replies that whatever the bookkeeping, an armed, self-governing nation now sat squarely across Gaul, and Rome could not remove it.' },
    ],
  },

  {
    id: 'vandals-africa-429ce',
    year: 429,
    yearEnd: 439,
    era: 'collapse',
    weight: 3,
    reliability: 'well-attested',
    title: 'Gaiseric Takes Africa',
    headline: 'The Vandals cross to Africa and take Carthage without a fight, cutting off the tax revenue and grain the whole western state runs on.',
    tags: ['military', 'economic'],
    body: `In May 429 Gaiseric, king of the Vandals and Alans, ferried his entire people across the strait from Spain to Mauretania and turned east along the African coast. The chronicler's figure is eighty thousand, and that includes women, children, and slaves. Of the peoples who had crossed the Pyrenees in 409, only the Sueves stayed behind, with a kingdom of their own in Gallaecia, the northwest of Spain. Ten years later, on October 19, 439, Gaiseric rode into Carthage without a siege, taking the second city of the western Mediterranean while its garrison was elsewhere and its people were at the races. The decade in between was the fatal one. There was the long siege of Hippo Regius, where the aged Augustine died with the Vandals camped outside his walls. A treaty in 435 gave up the poorer western provinces, and Gaiseric broke it casually once he had measured how weak Ravenna was. Carthage brought him the richest diocese in the west, with its grain fleet and its shipyards, and the Vandals, a people who had never held a coast, became the Mediterranean's naval power almost overnight.

Africa mattered far more than an ordinary province, because in effect it was the western budget. Centuries of peace had made it the west's great surplus region. The taxes of its provinces, rich in wheat and oil, and the fleet that fed Rome made up the fiscal core that paid for armies everywhere else. Gaul and Spain were already war zones and Britain was gone, so Africa was the one engine left. That's why the government had tucked it away behind the best-defended sea in the world, and why Gaiseric's seaborne end-run around every Roman line of defense was so deadly. People at the time understood this immediately. Expeditions to retake Africa were being assembled within two years, and for the next forty years they never stopped being planned.

There's a traditional story that the Roman commander Bonifatius invited the Vandals in during his quarrel with the court. It appears only in later sources, and it's probably slander polished into an anecdote, since Gaiseric needed no invitation. He proved to be the ablest politician of the century. He reigned for nearly fifty years, played Goths, Romans, and Huns off against one another, and died in his bed in 477, having outlasted the western empire he had gutted.

Vandal rule in Africa kept Roman administration and Roman landlords where that was convenient. Unlike the Goths in Gaul, though, Gaiseric owed Rome nothing. He confiscated senatorial estates outright, persecuted the Catholic church in favor of his own Arian clergy, and used the grain fleet as a way to apply pressure. In 442 a humiliating treaty made it official. Ravenna recognized his possession of the richest provinces (the first time the empire had conceded full sovereignty over core Roman territory to a conqueror), and from his new fleet Gaiseric raided Sicily and the Italian coasts whenever he liked. The province that had fed Rome now negotiated with it, when it bothered to negotiate at all.`,
    whyItMatters: `If any single event killed the western empire, it's this one, and the weapon was arithmetic. Every Roman recovery, after Hannibal and after the third-century crisis alike, had run on the same sequence: revenue rebuilds armies, armies retake provinces, and provinces restore revenue. Losing Africa broke that sequence at its first link. After 439 the west couldn't fund an army big enough to retake the one province that could fund an army. There was no way out of that trap from the inside, which is why the only serious attempts, in 441 and 468, had to be paid for by Constantinople. Everything after Carthage, from the puppet emperors and the auctioned throne to 476 itself, happens inside that closed loop of insolvency.`,
    control: {
      'africa-proconsularis': 'rival-germanic',
      'numidia': 'rival-germanic',
      'mauretania-caesariensis': 'rival-germanic',
      'mauretania-tingitana': 'rival-germanic',
      'lusitania': 'rival-germanic',
      // the Sueves', with the Vandals gone (Hydatius). Cantabria, its east, goes with the province it was
      // counted in (Orosius 6.21.2; the Notitia has Iuliobriga there): nobody says who held it then
      'asturia-gallaecia': 'rival-germanic',
      'hispania-baetica': 'contested',
      'hispania-tarraconensis': 'provincial',
    },
    markers: [{ type: 'siege', label: 'Carthage falls', at: [10.32, 36.85] }],
    connects: ['vandals-spain-409ce', 'rhine-crossing-406ce', 'annona-fleet-30ce'],
    sources: [
      { author: 'Victor of Vita', work: 'History of the Vandal Persecution', note: "Written decades later by a Catholic cleric living under Vandal rule. It's invaluable and implacably hostile, a martyrology rather than a balance sheet." },
      { author: 'Possidius', work: 'Life of Augustine', note: "An eyewitness account of the siege of Hippo, by Augustine's friend and colleague." },
      { author: 'Bryan Ward-Perkins', work: 'The Fall of Rome and the End of Civilization', note: "Makes the fiscal case that losing Africa's revenue did more than any battle to doom the western state." },
    ],
  },

  {
    id: 'aetius-433ce',
    year: 433,
    yearEnd: 454,
    era: 'collapse',
    weight: 2,
    reliability: 'well-attested',
    title: 'Aetius Runs the West',
    headline: 'A general raised among the Huns holds Gaul together for twenty years by hiring barbarians to fight barbarians, and he pays the Huns in Roman land.',
    tags: ['military'],
    body: `From 433 to 454 the man who actually ruled the western empire was Flavius Aetius, a general whose whole strategy could have been written on a coin. With no money there could be no Roman army, so he borrowed someone else's. Aetius had spent his boyhood as a diplomatic hostage, first among the Goths and then among the Huns. He knew the men of the steppe personally, and Hunnic muscle was the foundation of his career. After losing the western civil war to his rival Bonifatius, he used a Hunnic army to force his way back to power in 433, and Hunnic armies remained his instrument of government. The Huns were paid in Roman territory. They received Pannonia, and so the empire's Danubian heartland passed to the steppe. This was the recruiting ground that had produced the soldier-emperors who saved Rome in the third century.

If you draw up the accounts for his two decades, both columns are astonishing. With Hunnic troops he destroyed the Burgundian kingdom on the Rhine in 436, a massacre so complete that it echoes through German legend as the fall of the Nibelungs. He penned the Goths back into Aquitaine, resettled the Alans, crushed the risings of the Bagaudae, and kept a working Roman Gaul in existence for a generation. He also presided over losses he could do nothing about. Africa was conceded to Gaiseric by treaty, Spain was slipping away, and Britain was long gone. A later historian called him the last of the Romans, but his Rome was a brokerage, and its policy was to keep a balance among peoples it could no longer command.

The weakness of the whole arrangement was the asset it depended on. Aetius's system held up only while the Huns could be hired, as a pool of mercenaries and as a threat he alone could aim. When Attila pulled the Huns together into a conquering power in the 440s, the west's hired sword became its largest enemy, and the man who knew the Huns best had to fight them.`,
    whyItMatters: `Aetius embodies the logic of the west's endgame. With Africa's revenue gone, Roman power became the art of aiming other peoples' armies, and Pannonia shows what that art cost, because strategy itself had turned into barter, paid for in provinces. The deeper argument is about what his twenty years bought. One reading says he heroically delayed the inevitable. Another says his Hunnic alliance fed the very power that later shattered the balance, and that stability rented from your future destroyer isn't really stability. I think both are true, one after the other, which is why Aetius, more than any emperor, is the tragic figure of the century.`,
    control: {
      'pannonia': 'rival-steppe',
    },
    connects: ['vandals-africa-429ce', 'visigoth-settlement-418ce', 'stilicho-395ce'],
    sources: [
      { author: 'Priscus', work: 'History (fragments)', note: 'The best-informed contemporary on Roman–Hunnic relations, though he survives only in fragments quoted by later writers.' },
      { author: 'Procopius', work: 'Wars', note: 'Source of the "last of the Romans" verdict. He wrote a century later, when the label had become an epitaph for the whole west.' },
      { author: 'Peter Heather', work: 'The Fall of the Roman Empire', note: 'Argues that by leaning on Hunnic power, Aetius strengthened the Huns and stripped the Danube, so the cure became one of the causes of the disease.' },
    ],
  },

  {
    id: 'federate-society-440ce',
    year: 440,
    dateNote: 'c.',
    era: 'collapse',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Living Under the Federates',
    headline: 'In Gothic Aquitaine and Vandal Africa, Romans keep Roman law and Roman landlords keep their dinner parties, while taxes, armies, and churches change hands.',
    tags: ['social', 'legal'],
    nonTerritorial: true,
    spatialFocus: ['gallia-aquitania', 'africa-proconsularis'],
    body: `What was it actually like when your province became a kingdom? At first it was mostly a matter of administration. In Gothic Aquitaine, Romans went on living under Roman law. The kings issued written codes in Latin, drafted by Roman jurists, with separate provisions for Goths and Romans. Taxes were still collected, now for Toulouse instead of Ravenna, and often at lighter rates. The moralist Salvian claimed, with a preacher's exaggeration, that poor Romans fled to barbarian territory to escape Roman tax collectors. Landed aristocrats kept their villas and their poetry, served Gothic kings as advisers and envoys, and married off their children carefully around a legal ban on intermarriage. The deepest divide had less to do with ethnicity than with the church. The newcomers were Arian Christians and the Romans were Nicene Catholics, worshipping the same God in rival churches.

Vandal Africa shows the harsher face of the same arrangement. There Gaiseric owed the Romans nothing. The confiscation of senatorial estates was real, and so was the on-and-off persecution of the Catholic clergy, with exiles and closures, and worse under his successors. The institutional shell was the same, and the experience inside it was entirely different.`,
    whyItMatters: `Both pictures are true at one and the same time, and that's what makes them worth setting side by side. Aquitaine, with its Roman law, working estates, and negotiated coexistence, is the evidence for the "transformation" school, which sees no apocalypse there, just a change of management. Africa, with its confiscations and persecuted bishops, is the evidence for a real rupture. People lived through the fall of the west in a whole spread of ways, depending on how each kingdom had acquired its land. That's exactly why, fifteen centuries later, historians still can't agree on whether Rome fell or simply changed.`,
    control: {},
    connects: ['visigoth-settlement-418ce', 'vandals-africa-429ce', 'foederati-382ce'],
    sources: [
      { author: 'Salvian of Marseille', work: 'On the Government of God', note: 'A sermon arguing that the Romans deserved their disasters. His stories of tax refugees are polemic, with a factual core of unknown size.' },
      { author: 'Victor of Vita', work: 'History of the Vandal Persecution', note: 'The evidence from Africa at its most hostile. Even after you discount it, it documents real confiscation and exile.' },
      { author: 'Chris Wickham', work: 'The Inheritance of Rome', note: 'Brings the regional evidence together, showing continuity and rupture varying province by province, with no single story for the whole empire.' },
    ],
  },

  {
    id: 'catalaunian-451ce',
    year: 451,
    era: 'collapse',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Catalaunian Plains',
    headline: 'Attila is stopped in Gaul by a Roman general whose army is barely Roman at all, made up of Goths, Alans, Burgundians, and Franks fighting for their own homes.',
    tags: ['military'],
    body: `In 451 Attila turned the full weight of the Hunnic empire west. He crossed the Rhine with a coalition of subject peoples and sacked his way across northern Gaul. Metz burned, and Orléans nearly fell. Somewhere near Troyes, on the Catalaunian Plains, he met the strangest army Rome ever fielded. It had a Roman core under Aetius, and alongside it the Visigothic army of King Theodoric I, plus Alans, Burgundians, and Franks. These were the very peoples the empire had spent the century fighting, and now they were defending their own settlements. The battle was enormous and chaotic, and nightfall decided it more than any maneuver. Theodoric died in the crush, and his son was acclaimed on the field. Attila withdrew behind his wagons expecting a last stand that never came, and then retreated across the Rhine. It was the first time anyone had turned him back.

Our main narrative comes from Jordanes, who wrote a century later with epic ambitions and a Gothic agenda. His casualty figures are fantasy and his set-piece speeches are invented, but the shape of the battle and its outcome are secure. What Aetius did next tells you a great deal. He let the Huns go, and he reportedly eased the new Gothic king homeward as well. He was a broker to the end, and he needed the Huns to survive as a counterweight, since destroying them would have left him alone with his allies.

The nineteenth century turned the battle into one of history's decisive moments, the day civilization was saved from the Hun. That reads too much into it, since Attila came back the very next year and went into Italy. What the battle actually proved was narrower and stranger, that the western empire could still win a great battle, but only as chairman of a barbarian coalition defending its own conquests.`,
    whyItMatters: `Look at who fought, more than at who won. The "Roman" victory was won mostly by federate peoples defending land the empire had ceded to them. The settlement policy of 418, so often read as surrender, pays its one great dividend here. The Goths bled for Gaul because Gaul was now theirs. That's the west's terminal condition in a single image. The empire had become a coordinator of allied kingdoms rather than a power in its own right, and a coordinator lasts only as long as it's useful. Take away the Hunnic threat and nobody needs the chairman.`,
    control: {},
    markers: [{ type: 'battle', label: 'Catalaunian Plains', at: [4.5, 48.75] }],
    connects: ['aetius-433ce', 'visigoth-settlement-418ce'],
    sources: [
      { author: 'Jordanes', work: 'Getica', note: "Written c. 551 from a lost, Gothic-friendly history. It's the fullest account and the least trustworthy in its details, since the speeches, the numbers, and the Gothic heroics are literary creations." },
      { author: 'Priscus', work: 'History (fragments)', note: "A contemporary, and sober where his text survives. When the two can be compared, he's the corrective to Jordanes." },
      { author: 'Guy Halsall', work: 'Barbarian Migrations and the Roman West', note: 'Deflates the "battle that saved civilization" tradition. The strategic effect was real but limited, since Attila invaded Italy months later.' },
    ],
  },

  {
    id: 'attila-italy-452ce',
    year: 452,
    era: 'collapse',
    weight: 1,
    reliability: 'well-attested',
    title: 'Attila in Italy',
    headline: 'Attila razes Aquileia and plunders the Po valley, then turns back after an embassy led by the bishop of Rome.',
    tags: ['military'],
    body: `The year after he was checked in Gaul, Attila came over the Julian Alps into Italy. Aquileia, the great fortress city that guarded the route, held out against him for months and was destroyed so thoroughly that its disappearance became a legend. Later tradition made its refugees the founders of Venice, out in the lagoons. Milan and Pavia were plundered, the Po valley lay open, and no army stood between the Huns and Rome. What stopped him was an embassy, when Pope Leo I and two senators met Attila near the Mincius river and the invader turned back north. Christian tradition gave Leo the credit, later art gave him the apostles Peter and Paul hovering overhead in armed support, and the scene became one of the founding images of the papacy.

The likelier reasons are grimmer. There was famine in an Italy stripped bare by his own campaign, there was disease in his army, his plunder was already loaded, and eastern Roman troops were raiding his Danubian homeland while he lingered. Attila had every practical reason to leave, and Leo gave the departure a dignified occasion.`,
    whyItMatters: `What lasted from all this was the embassy, far more than the invasion. Whatever mix of plague and strategy actually turned Attila around, what people at the time saw was the bishop of Rome standing where the emperor should have stood, and the story stuck because it matched what was really happening. As the state hollowed out, bishops were becoming the men who fed cities, ransomed captives, and negotiated with kings. Leo at the Mincius catches that change of roles in a single scene, and in it you can already see the medieval papacy in embryo.`,
    control: {
      'venetia': 'contested',
    },
    markers: [{ type: 'disaster', label: 'Aquileia', at: [13.37, 45.77] }],
    connects: ['catalaunian-451ce', 'aetius-433ce'],
    sources: [
      { author: 'Prosper of Aquitaine', work: 'Epitoma Chronicon', note: 'A contemporary and an admirer of Leo, so even the earliest version of the embassy story is already a papal one.' },
      { author: 'Christopher Kelly', work: 'Attila the Hun', note: 'Weighs plague, famine, and the eastern counterattacks as the real causes of the withdrawal.' },
    ],
  },

  {
    id: 'attila-dies-453ce',
    year: 453,
    era: 'collapse',
    weight: 2,
    reliability: 'well-attested',
    title: 'Attila Dies and the Hunnic Empire Evaporates',
    headline: 'The most feared man in Europe dies of a hemorrhage on his wedding night, and the empire that ran on his will alone is gone within a year.',
    tags: ['military', 'succession'],
    body: `In 453 Attila took another wife, a girl named Ildico, feasted at his own wedding, and was found dead in the morning. A blood vessel had burst and he had drowned in his own blood, with his bride weeping beside him. The account comes down from Priscus, the Roman diplomat who had dined in Attila's wooden palace and is the closest thing the Huns have to an honest witness. The details that come after, like the triple coffin of gold, silver, and iron and the slaughtered burial party, are legend already forming. We can be sure of what happened next. His sons divided the empire like property and fell out with one another. The subject peoples (Gepids, Ostrogoths, Heruli, and the rest, who had always made up most of the Hunnic armies) rose under the Gepid king Ardaric, and at the battle of the Nedao river in 454 the Hunnic empire was destroyed by its own subjects. Within a year of the wedding feast, the power that had terrorized two empires had effectively ceased to exist.

Nothing shows what that power was better than how fast it disappeared. The Hunnic empire was an extraction machine more than a state. Tribute, plunder, and subsidies flowed to a warlord, who handed them out again to keep a coalition of subject kings afraid and paid. It had no institutions to outlive its founder, and it didn't outlive him. The peoples who gained from the collapse settled to the south. The Gepids took the old Hunnic heartland, and the Ostrogoths, free after two generations under Hunnic lordship, moved into Pannonia, inside the nominal empire, as the newest armed nation on Roman soil.`,
    whyItMatters: `The irony is that Attila's death hurt the western empire almost as much as his life had. The Hunnic threat was what held the western system together. It kept the federate kingdoms needing Rome to coordinate them, and for twenty years Hunnic manpower had been the private arsenal of Aetius. With the Huns gone, the coalition of 451 had no reason to exist. Aetius lost both his army and his argument, and he was murdered within the year, while a fresh people, the Ostrogoths, joined the queue for Roman land. The Huns' greatest effect on history was always indirect. They pushed peoples into the empire in 376 and 406, and then, by vanishing, they removed the last reason those peoples needed the empire at all.`,
    control: {
      'venetia': 'core',
      'pannonia': 'rival-germanic',
    },
    connects: ['attila-italy-452ce', 'catalaunian-451ce', 'aetius-433ce'],
    sources: [
      { author: 'Priscus', work: 'History (fragments)', note: 'He actually met Attila while on an embassy. His sober account of the death reaches us secondhand, through Jordanes.' },
      { author: 'Jordanes', work: 'Getica', note: 'Preserves Priscus and adds the legendary funeral. Enjoy the burial details, and believe very little of them.' },
      { author: 'Peter Heather', work: 'The Fall of the Roman Empire', note: 'Analyzes the Hunnic empire as a tribute machine without institutions, and its collapse as a second demographic shock to the Roman frontier.' },
    ],
  },

  {
    id: 'valentinian-aetius-454ce',
    year: 454,
    yearEnd: 455,
    era: 'collapse',
    weight: 1,
    reliability: 'well-attested',
    title: 'Valentinian Kills Aetius, and Is Killed',
    headline: "The emperor cuts down his own general in the middle of an audience and is assassinated by the dead man's soldiers within six months.",
    tags: ['succession'],
    body: `In September 454, during a financial audience at Ravenna, the emperor Valentinian III leapt from his throne and, with a chamberlain's help, hacked the unarmed Aetius to death with his own sword. He was the first emperor in living memory to kill a man with his own hand. The general who had held Gaul for twenty years died at a budget meeting. A courtier's verdict on it became famous, that the emperor had used his left hand to cut off his right. Six months later, in March 455, two of Aetius's Scythian guardsmen killed Valentinian on the Campus Martius as he dismounted to practice archery, and his escort stood and watched. The senator Petronius Maximus, who had helped engineer both murders, bought the throne within the day.

With Valentinian, the Theodosian dynasty died out in the west. It was the family thread that had connected every legitimate western emperor for ninety years. He left no son. Instead he left a treaty with Gaiseric, sealed by his daughter's betrothal, and his death and his successor's ambitions promptly voided it.`,
    whyItMatters: `Those six months undid two structures at once. Killing Aetius repeated the mistake made with Stilicho, at a worse moment, since the west executed its last commander of stature when there was no Hunnic counterweight left and no army behind the throne except the dead man's. Ending the dynasty removed the last source of legitimacy that wasn't simply force. After 455 the western throne was a prize argued over by generals, senators, and foreign kings, and Gaiseric, whose claim ran through the murdered emperor's family, was already loading his ships.`,
    control: {},
    connects: ['attila-dies-453ce', 'aetius-433ce', 'stilicho-395ce'],
    sources: [
      { author: 'Priscus', work: 'History (fragments)', note: 'The fullest account of both murders from close to the time, surviving in later excerpts. The famous quip about the right hand may have been polished in the retelling.' },
      { author: 'John Julius Norwich and modern successors', work: 'General histories of the late west', note: 'Nobody disputes the outline of the episode, but its dramatic details come down from hostile court gossip.' },
    ],
  },

  {
    id: 'vandal-sack-455ce',
    year: 455,
    era: 'collapse',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Vandal Sack of Rome',
    headline: 'Gaiseric spends fourteen unhurried days stripping Rome of its treasures, the loot of the Jerusalem Temple among them, and sails home with an empress.',
    tags: ['military'],
    body: `In May 455 Gaiseric's fleet appeared at the mouth of the Tiber, called there by an inheritance dispute. The usurper Petronius Maximus had forced Valentinian's widow Eudoxia to marry him and had broken off the betrothal between her daughter and Gaiseric's son. That voided the treaty that had kept the Vandals at peace, and it gave Gaiseric a dynastic claim to press. Rome had no army to send against him, and Maximus was stoned to death by a Roman mob as he tried to flee. Pope Leo went out to negotiate for the second time in three years, and the terms held: no burning, no massacre, and no torture. Then the Vandals plundered the city, methodically, for fourteen days.

It was more of a supervised removal than a sack. Everything portable and precious went to the ships, from the palace treasuries and the statues to half the gilt-bronze roof tiles of the Temple of Jupiter on the Capitol. Most resonant of all were the treasures of the Jerusalem Temple that Titus had brought to Rome in 70 CE, now looted from the looter four centuries on. The empress Eudoxia and her two daughters sailed to Carthage with the cargo. One daughter married Gaiseric's son, which gave the Vandal royal line Theodosian blood, and that was the point of the whole exercise. Thousands of skilled captives went too.

Put the two sacks side by side and you can measure how far the century had declined. In 410 Rome was taken by a frustrated Roman ally after years of failed negotiation, for three days, almost apologetically. In 455 a sovereign sea power harvested it at leisure, as the enforcement clause of a marriage contract, and no Roman force even tried to resist.`,
    whyItMatters: `The sack revealed the west's condition more than it caused it. There was no fleet, no field army, and no dynasty, just a capital that could be inventoried at will by a kingdom built on a province Rome had failed to defend sixteen years earlier. It's also a lesson in how words pick up a history. The Vandals' name became a byword for mindless destruction, yet what they practiced at Rome was the opposite, a disciplined, negotiated extraction run for as much profit as possible. Their reputation was written by their clerical enemies and sealed in 1794 by a French bishop who coined the word "vandalisme." The peoples who dismantled the western empire were rarely mindless, and that's exactly what made them effective.`,
    misconception: {
      claim: "The Vandals wantonly smashed Rome, and that's why we call it vandalism.",
      correction: 'The sack of 455 was organized asset-stripping on negotiated terms, agreed beforehand with Pope Leo: fourteen days of systematic removal with little burning or slaughter. The word "vandalism" is a French coinage of 1794. If the Vandals were guilty of anything at Rome, it was thoroughness rather than frenzy.',
    },
    control: {
      'sicilia': 'contested',
      'sardinia-corsica': 'rival-germanic',
    },
    markers: [{ type: 'disaster', label: 'Rome', at: [12.48, 41.89] }],
    connects: ['valentinian-aetius-454ce', 'vandals-africa-429ce', 'alaric-sack-410ce'],
    sources: [
      { author: 'Prosper of Aquitaine', work: 'Epitoma Chronicon', note: "A contemporary who credits Leo with the terms that spared the city. That's a papal partisan's framing, but other evidence corroborates the restraint itself." },
      { author: 'Procopius', work: 'Wars', note: 'Writing a century later, he follows the Temple treasure to Carthage and beyond, and the distance shows in his details.' },
      { author: 'Victor of Vita', work: 'History of the Vandal Persecution', note: "The hostile Catholic tradition that built the Vandals' black legend. Read it against the way the sack was actually conducted, on negotiated terms." },
    ],
  },

  {
    id: 'end-daily-life-460ce',
    year: 460,
    dateNote: 'c.',
    era: 'collapse',
    weight: 1,
    reliability: 'well-attested',
    title: 'Sidonius\'s World',
    headline: 'A Gallic aristocrat writes polished letters about villas, dinner parties, and annoying Burgundian neighbors, while the state he was raised to serve quietly ceases to exist.',
    tags: ['daily-life', 'culture'],
    nonTerritorial: true,
    spatialFocus: ['gallia-aquitania', 'gallia-lugdunensis'],
    body: `The best window we have into the west's last Roman generation is the letter collection of Sidonius Apollinaris. He was a Gallic aristocrat, born around 430, who became son-in-law of one emperor and panegyrist of three (he delivered the formal public praise of each), served briefly as prefect of Rome, and ended up bishop of Clermont. His letters show a world astonishingly intact: villa weekends with heated baths and library alcoves, verse competitions, ball games before dinner, and gossip about appointments. They also show its new furniture. In elegant hexameters he complains about the seven-foot Burgundians quartered near him, their hair greased with rancid butter and their singing at dawn, and he praises a Visigothic king's table manners for readers who may soon need that king's favor. The career ladder he was bred for, through court office, prefecture, and consulate, was vanishing rung by rung, and like most of his class he stepped sideways into the one institution still hiring, which was the church.

As bishop he led Clermont's hopeless resistance to the Gothic king Euric through four sieges. He was briefly imprisoned when the city was ceded, made his peace, and died in his cathedral around 485, honored as a saint. His published letters are a curated performance, and that is part of the evidence, because keeping up appearances was the point.`,
    whyItMatters: `Sidonius gives the transformation thesis a face. His class outlived the empire by rebuilding itself on land and the church. It carried Latin letters into the Middle Ages, and its bishops governed cities for the next five hundred years. But look at what all that polish is painted over. The thing missing from these serene letters is the Roman state, with the salaries, courts, and careers that had made villa civilization possible, and Sidonius knows it, joking grimly that he lives among nations who ignore Rome. The survival of a culture and the death of a state aren't rival stories, and his letters tell both at once.`,
    control: {},
    connects: ['visigoth-settlement-418ce', 'federate-society-440ce', 'puppet-emperors-455ce'],
    sources: [
      { author: 'Sidonius Apollinaris', work: 'Letters and Poems', note: 'Self-consciously literary, and edited for publication by the author himself. The silences and the poses are evidence too.' },
      { author: 'Jill Harries', work: 'Sidonius Apollinaris and the Fall of Rome', note: "Reads the letters as an aristocracy's survival strategy, and finds much more in them than nostalgia." },
    ],
  },

  {
    id: 'puppet-emperors-455ce',
    year: 455,
    yearEnd: 476,
    era: 'collapse',
    weight: 2,
    reliability: 'well-attested',
    title: 'Nine Emperors in Twenty-One Years',
    headline: 'The western throne becomes a puppet show run by a barbarian kingmaker, while Euric drops the pretense and conquers Gaul and Spain.',
    tags: ['succession', 'military'],
    body: `Between the Vandal sack and the deposition of 476, nine men held the western throne, and almost none of them held power. The list shows how little the title now meant. Petronius Maximus was stoned by a mob after ten weeks. Avitus, a Gallic noble installed by his Visigothic friends, was deposed when Italy wouldn't feed his government. After him came Majorian; Libius Severus, a pure figurehead; a two-year vacancy; Anthemius, sent from Constantinople with eastern troops; Olybrius, Gaiseric's preferred candidate; Glycerius; Julius Nepos; and a general's small son. The constant behind the parade was Ricimer, half Sueve and half Goth, master of the army in Italy for sixteen years. As an Arian barbarian he couldn't wear the purple himself, so he manufactured emperors, and destroyed them when they showed independence. Avitus was deposed, Majorian executed, and Anthemius besieged in Rome itself and killed in 472.

Majorian is the exception that shows how the machine worked. He was the only one of the nine who governed. He reformed taxation, protected the curials (the town councillors who were responsible for collecting imperial taxes), and rebuilt a fleet in Spain to retake Africa, the one strategy that could have refinanced the west. The fleet was betrayed and burned at anchor near Cartagena in 460, and Ricimer arrested him on his way home and had him beheaded. Every later emperor learned from it that attempting a recovery was a capital offense.

Meanwhile the theater was losing its audience. Euric, king of the Visigoths from 466, read the vacancy in Italy correctly. He dropped the century-old pretense that his people were federates and conquered on his own account, taking the Loire, the Auvergne, Provence, and nearly all of Spain. By the 470s the "western empire" governed Italy and a few fragments, and the kingdoms no longer asked its leave.`,
    whyItMatters: `These two decades answer a question people often ask, which is why nobody saved the west. By now the system punished anyone who tried. An emperor weak enough to be safe was too weak to govern, and any emperor strong enough to govern threatened the generalissimo who had made him, and died. Majorian's execution proves it, since the west's last plausible restorer was killed by the structure of his own court. By 476 the deposition of an emperor changed nothing on the ground, because Euric and his peers had already turned the empire's provinces into kingdoms while Italy argued about thrones.`,
    control: {
      'hispania-tarraconensis': 'rival-germanic',
      'hispania-interior': 'rival-germanic',
      'hispania-baetica': 'rival-germanic',
      'gallia-narbonensis': 'rival-germanic',
      'gallia-lugdunensis': 'rival-germanic',
      'gallia-belgica': 'rival-germanic',
    },
    connects: ['valentinian-aetius-454ce', 'vandal-sack-455ce', 'visigoth-settlement-418ce'],
    sources: [
      { author: 'Sidonius Apollinaris', work: 'Panegyrics', note: "He delivered formal praise of Avitus, Majorian, and Anthemius in turn, a loyal Roman making his peace with each new regime. He's our best contemporary voice." },
      { author: 'Hydatius', work: 'Chronicle', note: 'Watches the same years from Spain, where the puppet politics of Italy sounded like distant noise while Sueves and Goths divided the peninsula.' },
      { author: 'Penny MacGeorge', work: 'Late Roman Warlords', note: "A sober reconstruction of Ricimer's position, set against the tradition that makes him a pantomime villain." },
    ],
  },

  {
    id: 'expedition-468ce',
    year: 468,
    era: 'collapse',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Great Expedition Burns at Anchor',
    headline: 'Both empires empty their treasuries into an armada against Carthage, and Gaiseric destroys it in a single night with fireships and a favorable wind.',
    tags: ['military', 'economic'],
    body: `In 468 the two halves of the empire made their last joint effort, a combined operation to destroy the Vandal kingdom and win Africa's revenue back for the west. The scale was extraordinary. The eastern emperor Leo bankrolled a fleet the sources count in four figures, carrying an army gathered from both empires. The recorded cost, over a hundred thousand pounds of gold and silver, was several times the east's annual revenue, and chroniclers were still marveling at the sum a century later. The plan was for three forces to converge on Carthage. One would come through Egypt and Tripolitania, another under Marcellinus would take Sardinia, and the main fleet under Basiliscus, the eastern empress's brother, would land at Cape Bon, forty miles from the city.

The fleet reached Cape Bon and stopped. Gaiseric, master of the sea for thirty years, asked for a five-day truce to prepare his surrender, and Basiliscus, inexplicably, granted it. The wind changed, exactly as Gaiseric had been waiting for it to. Fireships came down on the crowded fleet at anchor in the night, and the Vandal warships followed the flames in. Half the armada burned or sank, and the rest straggled home. Basiliscus fled to sanctuary in Constantinople and was spared thanks to his sister. Marcellinus was assassinated in Sicily, perhaps on a rival general's order, and rumor, then and now, has added bribery to incompetence. The east spent years getting back to solvency, and in 474 the new emperor Zeno made a formal peace with Carthage, which was the diplomatic way of saying nobody would try again. Once more Gaiseric had beaten both empires without fighting a land battle, and the western throne he had just spared lost its final reason to exist.`,
    whyItMatters: `I'd put the western empire's point of no return at Cape Bon rather than in 476, because it was the last moment the ledger could have been fixed. Retaking Africa would have refinanced the west, and both empires knew it, which is why they spent everything on one throw. After the fire there was no money for another attempt, the east wrote the west off as unrecoverable, and the eight years of western history that remain are executors settling an estate. Historians who insist the fall was contingent rather than inevitable point to this moment. In their view the empire came within one squandered truce and one shift of the wind of a different century.`,
    control: {},
    markers: [{ type: 'battle', label: 'Cape Bon', at: [11.04, 37.09] }],
    connects: ['vandals-africa-429ce', 'vandal-sack-455ce', 'puppet-emperors-455ce'],
    sources: [
      { author: 'Procopius', work: 'Wars', note: "The fullest account, written eighty years later as backstory to Justinian's successful invasion. The earlier failure makes the later triumph shine, and he knows it." },
      { author: 'Priscus and Candidus', work: 'Histories (fragments)', note: 'The cost figures come down from these lost contemporaries and vary wildly between excerpts. Nobody doubts the order of magnitude, which was ruinous.' },
      { author: 'Peter Heather', work: 'The Fall of the Roman Empire', note: "Treats 468 as the decisive lost gamble. With Africa unrecovered, the arithmetic made the western state's bankruptcy terminal." },
    ],
  },

  {
    id: 'odoacer-476ce',
    year: 476,
    era: 'collapse',
    weight: 3,
    reliability: 'well-attested',
    title: 'Odoacer Deposes the Last Western Emperor',
    headline: "A federate officer pensions off a usurper's teenage son and sends the imperial regalia to Constantinople, and nobody alive thinks the Roman Empire has ended.",
    tags: ['constitutional', 'succession'],
    body: `The event that closes every timeline of Rome was, to the people in the room, a modest administrative rearrangement. In 476 the army of Italy, which by now was made up of federate soldiers, Sciri, Heruli, and others, asked for what every other federate people had received, a permanent settlement with a share of the land. The general Orestes, who a year earlier had driven out the emperor Julius Nepos and crowned his own teenage son Romulus, refused them. An officer named Odoacer promised to grant it, and the army made him king. Orestes was executed at Placentia in August. On September 4 Odoacer took Ravenna and deposed the boy emperor, and then, in the most humane anticlimax of the age, spared him as harmless and retired him to a villa in Campania on a generous pension. Romulus Augustulus, the "little Augustus" who carried the names of both of Rome's founders, disappears from history alive.

What Odoacer did next is the heart of it. Instead of claiming the throne, he did away with the need for one. At his prompting the Senate sent the western imperial regalia, the diadem and the purple cloak, to Constantinople with a message for the emperor Zeno. One emperor was enough for both halves, it said, and Odoacer would govern Italy as Zeno's officer, with the title of patrician. Zeno hedged, since the deposed Nepos was still alive in Dalmatia and Zeno pointedly recommended restoring him, but in practice he accepted the arrangement. Odoacer then governed Italy for seventeen competent years, as king to his own soldiers and Roman administrator to everyone else. Consuls were nominated and confirmed in the east, the Senate met and minted, Roman law ran, and taxes were collected by the same officials who had collected them for Romulus. He even struck coins in Nepos's name, and he recovered Sicily from the Vandals by treaty, so in territorial terms the "fall of Rome" briefly enlarged Roman Italy.

The life stories of the two main players show how mixed the world already was. Odoacer was the son of Edeco, one of Attila's ambassadors to Constantinople, and Orestes had been Attila's own secretary. So the last struggle of the western empire was fought between two alumni of the Hun court, over a Roman throne neither could occupy, for an army neither could pay without land.

No one at the time marked 476 as the end of anything. The date's fame came later. An eastern chronicler writing around 518, Marcellinus Comes, was the first to flag it as the moment the western empire perished, and later tradition, Byzantine and then modern, hardened his line into the most famous date in European history.`,
    whyItMatters: `What makes 476 so useful to teach is that it felt like nothing. Every function of a western emperor had already moved somewhere else. Defense had gone to federate kings, revenue to their kingdoms, legitimacy to Constantinople, and local government to bishops and landowners, so removing the office removed something redundant. That's the deepest answer I know to the question of when Rome fell. It happened gradually, as an office emptied out until a soldier could notice, correctly, that it no longer needed filling. And the fact that we still date the fall to 476 teaches the other lesson. Dividing history into periods is an argument made by later historians, and this one was first made in Constantinople, by men who wanted the empire's only legitimate line to run through their own city.`,
    misconception: {
      claim: 'The Roman Empire fell in 476 AD.',
      correction: 'That is the date most of us learned, but in 476 a teenage usurper lost a throne whose powers were already gone. The empire, as its citizens understood it, carried on in Constantinople for another 977 years, and even in Italy the Senate sat, consuls were named, and Roman law ran under Odoacer, who claimed to govern for the eastern emperor. Only later historians, looking back, made 476 into "the fall."',
    },
    control: {
      'latium': 'rival-germanic',
      'etruria': 'rival-germanic',
      'umbria': 'rival-germanic',
      'picenum': 'rival-germanic',
      'samnium': 'rival-germanic',
      'campania': 'rival-germanic',
      'apulia': 'rival-germanic',
      'lucania-bruttium': 'rival-germanic',
      'magna-graecia': 'rival-germanic',
      'cisalpina': 'rival-germanic',
      'liguria': 'rival-germanic',
      'venetia': 'rival-germanic',
      'sicilia': 'rival-germanic',
      'raetia': 'lost',
      'noricum': 'lost',
    },
    markers: [{ type: 'political', label: 'Ravenna', at: [12.2, 44.42] }],
    connects: ['expedition-468ce', 'puppet-emperors-455ce', 'foederati-382ce'],
    sources: [
      { author: 'Anonymus Valesianus', work: 'Excerpta (part II)', note: 'A patchy later compilation, but it preserves the pension, the villa, and the embassy with the regalia.' },
      { author: 'Marcellinus Comes', work: 'Chronicle', note: "The eastern chronicler who, c. 518, first cast 476 as the death of the western empire. This is where the date's significance was invented, four decades after the fact." },
      { author: 'Brian Croke', work: 'A.D. 476: The Manufacture of a Turning Point', note: 'The modern study of how an unremarkable year became the most famous date in Roman history.' },
    ],
  },

  {
    id: 'nepos-480ce',
    year: 480,
    // the epilogue by the era table (476 to 1453): tagged 'collapse', it sorted after the
    // epilogue's first event and stepping 476, 480, 527 announced three new periods
    era: 'epilogue',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Death of Julius Nepos',
    headline: 'The last western emperor recognized by Constantinople is murdered by his own men in Dalmatia, which gives us a tidier end date that almost nobody uses.',
    tags: ['succession'],
    body: `The deposition of 476 left a loose end. Julius Nepos, the emperor Orestes had chased out of Ravenna in 475, was still alive and still recognized by Constantinople. He ruled a rump of the empire from Salona in Dalmatia and kept petitioning Zeno to restore him to Italy. Odoacer handled him with exquisite cynicism. He acknowledged Nepos as nominal sovereign and struck coins in his name, while making certain he never crossed the Adriatic. In 480 Nepos was murdered at his villa near Salona by two of his own retainers. Some suspicion fell on Glycerius, the previous emperor, whom Nepos had deposed and packed off to a bishopric. Odoacer then sailed to Dalmatia, executed the assassins with a show of public righteousness, and annexed the province.

If you go strictly by the constitutional ledger, it's 480 rather than 476 that ends the western imperial line, since Nepos was the last man Constantinople recognized as emperor of the west. History has voted for the better story over the better law.`,
    whyItMatters: `This can look like pedantry, but there's a real lesson in it. The fact that the western empire's end can be dated to 476, or 480, or later still shows that no single thing ended. An office lapsed, a recognition expired, and an administration carried on under new management, each on its own schedule. Where a historian pins the end shows what they think the empire essentially was, whether a throne, a legal fiction, or a system. This app uses 476 because tradition does, and Nepos is the asterisk that keeps the tradition honest.`,
    control: {
      'dalmatia': 'rival-germanic',
    },
    connects: ['odoacer-476ce', 'puppet-emperors-455ce'],
    sources: [
      { author: 'Marcellinus Comes', work: 'Chronicle', note: "Records the murder in a single line. Even the chronicler who invented 476's significance knew the last emperor died in 480." },
      { author: 'Anonymus Valesianus', work: 'Excerpta', note: "Our source for Odoacer's coins in Nepos's name and for the Dalmatian annexation, a loyalty that worked as a blockade." },
    ],
  },

  {
    id: 'east-continues-1453',
    year: 476,
    yearEnd: 1453,
    era: 'epilogue',
    weight: 3,
    reliability: 'well-attested',
    title: 'The Empire That Did Not Fall',
    headline: 'The Roman Empire carries on for another thousand years in the east, run by people who call themselves Romans, and the name "Byzantine" is invented a century after they are gone.',
    tags: ['constitutional', 'culture'],
    body: `In 476 the Roman Empire lost its western provinces, and the rest of it carried on. The eastern half was the richer half, the one Theodosius's division had endowed with Egypt, Syria, Asia Minor, and the short Danube frontier, and it went on without interruption. It kept the same offices descended from Augustus, the same law, the same Senate, and the same taxes, and it was ruled from the New Rome that Constantine had planted on the Bosporus precisely because the east was where the money was. Until the fifteenth century its citizens called themselves Romaioi, which is Greek for Romans, and they called their state the empire of the Romans. No one who lived in it ever heard the word "Byzantine." A German scholar, Hieronymus Wolf, coined that name in 1557, a full century after the empire's extinction.

Why did the east survive what killed the west? The answer has to do with structure far more than virtue. It held the tax engines of Egypt and Syria, so it could always rebuild armies or simply pay enemies to leave, and that subsidy was a weapon the broke west never had. Its exposed European frontier was short, and behind it stood Constantinople, ringed by the Theodosian Walls, which defeated every siege for eight hundred years. When the storms of the fifth century came, the east could buy them off, divert them, or absorb them. The west had to fight them with an empty treasury, and it couldn't.

The next thousand years were no serene coda. Justinian retook Africa and Italy in the sixth century. The seventh century nearly killed the empire, with Persia at the walls and then the Arab conquests stripping away Egypt, Syria, and Africa within a generation, and it shrank to an Anatolian-Balkan core, Greek-speaking and embattled, yet still Rome to itself and to its neighbors. It recovered mightily by the eleventh century. Then it was broken by fellow Christians. In 1204 the western Christians of the Fourth Crusade sacked Constantinople and carved up the state. It restored itself in 1261 as a shadow, and it ended on May 29, 1453, when the Ottoman army breached the land walls and the last emperor, Constantine XI, eighty-eighth in a line from Augustus, died fighting at the breach. Even then the claim didn't quite die. Mehmed the Conqueror took the title Kayser-i Rum, Caesar of Rome.

From the first Augustus to the last Constantine is roughly 1,480 years of continuous Roman statehood. The "fall of Rome" in 476 is the story of half an empire, and it has mostly been told by the heirs of the half that fell.`,
    whyItMatters: `Whether you end Roman history in 476 or in 1453 decides what you think the empire was, so it's much more than trivia. Writing the east out of the story was itself a historical act. Western Europe's popes and emperors needed the Roman inheritance vacant so they could claim it, and early modern scholars obliged by renaming the surviving empire "Byzantine," as if it were some other, lesser thing. Take the empire at its own word and the shape of the whole subject changes. Rome becomes a Mediterranean state that lost its western half in the fifth century and its life in the fifteenth, and every argument about the "fall of Rome" turns into an argument about half a patient who went on living for another thousand years.`,
    misconception: {
      claim: 'The Byzantine Empire was a separate, Greek empire that came after Rome.',
      correction: 'The empire spoke Greek, but it was the Roman Empire, in unbroken legal and institutional continuity from Augustus, and its citizens called themselves Romans to the end. "Byzantine" was coined in 1557, a century after the empire fell, and no one who lived under it ever used the word.',
    },
    control: {},
    spatialFocus: ['thracia', 'asia'],
    connects: ['odoacer-476ce', 'constantinople-330ce', 'theodosius-division-395ce'],
    sources: [
      { author: 'Anthony Kaldellis', work: 'Romanland', note: 'The forceful modern case that "Byzantium" was simply Rome, and that denying its Romanness is a western tradition rather than a fact.' },
      { author: 'Judith Herrin', work: 'Byzantium: The Surprising Life of a Medieval Empire', note: 'An accessible survey of the thousand years that the label "epilogue" unfairly compresses.' },
      { author: 'Marcellinus Comes', work: 'Chronicle', note: 'An eastern Roman announcing the death of the western empire, which shows that the surviving half saw itself as the empire and never as a successor.' },
    ],
  },

  {
    id: 'justinian-527ce',
    year: 527,
    yearEnd: 565,
    era: 'epilogue',
    weight: 2,
    reliability: 'well-attested',
    title: 'Justinian: Reconquest, Code, and Plague',
    headline: "The east takes Africa back in a single season and Italy over twenty ruinous years, while Justinian's lawyers build Rome's most durable conquest out of text.",
    tags: ['military', 'legal'],
    body: `Fifty years after the western throne lapsed, the empire came back for its provinces. Justinian, a Latin-speaking nephew of a Balkan soldier, reigned in Constantinople from 527 to 565. In 533 he sent his general Belisarius against Vandal Africa, and the kingdom that had defied two empires for a century collapsed in a single season, with two battles, Carthage retaken, and the Vandal king paraded in a triumph. Italy looked just as easy at first. Sicily and Naples fell fast, and Rome opened its gates in 536. Then the Ostrogoths fought back, and the Gothic War ground on for nearly twenty years. Rome was besieged five times, its aqueducts cut and its population scattered, and the war that reclaimed Italy for the empire wrecked it more thoroughly than the fifth century ever had. In 554 Italy was Roman again, and in ruins. The Senate of Rome, which had survived Alaric, Gaiseric, and Odoacer, faded out of existence within a generation, and the consulship, older than the Republic's wars with Veii, had already been allowed to lapse in 541.

Two other legacies outweighed the maps. The first was the law. Justinian's commission under Tribonian compressed a thousand years of Roman jurisprudence into the Corpus Iuris Civilis (the Code, the Digest, and the Institutes), completed by 534. The second was the pandemic. In 541 bubonic plague reached Egypt and swept the Mediterranean, the first great pandemic of Yersinia pestis on record. How many it killed is fiercely debated, with estimates that run from grave to catastrophic, but it struck an empire stretched to the limit of its resources, and it kept coming back for two centuries. Within three years of Justinian's death the Lombards were in Italy, and within a century the Arab conquests had taken Egypt, Syria, and then Africa itself. The reconquest's territorial gains proved to be a high-water mark rather than a restoration.`,
    whyItMatters: `In a single reign, Justinian settles both halves of the argument about the fall of Rome. Africa, retaken in one season, proves the point of the contingency school, the historians who argue that the western collapse wasn't fated, since the empire plainly had the power to reverse it. Italy proves the other side's point, because the recovery destroyed what it recovered. The peninsula had passed to Odoacer intact, and its liberation left it depopulated and broken. And the conquest that lasted turned out to be the one made of text. The Corpus Iuris, rediscovered in eleventh-century Italy, became the foundation of law across continental Europe, which means Rome's most successful annexation of the modern world was carried out by a book.`,
    misconception: {
      claim: "Justinian's reconquest restored the Roman west.",
      correction: "It restored territory, briefly and at ruinous cost. Italy was devastated by twenty years of war and lost to the Lombards within three years of Justinian's death, and Africa held out longer but fell to the Arab conquests in the following century. What lasted from the reconquest was the law, the Corpus Iuris Civilis.",
    },
    control: {
      'africa-proconsularis': 'provincial',
      'numidia': 'provincial',
      'sardinia-corsica': 'provincial',
      'sicilia': 'provincial',
      'latium': 'provincial',
      'etruria': 'provincial',
      'umbria': 'provincial',
      'picenum': 'provincial',
      'samnium': 'provincial',
      'campania': 'provincial',
      'apulia': 'provincial',
      'lucania-bruttium': 'provincial',
      'magna-graecia': 'provincial',
      'venetia': 'provincial',
      'liguria': 'provincial',
      'hispania-baetica': 'provincial',
    },
    connects: ['east-continues-1453', 'odoacer-476ce', 'vandals-africa-429ce'],
    sources: [
      { author: 'Procopius', work: 'Wars and Secret History', note: 'The same eyewitness wrote the official history of the wars and a private character assassination of Justinian, so the source cross-examines itself, which is useful.' },
      { author: 'Kyle Harper', work: 'The Fate of Rome', note: 'Puts the plague of 541 and shocks to the climate at the center of the sixth-century unraveling, with nature as a protagonist alongside strategy.' },
      { author: 'Peter Sarris', work: 'Justinian: Emperor, Soldier, Saint', note: 'A recent full portrait that weighs the law, the wars, and the pandemic together.' },
    ],
  },

  {
    id: 'why-west-fell-565ce',
    year: 565,
    era: 'epilogue',
    weight: 2,
    reliability: 'contested',
    title: 'Why the West Fell: the Argument',
    headline: 'Fifteen centuries on, historians still disagree about whether Rome fell or transformed, and the honest answer is that the evidence supports both.',
    tags: ['economic', 'military', 'constitutional'],
    body: `Why did the western empire end? Start with what this timeline itself shows. The division of 395 left the west with the empire's long frontier and its thin tax base. The crossings of 406 turned Gaul and Spain from revenue provinces into war zones. The settlement of 418 established that armies could be paid in provinces, a solution that used up the very thing it was defending. The loss of Africa in 439 cut the fiscal jugular, and after that every failure follows from insolvency. Without money there was no army, without an army there was no reconquest, and without a reconquest there was no money. The Huns sped everything up twice, first by pushing peoples across the frontier and then by evaporating and leaving the west's balance-of-power strategy stranded. When the joint expedition burned at Cape Bon in 468, the arithmetic closed. Nothing in that chain requires decadence, lead pipes, or divine judgment.

Describing the mechanism doesn't settle what it meant, though, and this is where the professionals genuinely divide. One school, represented by Peter Heather and Bryan Ward-Perkins, insists on the word "fall." In their view a functioning state was destroyed by armed outsiders, and the archaeology of the aftermath shows a real collapse in pottery, coinage, building, and literacy, even in the size of cattle. Ward-Perkins in particular argues that post-Roman material life regressed to pre-Roman levels, and that calling this "transformation" launders a catastrophe. The other school, represented by Peter Brown and Walter Goffart, replies that "fall" is the wrong lens. For them Late Antiquity was a creative religious and cultural transformation, the "barbarians" were mostly immigrants who were accommodated and absorbed through Roman fiscal machinery, and the world of 550 grew out of the world of 400 without any single moment of death. On Goffart's reading, the settlements were a Roman policy that eventually outgrew Roman control, an experiment more than an invasion.

Notice that each side is answering a different question. Ask what happened to the western Roman state, and the answer is that it died, visibly and at dates we can name, in the fifth century. Ask what happened to the people, and most of them stayed put, kept their law and their religion, and became something else by degrees. Both answers are correct. The argument is really about which question matters more, and that's a matter of judgment that the facts alone can't decide.`,
    whyItMatters: `This closing argument is the real lesson of the whole app. History at this scale is a live dispute conducted over evidence, far more than a settled record, and the fall of Rome is its greatest case study. Every century has refought this question in its own image. Gibbon blamed Christianity, nationalists credited vigorous Germans, and the current debate between catastrophe and transformation tracks our own anxieties about state failure and migration. Learn the mechanism, by all means: division, breach, settlement, Africa, insolvency. But learn just as well that "fell" versus "transformed" is an argument about what an empire is, and that fifteen hundred years of hindsight haven't resolved it, because hindsight alone can't.`,
    misconception: {
      claim: 'Rome fell because of decadence, or lead pipes, or Christianity sapping its strength.',
      correction: 'These are all natural explanations to reach for, but every single-cause explanation fails the same test, which is the east. The eastern empire was richer, more urban, and more Christian, and it drank from the same pipes, yet it lasted another thousand years. What differed was structure (the west had the long frontier, the thin tax base, and after 439 no Africa), so the fall is a story about revenue and armies far more than about virtue.',
    },
    control: {},
    connects: ['theodosius-division-395ce', 'vandals-africa-429ce', 'expedition-468ce', 'odoacer-476ce'],
    sources: [
      { author: 'Bryan Ward-Perkins', work: 'The Fall of Rome and the End of Civilization', note: 'The sharpest modern case for a real, material fall, argued from potsherds and roof tiles rather than from battles.' },
      { author: 'Peter Brown', work: 'The World of Late Antiquity', note: 'The founding text of the transformation school. It reframes the era as one of creative change, and barely uses the word "decline".' },
      { author: 'Walter Goffart', work: 'Barbarians and Romans', note: 'Source of the famous verdict that the fall was an "imaginative experiment that got a little out of hand." He reads the settlement system as Roman policy rather than conquest.' },
    ],
  },
];
